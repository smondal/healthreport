require 'rails_helper'

RSpec.describe 'Host Error Debug', type: :request do
  it 'extracts full error' do
    post '/api/v1/auth/signup', params: {
      user: {
        email: 'test@example.com',
        password: 'password123',
        password_confirmation: 'password123',
        name: 'Test'
      }
    }
    
    # Extract more information from HTML
    if response.body.match(/<h1[^>]*>(.*?)<\/h1>/m)
      $stderr.puts "H1: #{$1}"
    end
    
    if response.body.match(/<h2[^>]*>(.*?)<\/h2>/m)
      $stderr.puts "H2: #{$1}"
    end
    
    if response.body.match(/<pre[^>]*>([^<]*)<\/pre>/m)
      $stderr.puts "PRE: #{$1[0..300]}"
    end
  end
end
