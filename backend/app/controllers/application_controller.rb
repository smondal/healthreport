class ApplicationController < ActionController::API
  include Pundit::Authorization

  before_action :authenticate_request!
  rescue_from Pundit::NotAuthorizedError, with: :user_not_authorized
  rescue_from ActiveRecord::RecordNotFound, with: :record_not_found

  attr_reader :current_user

  protected

  def authenticate_request!
    token = extract_token_from_headers

    # Allow share token for downloads without requiring auth token
    if token.nil?
      # Check if this is a download request with share token
      if action_name == 'download' && params[:share_token].present?
        return  # Skip auth, let check_share_token_for_download handle it
      end
      return render json: { error: 'Missing authorization token' }, status: :unauthorized
    end

    decoded = decode_token(token)
    @current_user = User.find(decoded['user_id'])
  rescue JWT::DecodeError => e
    render json: { error: 'Invalid token', details: e.message }, status: :unauthorized
  rescue ActiveRecord::RecordNotFound => e
    render json: { error: 'User not found' }, status: :unauthorized
  end

  def extract_token_from_headers
    auth_header = request.headers['Authorization']
    return nil unless auth_header.present?

    auth_header.split(' ').last if auth_header.start_with?('Bearer ')
  end

  def decode_token(token)
    secret = ENV['JWT_SECRET_KEY'] || Rails.application.credentials.dig(:jwt_secret_key) || 'development-secret-key-change-in-production'
    JWT.decode(token, secret, true, { algorithm: 'HS256' }).first
  end

  def user_not_authorized
    render json: { error: 'Not authorized' }, status: :forbidden
  end

  def record_not_found
    render json: { error: 'Record not found' }, status: :not_found
  end
end
