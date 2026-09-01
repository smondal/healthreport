module Api
  module V1
    class FamilyMembersController < ApplicationController
      before_action :authenticate_request!
      before_action :set_family_member, only: [:show, :update, :destroy, :reports, :trends]

      # GET /api/v1/family-members
      # List all family members for current user
      def index
        @family_members = current_user.family_members.ordered
        render json: {
          family_members: @family_members.map { |m| family_member_json(m) },
          total: @family_members.count
        }
      end

      # POST /api/v1/family-members
      # Create new family member
      def create
        @family_member = current_user.family_members.build(family_member_params)

        if @family_member.save
          render json: family_member_json(@family_member), status: 201
        else
          render json: { errors: @family_member.errors.full_messages }, status: 422
        end
      end

      # GET /api/v1/family-members/:id
      # Get specific family member details
      def show
        render json: family_member_detail_json(@family_member)
      end

      # PATCH /api/v1/family-members/:id
      # Update family member info
      def update
        if @family_member.update(family_member_params)
          render json: family_member_json(@family_member)
        else
          render json: { errors: @family_member.errors.full_messages }, status: 422
        end
      end

      # DELETE /api/v1/family-members/:id
      # Remove family member
      def destroy
        @family_member.destroy
        render json: { message: "Family member deleted successfully" }, status: 200
      end

      # GET /api/v1/family-members/:id/reports
      # Get reports for specific family member
      def reports
        reports = @family_member.medical_reports.order(created_at: :desc)
        render json: {
          family_member: family_member_json(@family_member),
          reports: reports.map { |r| report_list_json(r) },
          total: reports.count
        }
      end

      # GET /api/v1/family-members/:id/trends
      # Get health trends for specific family member
      def trends
        time_range = parse_time_range(params[:period] || '6months')

        # Get all findings for this family member within time range
        findings = ReportFinding
          .joins(:medical_report)
          .where(medical_reports: { family_member_id: @family_member.id })
          .where('report_findings.created_at >= ?', time_range[:start])
          .order('report_findings.created_at DESC')

        # Aggregate findings by test_name
        trends_data = aggregate_findings(findings)

        render json: {
          family_member: family_member_json(@family_member),
          trends: trends_data,
          period: params[:period] || '6months',
          data_available: trends_data.any?
        }
      rescue StandardError => e
        Rails.logger.error("Error fetching member trends: #{e.message}")
        render json: { error: e.message }, status: 422
      end

      # GET /api/v1/family-members/group-trends
      # Get aggregated trends for all family members (group view)
      def group_trends
        time_range = parse_time_range(params[:period] || '6months')
        member_ids = params[:member_ids] || current_user.family_members.pluck(:id)

        # Validate member_ids belong to user
        members = current_user.family_members.where(id: member_ids)
        return render json: { error: 'No valid family members specified' }, status: 400 if members.empty?

        # Get findings for all specified members
        findings = ReportFinding
          .joins(:medical_report)
          .where(medical_reports: { family_member_id: member_ids })
          .where('report_findings.created_at >= ?', time_range[:start])
          .includes(:medical_report)
          .order('report_findings.created_at DESC')

        # Group by member and metric
        grouped_trends = {}
        members.each do |member|
          member_findings = findings.select { |f| f.medical_report.family_member_id == member.id }
          grouped_trends[member.id] = {
            member: family_member_json(member),
            trends: aggregate_findings(member_findings)
          }
        end

        render json: {
          family_members: members.map { |m| family_member_json(m) },
          trends_by_member: grouped_trends,
          period: params[:period] || '6months',
          data_available: grouped_trends.any?
        }
      rescue StandardError => e
        Rails.logger.error("Error fetching group trends: #{e.message}")
        render json: { error: e.message }, status: 422
      end

      private

      def set_family_member
        @family_member = current_user.family_members.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Family member not found' }, status: 404
      end

      def family_member_params
        params.require(:family_member).permit(:name, :relationship, :date_of_birth, :gender, :medical_conditions, :medications, :blood_type, :is_primary)
      end

      def family_member_json(member)
        {
          id: member.id,
          name: member.name,
          relationship: member.relationship,
          display_name: member.display_name,
          age: member.age,
          gender: member.gender,
          blood_type: member.blood_type,
          is_primary: member.is_primary,
          reports_count: member.medical_reports.count,
          created_at: member.created_at
        }
      end

      def family_member_detail_json(member)
        {
          id: member.id,
          name: member.name,
          relationship: member.relationship,
          display_name: member.display_name,
          date_of_birth: member.date_of_birth,
          age: member.age,
          gender: member.gender,
          blood_type: member.blood_type,
          medical_conditions: member.medical_conditions,
          medications: member.medications,
          is_primary: member.is_primary,
          reports_count: member.medical_reports.count,
          created_at: member.created_at,
          updated_at: member.updated_at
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
