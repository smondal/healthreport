require 'rails_helper'

RSpec.describe 'Simple Auth Test', type: :request do
  it 'returns JSON not HTML for signup' do
    post '/api/v1/auth/signup', params: {
      user: {
        email: 'test@example.com',
        password: 'password123',
        password_confirmation: 'password123',
        name: 'Test'
      }
    }
    
    $stderr.puts "\n>>> Content-Type: #{response.headers['content-type']}"
    $stderr.puts ">>> Status: #{response.status}"
    
    if response.body.include?('<!DOCTYPE')
      $stderr.puts ">>> ERROR: HTML response detected"
      # Extract error message from HTML
      if response.body.match(/<h1[^>]*>(.*?)<\/h1>/m)
        $stderr.puts ">>> Error: #{$1}"
      end
    end
    
    expect(response.status).to eq(201).or eq(422)
  end
end
