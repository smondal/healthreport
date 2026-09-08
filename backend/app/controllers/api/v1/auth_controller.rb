module Api
  module V1
    class AuthController < ApplicationController
      skip_before_action :authenticate_request!, only: %i[signup login google refresh forgot_password reset_password verify_email]
      before_action :authenticate_request!, only: %i[change_password]

      def signup
        user = User.new(signup_params)

        if user.save
          render json: {
            user: UserSerializer.new(user),
            token: user.generate_jwt_token,
            refresh_token: user.generate_refresh_token
          }, status: :created
        else
          render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def login
        user = User.find_by(email: login_params[:email])

        if user&.authenticate(login_params[:password])
          user.update(last_sign_in_at: Time.current)
          render json: {
            user: UserSerializer.new(user),
            token: user.generate_jwt_token,
            refresh_token: user.generate_refresh_token
          }, status: :ok
        else
          render json: { error: 'Invalid email or password' }, status: :unauthorized
        end
      end

      def refresh
        token = refresh_params[:refresh_token]
        decoded = decode_token(token)

        if decoded && decoded['type'] == 'refresh'
          user = User.find(decoded['user_id'])
          render json: {
            token: user.generate_jwt_token,
            refresh_token: user.generate_refresh_token
          }, status: :ok
        else
          render json: { error: 'Invalid refresh token' }, status: :unauthorized
        end
      rescue JWT::DecodeError
        render json: { error: 'Invalid token' }, status: :unauthorized
      end

      def logout
        render json: { message: 'Logged out successfully' }, status: :ok
      end

      def change_password
        user = current_user

        # Validate new password confirmation
        if password_change_params[:new_password] != password_change_params[:new_password_confirmation]
          return render json: { error: 'New passwords do not match' }, status: :unprocessable_entity
        end

        # Validate password length
        if password_change_params[:new_password].length < 8
          return render json: { error: 'Password must be at least 8 characters' }, status: :unprocessable_entity
        end

        # Verify old password
        if user.authenticate(password_change_params[:old_password])
          if user.update(password: password_change_params[:new_password])
            render json: { message: 'Password changed successfully' }, status: :ok
          else
            render json: { error: user.errors.full_messages.join(', ') }, status: :unprocessable_entity
          end
        else
          render json: { error: 'Current password is incorrect' }, status: :unauthorized
        end
      end

      def verify_email
        token = email_params[:token]
        decoded = decode_token(token)

        if decoded
          user = User.find(decoded['user_id'])
          render json: { message: 'Email verified' }, status: :ok
        else
          render json: { error: 'Invalid verification token' }, status: :unauthorized
        end
      rescue JWT::DecodeError
        render json: { error: 'Invalid token' }, status: :unauthorized
      end

      def forgot_password
        user = User.find_by(email: forgot_password_params[:email])

        if user
          render json: { message: 'Password reset link sent to email' }, status: :ok
        else
          render json: { message: 'If email exists, reset link was sent' }, status: :ok
        end
      end

      def reset_password
        token = reset_password_params[:token]
        decoded = decode_token(token)

        if decoded
          user = User.find(decoded['user_id'])
          if user.update(password: reset_password_params[:new_password])
            render json: { message: 'Password reset successfully' }, status: :ok
          else
            render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
          end
        else
          render json: { error: 'Invalid reset token' }, status: :unauthorized
        end
      rescue JWT::DecodeError
        render json: { error: 'Invalid token' }, status: :unauthorized
      end

      def google
        render json: { error: 'Google OAuth not yet implemented' }, status: :not_implemented
      end

      private

      def signup_params
        params.require(:user).permit(:email, :password, :password_confirmation, :name, :date_of_birth, :gender)
      end

      def login_params
        params.require(:auth).permit(:email, :password)
      end

      def refresh_params
        params.require(:auth).permit(:refresh_token)
      end

      def email_params
        params.require(:verification).permit(:token)
      end

      def forgot_password_params
        params.require(:auth).permit(:email)
      end

      def reset_password_params
        params.require(:auth).permit(:token, :new_password, :new_password_confirmation)
      end

      def password_change_params
        params.require(:auth).permit(:old_password, :new_password, :new_password_confirmation)
      end

      def decode_token(token)
        secret = ENV['JWT_SECRET_KEY'] || Rails.application.credentials.dig(:jwt_secret_key) || 'development-secret-key-change-in-production'
        JWT.decode(token, secret, true, { algorithm: 'HS256' }).first
      end
    end
  end
end
