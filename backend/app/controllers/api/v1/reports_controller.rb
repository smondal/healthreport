module Api
  module V1
    class ReportsController < ApplicationController
      before_action :authenticate_request!, except: [:download]
      before_action :set_report, only: [:show, :status, :dashboard, :destroy, :download, :analyze]
      before_action :authenticate_for_download, only: [:download]
      before_action :check_share_token_for_download, only: [:download]

      # POST /api/v1/reports
      # Upload a medical report
      def create
        return render json: { error: 'No file provided' }, status: 422 unless params[:file]

        # Validate file
        validate_file!(params[:file])

        # Get family member (required)
        family_member_id = params[:family_member_id]
        return render json: { error: 'family_member_id is required' }, status: 422 unless family_member_id

        # Verify family member belongs to current user
        family_member = current_user.family_members.find_by(id: family_member_id)
        return render json: { error: 'Family member not found' }, status: 404 unless family_member

        # Check rate limit (max 10 uploads per hour)
        check_rate_limit!

        # Read file content and get size before creating report
        file_blob = params[:file].read
        file_size = file_blob.bytesize

        # Check for duplicate reports (same filename, same size, uploaded within 24 hours)
        duplicate = check_duplicate_report!(params[:file].original_filename, file_size, family_member_id)
        if duplicate
          return render json: {
            error: 'Duplicate report detected',
            message: "A report with the same filename and size was uploaded recently (#{duplicate.created_at.strftime('%b %d, %Y')}). Upload a new or different report.",
            previous_report_id: duplicate.id
          }, status: 409
        end

        # Generate file key
        file_key = "reports/#{SecureRandom.uuid}/#{params[:file].original_filename}"

        # Create medical_report record with file_key and family_member_id
        # Accept both camelCase (reportType) and snake_case (report_type)
        report_type = params[:report_type] || params[:reportType] || 'general'

        @report = current_user.medical_reports.build(
          filename: params[:file].original_filename,
          file_key: file_key,
          file_size: file_size,
          mime_type: params[:file].content_type,
          processing_status: 'pending'
        )
        @report.family_member_id = family_member_id

        # Explicitly assign enum value
        @report.report_type = report_type if report_type.present?

        # Store doctor information for prescriptions
        @report.doctor_name = params[:doctor_name] if params[:doctor_name].present?
        @report.doctor_phone = params[:doctor_phone] if params[:doctor_phone].present?
        @report.doctor_clinic = params[:doctor_clinic] if params[:doctor_clinic].present?

        # Set skip_ai_analysis flag if user chose not to analyze
        # For prescriptions (general), always skip
        # For lab/imaging, skip if user didn't enable AI analysis
        skip_ai = params[:skip_ai_analysis] == 'true' || @report.report_type == 'general'
        @report.skip_ai_analysis = skip_ai

        # Check quota for non-prescription reports (skip check for prescriptions since they don't use AI)
        if @report.report_type != 'general' && !skip_ai && !current_user.can_analyze_report?
          return render json: {
            error: 'Monthly analysis quota exceeded',
            quota_limit: current_user.get_monthly_quota_limit,
            quota_used: current_user.analyses_used_this_month,
            subscription_tier: current_user.subscription_tier,
            message: "You've reached your #{current_user.get_monthly_quota_limit} analyses per month limit (#{current_user.subscription_tier} plan). Upgrade to analyze more reports.",
            upgrade_url: '/upgrade'
          }, status: 429
        end

        @report.save!

        # Store file to R2
        R2Client.put(file_key, file_blob)

        # For testing/MVP: Always return success and queue for async processing
        render json: async_response(@report), status: 201

        # Queue processing job asynchronously (fire and forget)
        ProcessReportJob.perform_later(@report.id)
      rescue StandardError => e
        Rails.logger.error("Report creation error: #{e.class} - #{e.message}")
        Rails.logger.error(e.backtrace.first(10).join("\n"))
        @report.update(processing_status: 'failed', processing_error: e.message) if @report
        render json: { error: e.message }, status: 422
      end

      # GET /api/v1/reports
      # List all reports for current user
      def index
        @reports = current_user.medical_reports.order(created_at: :desc)
        render json: @reports.map { |r| report_list_json(r) }
      end

      # GET /api/v1/reports/:id
      # Get single report details
      def show
        authorize_report!(@report)
        render json: report_detail_json(@report)
      end

      # GET /api/v1/reports/:id/status
      # Check async processing status
      def status
        authorize_report!(@report)
        job = @report.report_processing_jobs.order(created_at: :desc).first

        # Check if this is a prescription (will skip AI analysis)
        is_prescription = @report.report_type == 'general' || @report.report_type.nil? || @report.report_type.blank?

        if job
          render json: {
            id: @report.id,
            status: @report.processing_status,
            progress_percent: calculate_progress(job),
            error: @report.processing_error,
            skip_ai_analysis: is_prescription,
            quota_usage: current_user.quota_usage_percent,
            monthly_cost: current_user.monthly_api_cost,
            total_cost: current_user.total_api_cost
          }
        else
          render json: {
            id: @report.id,
            status: @report.processing_status,
            progress_percent: @report.processing_status == 'completed' ? 100 : 0,
            error: @report.processing_error,
            skip_ai_analysis: is_prescription,
            quota_usage: current_user.quota_usage_percent,
            monthly_cost: current_user.monthly_api_cost,
            total_cost: current_user.total_api_cost
          }
        end
      end

      # GET /api/v1/quota-info
      # Get user's quota and cost information
      def quota_info
        current_user.reset_quota_if_needed

        render json: {
          subscription_tier: current_user.subscription_tier,
          quota_limit: current_user.get_monthly_quota_limit,
          analyses_used_this_month: current_user.analyses_used_this_month,
          quota_usage_percent: current_user.quota_usage_percent,
          monthly_api_cost: current_user.monthly_api_cost.round(2),
          total_api_cost: current_user.total_api_cost.round(2),
          cost_threshold_exceeded: current_user.quota_exceeded_at.present?
        }
      end

      # GET /api/v1/reports/:id/download
      # Download report file
      def download
        begin
          authorize_report!(@report)
          file_content = R2Client.get(@report.file_key)

          # Set response headers for file download
          response.headers['Content-Type'] = @report.mime_type || 'application/octet-stream'
          response.headers['Content-Disposition'] = "attachment; filename=\"#{@report.filename}\""
          response.headers['Content-Length'] = file_content.bytesize.to_s
          response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'

          # Write binary data directly to response
          self.response_body = file_content
        rescue StandardError => e
          Rails.logger.error("Download Error: #{e.class} - #{e.message}")
          Rails.logger.error("Backtrace: #{e.backtrace.join("\n")}")
          render json: { error: e.message }, status: 500
        end
      end

      # GET /api/v1/reports/:id/dashboard
      # Get full report data (findings, trends, analysis)
      def dashboard
        authorize_report!(@report)
        language = params[:language] || current_user.language_preference || 'english'
        render json: dashboard_json(@report, language)
      end

      # GET /api/v1/reports/trends
      # Get health trends for current user (extracted metrics over time)
      def trends
        time_range = parse_time_range(params[:period] || '6months')

        # Get all findings for current user within time range
        findings = ReportFinding
          .joins(:medical_report)
          .where(medical_reports: { user_id: current_user.id })
          .where('report_findings.created_at >= ?', time_range[:start])
          .order('report_findings.created_at DESC')

        # Group findings by test_name and aggregate
        trends_data = aggregate_findings(findings)

        render json: {
          trends: trends_data,
          period: params[:period] || '6months',
          data_available: trends_data.any?
        }
      rescue StandardError => e
        Rails.logger.error("Error fetching trends: #{e.message}")
        render json: { error: e.message }, status: 422
      end

      # DELETE /api/v1/reports/:id
      # Delete an unprocessed or prescription report
      def destroy
        authorize_report!(@report)

        # Allow deleting reports if:
        # 1. Status is not 'completed' (pending, processing, failed) - anyone can delete
        # 2. OR it's a prescription (report_type == 'general') - anyone can delete
        # 3. OR it's a processed lab/imaging report AND user is admin
        is_unprocessed = @report.processing_status != 'completed'
        is_prescription = @report.report_type == 'general' || @report.report_type.nil?
        is_admin = current_user.admin?
        is_processed_lab = @report.processing_status == 'completed' && (@report.report_type == 'lab' || @report.report_type == 'imaging')

        Rails.logger.info("Delete Report: id=#{@report.id}, status=#{@report.processing_status}, type=#{@report.report_type}, unprocessed=#{is_unprocessed}, prescription=#{is_prescription}, is_admin=#{is_admin}")

        # Allow deletion if unprocessed, prescription, or (processed lab AND admin)
        unless is_unprocessed || is_prescription || (is_processed_lab && is_admin)
          return render json: {
            error: 'Only admins can delete AI-processed lab and scan reports',
            report_status: @report.processing_status,
            report_type: @report.report_type,
            required_role: 'admin'
          }, status: 403
        end

        @report.destroy!
        render json: { success: true, message: 'Report deleted' }
      rescue StandardError => e
        Rails.logger.error("Report deletion error: #{e.message}")
        render json: { error: e.message }, status: 422
      end

      # GET /api/v1/doctors/:doctor_id/prescriptions
      # Get all prescriptions linked to a specific doctor (with pagination & filtering)
      def prescriptions_by_doctor
        doctor_id = params[:doctor_id]
        page = (params[:page] || 1).to_i
        per_page = 20

        doctor = Doctor.find(doctor_id)

        # Only show prescriptions for current user
        prescriptions = MedicalReport
          .where(user_id: current_user.id)
          .where(doctor_id: doctor_id)
          .where(report_type: 'general')

        # Filter by date range if provided
        if params[:from].present?
          prescriptions = prescriptions.where('created_at >= ?', Date.parse(params[:from]))
        end
        if params[:to].present?
          prescriptions = prescriptions.where('created_at <= ?', Date.parse(params[:to]))
        end

        prescriptions = prescriptions.order(created_at: :desc)
        total = prescriptions.count
        prescriptions = prescriptions.limit(per_page).offset((page - 1) * per_page)

        render json: {
          doctor: {
            id: doctor.id,
            name: doctor.name,
            clinic: doctor.clinic_name,
            phone: doctor.phone_number,
            specialty: doctor.specialty&.name
          },
          prescriptions: prescriptions.map { |r| prescription_json(r) },
          total_count: total,
          page: page,
          pages: (total.to_f / per_page).ceil
        }
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Doctor not found' }, status: 404
      rescue ArgumentError => e
        render json: { error: 'Invalid date format. Use YYYY-MM-DD' }, status: 422
      end

      # GET /api/v1/prescriptions/by-doctor
      # Get all prescriptions grouped by doctor for current user
      def prescriptions_grouped_by_doctor
        prescriptions = MedicalReport
          .where(user_id: current_user.id)
          .where(report_type: 'general')
          .includes(:doctor)
          .order(created_at: :desc)

        # Group by doctor
        grouped = {}
        prescriptions.each do |rx|
          doctor_key = rx.doctor_id || 'unlinked'
          grouped[doctor_key] ||= {
            doctor: rx.doctor ? doctor_summary(rx.doctor) : unlinked_doctor_info(rx),
            prescriptions: []
          }
          grouped[doctor_key][:prescriptions] << prescription_json(rx)
        end

        render json: {
          doctors_with_prescriptions: grouped.values,
          total_prescriptions: prescriptions.count,
          total_doctors: grouped.keys.select { |k| k != 'unlinked' }.count,
          unlinked_prescriptions: grouped['unlinked']&.dig(:prescriptions)&.count || 0
        }
      end

      # POST /api/v1/reports/:id/analyze
      # Analyze a report that was previously skipped
      def analyze
        authorize_report!(@report)

        # Only allow analysis for non-prescription reports that were skipped
        if @report.report_type == 'general'
          return render json: { error: 'Prescriptions cannot be analyzed with AI' }, status: 422
        end

        unless @report.skip_ai_analysis
          return render json: { error: 'Report has already been analyzed' }, status: 422
        end

        # Queue the analysis job
        begin
          # Clear the skip flag so we don't analyze twice
          @report.update(skip_ai_analysis: false)
          AnalyzeReportJob.perform_later(@report.id)
          render json: { status: 'processing', message: 'Report analysis queued' }
        rescue StandardError => e
          Rails.logger.error("Failed to queue analysis: #{e.message}")
          render json: { error: 'Failed to start analysis' }, status: 422
        end
      end

      private

      def set_report
        @report = MedicalReport.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Report not found' }, status: 404
      end

      def authorize_report!(report)
        # Allow if user is the owner or accessing via valid share token
        is_owner = current_user && report.user_id == current_user.id
        is_shared_public = has_valid_share_token?(report)

        render json: { error: 'Unauthorized' }, status: 403 unless is_owner || is_shared_public
      end

      def authenticate_for_download
        # Try to authenticate user from token, but don't fail if not present
        # (they might be using a share token instead)
        begin
          authenticate_request!
        rescue StandardError
          # Not authenticated, will check for share token instead
        end
      end

      def check_share_token_for_download
        # Allow public download if share token is valid, otherwise require auth
        if params[:share_token].present?
          @share_token_valid = ReportSharing.find_by(
            share_token: params[:share_token],
            medical_report_id: @report.id
          )&.access_granted?

          render json: { error: 'Invalid or expired share link' }, status: 403 unless @share_token_valid
        elsif !current_user
          render json: { error: 'Missing authorization token or share link' }, status: 401
        else
          authorize_report!(@report)
        end
      end

      def has_valid_share_token?(report)
        return false unless params[:share_token].present?

        ReportSharing.find_by(
          share_token: params[:share_token],
          medical_report_id: report.id,
          access_granted: true
        ).present?
      end

      def validate_file!(file)
        # Check file size (max 50MB)
        raise 'File too large (max 50MB)' if file.size > 50.megabytes

        # Check MIME type
        allowed_types = ['application/pdf', 'image/jpeg', 'image/png']
        raise 'Invalid file type' unless allowed_types.include?(file.content_type)
      end

      def check_rate_limit!
        # Max 100 uploads per hour per user
        recent_uploads = current_user.medical_reports.where('created_at > ?', 1.hour.ago).count
        raise 'Rate limit exceeded (max 100 uploads per hour)' if recent_uploads >= 100
      end

      def check_duplicate_report!(filename, file_size, family_member_id)
        # Check if family member has uploaded this exact file recently (same filename + size within 24 hours)
        # This helps prevent accidental duplicate uploads
        MedicalReport
          .where(filename: filename)
          .where(file_size: file_size)
          .where(family_member_id: family_member_id)
          .where('created_at > ?', 24.hours.ago)
          .order(created_at: :desc)
          .first
      end

      def should_process_sync?(report)
        report.file_size < 2.megabytes
      end


      def process_report_sync!(report, file_content)
        begin

          # Extract text from medical report using configured AI provider
          extracted_text = ReportAnalyzer.extract_text(
            file_content,
            report.mime_type || 'application/pdf'
          )

          # Parse labs (hardcoded patterns + AI provider fallback)
          findings = LabParser.parse(extracted_text)
          if findings.length < 3
            findings = ReportAnalyzer.extract_labs(extracted_text)
          end

          # Store findings
          ReportFinding.create_batch(report.id, findings)

          # Calculate trends
          TrendCalculator.calculate(current_user, findings)

          # Update report status
          report.update(processing_status: 'completed', processed_at: Time.current)
        rescue StandardError => e
          Rails.logger.error("Sync processing error: #{e.message}")
          report.update(processing_status: 'failed', processing_error: e.message)
          raise
        end
      end


      def calculate_progress(job)
        case job.status
        when 'pending'
          10
        when 'processing'
          50
        when 'completed'
          100
        when 'failed'
          nil
        else
          0
        end
      end

      def sync_response(report)
        findings = report.report_findings
        {
          id: report.id,
          status: 'completed',
          uploaded_at: report.created_at,
          findings: findings.map { |f| finding_json(f) },
          file_size: report.file_size,
          filename: report.filename
        }
      end

      def async_response(report)
        {
          id: report.id,
          status: 'processing',
          uploaded_at: report.created_at,
          file_size: report.file_size,
          filename: report.filename,
          poll_url: "/api/v1/reports/#{report.id}/status",
          estimated_processing_time_seconds: 30
        }
      end

      def report_list_json(report)
        {
          id: report.id,
          filename: report.filename,
          uploaded_at: report.created_at,
          status: report.processing_status,
          findings_count: report.report_findings.count,
          family_member_id: report.family_member_id,
          family_member_name: report.family_member&.name || current_user.name,
          report_type: report.report_type || 'general',
          # Include doctor/lab information for all report types
          doctor_name: report.doctor_name,
          doctor_phone: report.doctor_phone,
          doctor_clinic: report.doctor_clinic
        }
      end

      def report_detail_json(report, user = nil)
        user ||= current_user
        is_prescription = report.report_type == 'general' || report.report_type.nil? || report.report_type.blank?

        # Determine if user can delete this report
        is_unprocessed = report.processing_status != 'completed'
        is_admin = user&.admin?
        is_processed_lab = report.processing_status == 'completed' && (report.report_type == 'lab' || report.report_type == 'imaging')
        can_delete = is_unprocessed || is_prescription || (is_processed_lab && is_admin)

        detail = {
          id: report.id,
          filename: report.filename,
          uploaded_at: report.created_at,
          status: report.processing_status,
          file_size: report.file_size,
          report_type: report.report_type || 'general',
          has_analysis: report.report_analysis.present?,
          analysis_skipped: is_prescription || !report.report_analysis.present?,
          can_delete: can_delete,
          findings: report.report_findings.map { |f| finding_json(f) },
          # Include doctor information for ALL report types
          doctor_name: report.doctor_name,
          doctor_phone: report.doctor_phone,
          doctor_clinic: report.doctor_clinic
        }

        detail
      end

      def prescription_json(report)
        {
          id: report.id,
          filename: report.filename,
          uploaded_at: report.created_at,
          doctor_name: report.doctor_name,
          doctor_phone: report.doctor_phone,
          doctor_clinic: report.doctor_clinic,
          extracted_at: report.extracted_at,
          family_member: report.family_member&.name || current_user.name
        }
      end

      def doctor_summary(doctor)
        {
          id: doctor.id,
          name: doctor.name,
          clinic: doctor.clinic_name,
          phone: doctor.phone_number,
          specialty: doctor.specialty&.name,
          verified: doctor.verified,
          rating: doctor.rating
        }
      end

      def unlinked_doctor_info(report)
        {
          id: nil,
          name: report.doctor_name || 'Unknown Doctor',
          clinic: report.doctor_clinic || 'Not specified',
          phone: report.doctor_phone || 'Not specified',
          specialty: nil,
          verified: false,
          extracted: true
        }
      end

      def finding_json(finding, language = 'english')
        {
          test_name: TranslationService.translate(finding.test_name, language),
          value: finding.test_value,
          unit: finding.unit,
          reference_min: finding.reference_min,
          reference_max: finding.reference_max,
          status: finding.status
        }
      end

      def dashboard_json(report, language = 'english')
        findings = report.report_findings
        trends_data = report.user.report_trends.where(test_name: findings.pluck(:test_name))
        # Check if analysis was skipped (for prescriptions)
        is_prescription = report.report_type == 'general' || report.report_type.nil? || report.report_type.blank?
        analysis_skipped = is_prescription || !report.report_analysis.present?

        {
          report: {
            id: report.id,
            uploaded_at: report.created_at,
            filename: report.filename,
            file_size: report.file_size,
            processing_completed_at: report.processed_at,
            report_type: report.report_type || 'general',
            analysis_skipped: analysis_skipped
          },
          findings: findings.map { |f| finding_json(f, language) },
          trends: trends_data.map { |t| trend_json(t, language) }.compact,
          analysis: report.report_analysis ? analysis_json(report.report_analysis, language) : nil,
          language: language
        }
      end

      def trend_json(trend, language = 'english')
        {
          test_name: TranslationService.translate(trend.test_name, language),
          values: trend.values,
          dates: trend.dates,
          direction: trend.trend_direction,
          change_percent: trend.change_percent
        }
      end

      def analysis_json(analysis, language = 'english')
        conditions = analysis.possible_conditions.is_a?(String) ? JSON.parse(analysis.possible_conditions) : analysis.possible_conditions
        translated_conditions = conditions.map do |condition|
          {
            name: TranslationService.translate(condition['name'], language),
            description: TranslationService.translate(condition['description'], language),
            likelihood: condition['likelihood']
          }
        end

        {
          summary: TranslationService.translate(analysis.analysis_text, language),
          urgency: analysis.urgency_recommendation,
          possible_conditions: translated_conditions
        }
      end

      def parse_time_range(period)
        end_time = Time.current
        start_time = case period
                     when '1month'
                       end_time - 1.month
                     when '3months'
                       end_time - 3.months
                     when '6months'
                       end_time - 6.months
                     when '1year'
                       end_time - 1.year
                     else
                       end_time - 6.months
                     end
        { start: start_time, end: end_time }
      end

      def aggregate_findings(findings)
        # Group findings by test_name and prepare for trends display
        grouped = findings.group_by(&:test_name)

        grouped.map do |test_name, test_findings|
          sorted_findings = test_findings.sort_by { |f| f.created_at }

          {
            name: test_name,
            values: sorted_findings.map { |f| f.test_value.to_f },
            dates: sorted_findings.map { |f| f.created_at.strftime('%b') },
            unit: test_findings.first.unit,
            average: average_value(sorted_findings),
            min: sorted_findings.map(&:test_value).map(&:to_f).min,
            max: sorted_findings.map(&:test_value).map(&:to_f).max,
            change_percent: calculate_change_percent(sorted_findings),
            status: determine_trend_status(sorted_findings),
            color: color_for_metric(test_name)
          }
        end
      end

      def average_value(findings)
        values = findings.map { |f| f.test_value.to_f }
        return 0 if values.empty?
        (values.sum / values.length).round(1)
      end

      def calculate_change_percent(findings)
        return 0 if findings.length < 2
        first_value = findings.first.test_value.to_f
        last_value = findings.last.test_value.to_f
        return 0 if first_value == 0
        (((last_value - first_value) / first_value) * 100).round(1)
      end

      def determine_trend_status(findings)
        change = calculate_change_percent(findings)
        if change < -5
          'improving'
        elsif change > 5
          'declining'
        else
          'stable'
        end
      end

      def color_for_metric(test_name)
        case test_name.downcase
        when /glucose|sugar|blood sugar/
          'from-blue-500 to-cyan-500'
        when /cholesterol/
          'from-red-500 to-pink-500'
        when /weight/
          'from-green-500 to-emerald-500'
        when /pressure|bp/
          'from-orange-500 to-red-500'
        else
          'from-indigo-500 to-purple-500'
        end
      end
    end
  end
end
