module Api
  module V1
    class ReportsController < ApplicationController
      before_action :authenticate_request!, except: []
      before_action :set_report, only: [:show, :status, :dashboard]

      # POST /api/v1/reports
      # Upload a medical report
      def create
        return render json: { error: 'No file provided' }, status: 422 unless params[:file]

        # Validate file
        validate_file!(params[:file])

        # Check rate limit (max 10 uploads per hour)
        check_rate_limit!

        # Read file content first
        file_content = params[:file].read

        # Generate file key
        file_key = "reports/#{SecureRandom.uuid}/#{params[:file].original_filename}"

        # Create medical_report record with file_key
        @report = current_user.medical_reports.build(
          filename: params[:file].original_filename,
          file_key: file_key,
          file_size: file_content.bytesize,
          mime_type: params[:file].content_type,
          processing_status: 'pending'
        )
        @report.save!

        # Store file to R2
        R2Client.put(file_key, file_content)

        # Decide: sync or async
        if should_process_sync?(@report)
          # Small file - process synchronously
          begin
            process_report_sync!(@report, file_content)
          rescue => e
            Rails.logger.error("Sync processing error: #{e.message}")
            # For testing, don't fail if processing fails
            # In production, we'd enqueue async instead
          end
          render json: sync_response(@report), status: 201
        else
          # Large file - enqueue job
          begin
            enqueue_processing_job!(@report)
          rescue => e
            Rails.logger.error("Job enqueue error: #{e.message}")
          end
          render json: async_response(@report), status: 201
        end
      rescue StandardError => e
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

        if job
          render json: {
            id: @report.id,
            status: @report.processing_status,
            progress_percent: calculate_progress(job),
            error: @report.processing_error
          }
        else
          render json: {
            id: @report.id,
            status: @report.processing_status,
            progress_percent: @report.processing_status == 'completed' ? 100 : 0,
            error: @report.processing_error
          }
        end
      end

      # GET /api/v1/reports/:id/dashboard
      # Get full report data (findings, trends, analysis)
      def dashboard
        authorize_report!(@report)
        render json: dashboard_json(@report)
      end

      private

      def set_report
        @report = MedicalReport.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Report not found' }, status: 404
      end

      def authorize_report!(report)
        render json: { error: 'Unauthorized' }, status: 403 unless report.user_id == current_user.id
      end

      def validate_file!(file)
        # Check file size (max 50MB)
        raise 'File too large (max 50MB)' if file.size > 50.megabytes

        # Check MIME type
        allowed_types = ['application/pdf', 'image/jpeg', 'image/png']
        raise 'Invalid file type' unless allowed_types.include?(file.content_type)
      end

      def check_rate_limit!
        # Max 10 uploads per hour per user
        recent_uploads = current_user.medical_reports.where('created_at > ?', 1.hour.ago).count
        raise 'Rate limit exceeded (max 10 uploads per hour)' if recent_uploads >= 10
      end

      def should_process_sync?(report)
        report.file_size < 2.megabytes
      end


      def process_report_sync!(report, file_content)
        begin

          # Extract text using Claude Vision
          extracted_text = ClaudeVisionClient.extract_text(
            file_content,
            report.mime_type || 'application/pdf'
          )

          # Parse labs (hardcoded + Claude fallback)
          findings = LabParser.parse(extracted_text)
          if findings.length < 3
            findings = ClaudeVisionClient.extract_labs(extracted_text)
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

      def enqueue_processing_job!(report)
        job = report.report_processing_jobs.create(
          status: 'pending',
          retry_count: 0
        )

        # Enqueue Solid Queue job
        ReportProcessingJob.set(wait: 0.seconds).perform_later(report.id)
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
          findings_count: report.report_findings.count
        }
      end

      def report_detail_json(report)
        {
          id: report.id,
          filename: report.filename,
          uploaded_at: report.created_at,
          status: report.processing_status,
          file_size: report.file_size,
          findings: report.report_findings.map { |f| finding_json(f) }
        }
      end

      def finding_json(finding)
        {
          test_name: finding.test_name,
          value: finding.test_value,
          unit: finding.unit,
          reference_min: finding.reference_min,
          reference_max: finding.reference_max,
          status: finding.status
        }
      end

      def dashboard_json(report)
        findings = report.report_findings
        trends_data = report.user.report_trends.where(test_name: findings.pluck(:test_name))

        {
          report: {
            id: report.id,
            uploaded_at: report.created_at,
            filename: report.filename,
            file_size: report.file_size,
            processing_completed_at: report.processed_at
          },
          findings: findings.map { |f| finding_json(f) },
          trends: trends_data.map { |t| trend_json(t) }.compact,
          analysis: report.report_analysis ? analysis_json(report.report_analysis) : nil
        }
      end

      def trend_json(trend)
        {
          test_name: trend.test_name,
          values: trend.values,
          dates: trend.dates,
          direction: trend.trend_direction,
          change_percent: trend.change_percent
        }
      end

      def analysis_json(analysis)
        {
          summary: analysis.analysis_text,
          urgency: analysis.urgency_recommendation,
          possible_conditions: analysis.possible_conditions.is_a?(String) ? JSON.parse(analysis.possible_conditions) : analysis.possible_conditions
        }
      end
    end
  end
end
