module Api
  module V1
    class ReportSharingsController < ApplicationController
      before_action :authenticate_request!, except: [:show]
      before_action :set_report, only: [:create, :index_by_report]
      before_action :set_sharing, only: [:show, :destroy, :revoke, :grant]

      # POST /api/v1/reports/:report_id/share
      # Share report with doctor (manual or via email)
      def create
        doctor_id = params[:doctor_id]
        doctor_email = params[:doctor_email]
        share_type = params[:share_type] || 'link' # 'link' or 'doctor'
        message = params[:message]

        # Validate input
        if share_type == 'doctor' && !doctor_id && !doctor_email
          return render json: { error: 'doctor_id or doctor_email required' }, status: 422
        end

        sharing = @report.report_sharings.build(
          user_id: current_user.id,
          doctor_id: doctor_id,
          doctor_email: doctor_email,
          share_type: share_type,
          message: message
        )

        if sharing.save
          # Send email if sharing with doctor email
          if doctor_email.present?
            ReportSharingMailer.share_report_email(sharing).deliver_later
          end

          render json: {
            success: true,
            sharing: sharing_json(sharing),
            share_link: sharing.share_link
          }, status: 201
        else
          Rails.logger.error("ReportSharing save failed: #{sharing.errors.full_messages.inspect}")
          render json: { errors: sharing.errors.full_messages }, status: 422
        end
      end

      # GET /api/v1/reports/:report_id/shares
      # Get all shares for a report
      def index_by_report
        authorize_resource!(@report)

        sharings = @report.report_sharings.includes(:doctor).order('created_at DESC')

        render json: {
          report_id: @report.id,
          sharings: sharings.map { |s| sharing_json(s) },
          total: sharings.count
        }
      end

      # GET /api/v1/user/shared-reports
      # Get all reports shared with current user (as doctor)
      def index_as_doctor
        doctor_id = current_user.doctor&.id
        return render json: { reports: [] } unless doctor_id

        sharings = ReportSharing.by_doctor(doctor_id).active.order('created_at DESC')

        render json: {
          total: sharings.count,
          shared_reports: sharings.map { |s| shared_report_json(s) }
        }
      end

      # GET /api/v1/user/my-shares
      # Get all reports user has shared
      def my_shares
        sharings = ReportSharing.by_user(current_user.id).active.order('created_at DESC')

        render json: {
          total: sharings.count,
          my_shares: sharings.map { |s| sharing_json(s) }
        }
      end

      # POST /api/v1/report-sharings/:id/revoke
      # Revoke access to shared report
      def revoke
        authorize_sharing_owner!

        if @sharing.revoke_access
          render json: { success: true, message: 'Access revoked' }
        else
          render json: { error: 'Failed to revoke access' }, status: 422
        end
      end

      # POST /api/v1/report-sharings/:id/grant
      # Restore access to shared report
      def grant
        authorize_sharing_owner!

        if @sharing.grant_access
          render json: { success: true, message: 'Access granted' }
        else
          render json: { error: 'Failed to grant access' }, status: 422
        end
      end

      # DELETE /api/v1/report-sharings/:id
      # Delete sharing
      def destroy
        authorize_sharing_owner!

        if @sharing.destroy
          render json: { success: true, message: 'Sharing deleted' }
        else
          render json: { error: 'Failed to delete' }, status: 422
        end
      end

      # GET /api/v1/report-sharings/:id
      def show
        authorize_sharing_viewer!(@sharing)
        @sharing.record_view

        render json: shared_report_json(@sharing)
      end

      private

      def set_report
        @report = MedicalReport.find(params[:report_id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Report not found' }, status: 404
      end

      def set_sharing
        @sharing = ReportSharing.find_by(id: params[:id]) || ReportSharing.find_by(share_token: params[:id])
        render json: { error: 'Share not found' }, status: 404 unless @sharing
      end

      def authorize_resource!(report)
        render json: { error: 'Unauthorized' }, status: 403 unless report.user_id == current_user.id
      end

      def authorize_sharing_owner!
        render json: { error: 'Unauthorized' }, status: 403 unless @sharing.user_id == current_user.id
      end

      def authorize_sharing_viewer!(sharing)
        # Allow if:
        # 1. User is owner
        # 2. User is the doctor it's shared with
        # 3. Accessing via public token (no authentication needed)
        is_owner = current_user && sharing.user_id == current_user.id
        is_doctor = current_user && sharing.doctor_id && sharing.doctor_id == current_user.id
        is_public_link = params[:id] && !params[:id].to_i.to_s.eql?(params[:id]) # Token-based, not a UUID

        render json: { error: 'Unauthorized' }, status: 403 unless is_owner || is_doctor || is_public_link
      end

      def sharing_json(sharing)
        {
          id: sharing.id,
          report_id: sharing.medical_report_id,
          user_id: sharing.user_id,
          doctor_id: sharing.doctor_id,
          doctor_name: sharing.doctor&.name,
          doctor_email: sharing.doctor_email,
          share_type: sharing.share_type,
          share_link: sharing.share_link,
          message: sharing.message,
          view_count: sharing.view_count,
          last_viewed_at: sharing.last_viewed_at,
          access_granted: sharing.access_granted,
          created_at: sharing.created_at
        }
      end

      def shared_report_json(sharing)
        report = sharing.medical_report
        analysis = report.report_analysis

        {
          id: sharing.id,
          report: {
            id: report.id,
            report_type: report.report_type,
            file_name: report.filename,
            status: report.processing_status,
            key_findings: analysis&.possible_conditions,
            analysis_summary: analysis&.analysis_text,
            uploaded_at: report.created_at
          },
          shared_by: {
            name: sharing.user.name,
            email: sharing.user.email
          },
          message: sharing.message,
          view_count: sharing.view_count,
          last_viewed_at: sharing.last_viewed_at,
          shared_at: sharing.created_at
        }
      end
    end
  end
end
