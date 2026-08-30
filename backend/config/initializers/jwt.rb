JWT.configuration do |config|
  config.secret = Rails.application.secrets.jwt_secret_key
end
