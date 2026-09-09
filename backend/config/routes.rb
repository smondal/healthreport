Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      # Authentication routes (no auth required)
      post 'auth/signup', to: 'auth#signup'
      post 'auth/login', to: 'auth#login'
      post 'auth/google', to: 'auth#google'
      post 'auth/refresh', to: 'auth#refresh'
      post 'auth/logout', to: 'auth#logout'
      post 'auth/verify-email', to: 'auth#verify_email'
      post 'auth/forgot-password', to: 'auth#forgot_password'
      post 'auth/reset-password', to: 'auth#reset_password'
      post 'auth/change-password', to: 'auth#change_password'

      # Profile routes (auth required)
      get 'profile', to: 'profiles#show'
      patch 'profile', to: 'profiles#update'
      delete 'profile', to: 'profiles#destroy'
      get 'profile/data-export', to: 'profiles#data_export'
      post 'profile/revoke-consent', to: 'profiles#revoke_consent'
      patch 'profile/preferences', to: 'profiles#update_preferences'

      # Family Members routes (auth required)
      get 'family-members', to: 'family_members#index'
      post 'family-members', to: 'family_members#create'
      get 'family-members/group-trends', to: 'family_members#group_trends'
      get 'family-members/:id', to: 'family_members#show'
      patch 'family-members/:id', to: 'family_members#update'
      delete 'family-members/:id', to: 'family_members#destroy'
      get 'family-members/:id/reports', to: 'family_members#reports'
      get 'family-members/:id/trends', to: 'family_members#trends'
      get 'family-members/:family_member_id/diet-plan', to: 'diet_plans#by_family_member'

      # Family Sharing routes (auth required)
      get 'family-sharings/sent', to: 'family_sharings#sent'
      get 'family-sharings/received', to: 'family_sharings#received'
      get 'family-sharings/active', to: 'family_sharings#active'
      post 'family-sharings', to: 'family_sharings#create'
      get 'family-sharings/:id', to: 'family_sharings#show'
      post 'family-sharings/:id/accept', to: 'family_sharings#accept'
      post 'family-sharings/:id/reject', to: 'family_sharings#reject'
      delete 'family-sharings/:id/revoke', to: 'family_sharings#revoke'

      # Reports routes (auth required)
      post 'reports', to: 'reports#create'
      get 'reports', to: 'reports#index'
      get 'reports/trends', to: 'reports#trends'
      get 'prescriptions/by-doctor', to: 'reports#prescriptions_grouped_by_doctor'
      get 'reports/:id', to: 'reports#show'
      get 'reports/:id/status', to: 'reports#status'
      get 'reports/:id/dashboard', to: 'reports#dashboard'
      post 'reports/:id/analyze', to: 'reports#analyze'
      get 'reports/:id/download', to: 'reports#download'
      delete 'reports/:id', to: 'reports#destroy'
      get 'doctors/:doctor_id/prescriptions', to: 'reports#prescriptions_by_doctor'

      # Report Sharing routes (auth required)
      post 'reports/:report_id/share', to: 'report_sharings#create'
      get 'reports/:report_id/shares', to: 'report_sharings#index_by_report'
      get 'user/shared-reports', to: 'report_sharings#index_as_doctor'
      get 'user/my-shares', to: 'report_sharings#my_shares'
      post 'report-sharings/:id/revoke', to: 'report_sharings#revoke'
      post 'report-sharings/:id/grant', to: 'report_sharings#grant'
      delete 'report-sharings/:id', to: 'report_sharings#destroy'
      get 'report-sharings/:id', to: 'report_sharings#show'

      # Quota routes (auth required)
      get 'quota-info', to: 'reports#quota_info'

      # Recommendations routes (auth required)
      get 'recommendations', to: 'recommendations#index'
      get 'reports/:report_id/recommendations', to: 'recommendations#by_report'

      # Diet Plans routes (auth required)
      get 'diet-plans', to: 'diet_plans#index'
      get 'diet-plans/:id', to: 'diet_plans#show'
      post 'diet-plans', to: 'diet_plans#create'
      patch 'diet-plans/:id', to: 'diet_plans#update'
      delete 'diet-plans/:id', to: 'diet_plans#destroy'
      get 'diet-plans/:id/weekly-plan', to: 'diet_plans#weekly_plan'
      get 'diet-plans/:id/nutrition-summary', to: 'diet_plans#nutrition_summary'
      get 'reports/:report_id/diet-plan', to: 'diet_plans#by_report'

      # Nutrition Logs routes (auth required)
      get 'nutrition-logs', to: 'nutrition_logs#index'
      get 'nutrition-logs/:id', to: 'nutrition_logs#show'
      post 'nutrition-logs', to: 'nutrition_logs#create'
      delete 'nutrition-logs/:id', to: 'nutrition_logs#destroy'
      get 'nutrition-logs/weekly', to: 'nutrition_logs#weekly'
      get 'nutrition-logs/progress', to: 'nutrition_logs#progress'

      # Foods database (auth required)
      get 'foods', to: 'foods#index'
      get 'foods/:id', to: 'foods#show'
      get 'foods/search', to: 'foods#search'

      # Language Preference routes (auth required)
      get 'language-preference', to: 'language_preferences#show'
      patch 'language-preference', to: 'language_preferences#update'

      # Trends routes (auth required)
      get 'trends/available-tests', to: 'trends#available_tests'
      get 'trends/insights', to: 'trends#insights'
      get 'trends/:test_name', to: 'trends#show'

      # Doctor Discovery routes (auth required)
      get 'specialties', to: 'specialties#index'
      get 'specialties/for-report/:report_id', to: 'specialties#for_report'
      get 'doctors', to: 'doctors#index'
      get 'doctors/openstreetmap-search', to: 'doctors#openstreetmap_search'
      get 'doctors/google-search', to: 'doctors#google_search'
      get 'doctors/search', to: 'doctors#search'
      get 'doctors/:id', to: 'doctors#show'
      get 'doctors/:id/booking-options', to: 'doctors#booking_options'
      post 'doctors/:id/book', to: 'doctors#book'

      # Quota routes (auth required)
      get 'quota-info', to: 'reports#quota_info'

      # Subscription & Payment routes (auth required)
      get 'plans', to: 'subscriptions#plans'
      get 'subscriptions/current', to: 'subscriptions#current'
      post 'subscriptions', to: 'subscriptions#create'
      patch 'subscriptions/:id/update-plan', to: 'subscriptions#update_plan'
      delete 'subscriptions/:id/cancel', to: 'subscriptions#cancel'

      # Stripe webhook (no auth required)
      post 'subscriptions/webhook', to: 'subscriptions#webhook'

      # Admin routes (auth + admin required)
      namespace :admin do
        post 'doctors', to: 'doctors#create'
        patch 'doctors/:id', to: 'doctors#update'
        delete 'doctors/:id', to: 'doctors#destroy'
        post 'doctors/bulk-import', to: 'doctors#bulk_import'
      end
    end
  end
end
