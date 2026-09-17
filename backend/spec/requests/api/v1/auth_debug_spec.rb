require 'rails_helper'

RSpec.describe 'Api::V1::Auth Debug', type: :request do
  describe 'POST /api/v1/auth/signup' do
    it 'shows response details' do
      post '/api/v1/auth/signup', params: {
        user: {
          email: 'debug@test.com',
          password: 'password123',
          password_confirmation: 'password123',
          name: 'Debug User'
        }
      }

      puts "\n\n" + "="*80
      puts response.body
      puts "="*80 + "\n\n"
    end
  end
end
