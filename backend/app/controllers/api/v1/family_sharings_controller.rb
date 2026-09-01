module Api
  module V1
    class FamilySharingsController < ApplicationController
      before_action :authenticate_request!
      before_action :set_family_sharing, only: [:show, :accept, :reject, :revoke]

      # GET /api/v1/family-sharings/sent
      # Get sharing requests sent by current user
      def sent
        sharings = current_user.family_sharings_shared_by.includes(:shared_with, :family_member)
        render json: {
          sharings: sharings.map { |s| sharing_json(s) },
          total: sharings.count
        }
      end

      # GET /api/v1/family-sharings/received
      # Get sharing requests received by current user
      def received
        sharings = current_user.family_sharings_shared_with.where(status: :pending).includes(:shared_by, :family_member)
        render json: {
          sharings: sharings.map { |s| sharing_json(s) },
          total: sharings.count
        }
      end

      # GET /api/v1/family-sharings/active
      # Get active sharing (accepted access to other people's family members)
      def active
        sharings = current_user.family_sharings_shared_with.where(status: :accepted).includes(:shared_by, :family_member)
        render json: {
          sharings: sharings.map { |s| sharing_detail_json(s) },
          total: sharings.count
        }
      end

      # POST /api/v1/family-sharings
      # Send sharing request
      def create
        family_member_id = params[:family_member_id]
        shared_with_user_id = params[:shared_with_user_id]
        access_level = params[:access_level] || 'view_only'

        family_member = current_user.family_members.find_by(id: family_member_id)
        return render json: { error: 'Family member not found' }, status: 404 unless family_member

        shared_with_user = User.find_by(id: shared_with_user_id)
        return render json: { error: 'User to share with not found' }, status: 404 unless shared_with_user

        sharing = FamilySharing.new(
          shared_by: current_user,
          shared_with: shared_with_user,
          family_member: family_member,
          access_level: access_level,
          message: params[:message]
        )

        if sharing.save
          # TODO: Send notification email to shared_with_user
          render json: sharing_json(sharing), status: 201
        else
          render json: { errors: sharing.errors.full_messages }, status: 422
        end
      end

      # GET /api/v1/family-sharings/:id
      # Get sharing details
      def show
        render json: sharing_detail_json(@family_sharing)
      end

      # POST /api/v1/family-sharings/:id/accept
      # Accept sharing request
      def accept
        if @family_sharing.shared_with_user_id != current_user.id
          return render json: { error: 'Unauthorized' }, status: 403
        end

        if @family_sharing.update(status: :accepted, accepted_at: Time.current)
          render json: sharing_json(@family_sharing)
        else
          render json: { errors: @family_sharing.errors.full_messages }, status: 422
        end
      end

      # POST /api/v1/family-sharings/:id/reject
      # Reject sharing request
      def reject
        if @family_sharing.shared_with_user_id != current_user.id
          return render json: { error: 'Unauthorized' }, status: 403
        end

        if @family_sharing.update(status: :rejected)
          render json: sharing_json(@family_sharing)
        else
          render json: { errors: @family_sharing.errors.full_messages }, status: 422
        end
      end

      # DELETE /api/v1/family-sharings/:id/revoke
      # Revoke sharing access
      def revoke
        if @family_sharing.shared_by_user_id != current_user.id
          return render json: { error: 'Only the person who shared can revoke access' }, status: 403
        end

        if @family_sharing.update(status: :revoked)
          render json: { message: 'Sharing revoked successfully' }
        else
          render json: { errors: @family_sharing.errors.full_messages }, status: 422
        end
      end

      private

      def set_family_sharing
        @family_sharing = FamilySharing.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: 'Sharing not found' }, status: 404
      end

      def sharing_json(sharing)
        {
          id: sharing.id,
          family_member_name: sharing.family_member.name,
          shared_by: sharing.shared_by.name,
          shared_with: sharing.shared_with.name,
          access_level: sharing.access_level,
          status: sharing.status,
          created_at: sharing.created_at,
          accepted_at: sharing.accepted_at
        }
      end

      def sharing_detail_json(sharing)
        {
          id: sharing.id,
          family_member: {
            id: sharing.family_member.id,
            name: sharing.family_member.name,
            relationship: sharing.family_member.relationship,
            age: sharing.family_member.age
          },
          shared_by_user: {
            id: sharing.shared_by.id,
            name: sharing.shared_by.name,
            email: sharing.shared_by.email
          },
          access_level: sharing.access_level,
          status: sharing.status,
          can_view: sharing.can_view?,
          can_comment: sharing.can_comment?,
          can_edit: sharing.can_edit?,
          message: sharing.message,
          created_at: sharing.created_at,
          accepted_at: sharing.accepted_at
        }
      end
    end
  end
end
