JWT.configuration do |config|
  config.secret = ENV['JWT_SECRET_KEY'] || 'development-secret-key-change-in-production'
end
