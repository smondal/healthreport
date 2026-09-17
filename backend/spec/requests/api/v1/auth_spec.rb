require 'rails_helper'

RSpec.describe 'Api::V1::Auth', type: :request do
  let(:valid_user_params) do
    {
      user: {
        email: 'test@rxanalyze.test',
        password: 'password123',
        password_confirmation: 'password123',
        name: 'Test User'
      }
    }
  end

  describe 'POST /api/v1/auth/signup' do
    context 'with valid parameters' do
      it 'creates a user and returns JWT tokens' do
        post '/api/v1/auth/signup', params: valid_user_params

        expect(response).to have_http_status(:created)
        expect(JSON.parse(response.body)).to have_key('token')
        expect(JSON.parse(response.body)).to have_key('refresh_token')
        expect(JSON.parse(response.body)['user']).to have_key('email')
      end
    end

    context 'with invalid parameters' do
      it 'returns unprocessable entity' do
        post '/api/v1/auth/signup', params: { user: { email: 'test@test.com' } }

        expect(response).to have_http_status(:unprocessable_entity)
      end
    end
  end

  describe 'POST /api/v1/auth/login' do
    let!(:user) { create(:user, email: 'test@rxanalyze.test', password: 'password123') }

    context 'with valid credentials' do
      it 'returns JWT tokens' do
        post '/api/v1/auth/login', params: {
          auth: {
            email: 'test@rxanalyze.test',
            password: 'password123'
          }
        }

        expect(response).to have_http_status(:ok)
        expect(JSON.parse(response.body)).to have_key('token')
        expect(JSON.parse(response.body)).to have_key('refresh_token')
      end
    end

    context 'with invalid credentials' do
      it 'returns unauthorized' do
        post '/api/v1/auth/login', params: {
          auth: {
            email: 'test@rxanalyze.test',
            password: 'wrongpassword'
          }
        }

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end
end
