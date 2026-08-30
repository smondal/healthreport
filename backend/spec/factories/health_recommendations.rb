FactoryBot.define do
  factory :health_recommendation do
    user { nil }
    recommendation_type { "MyString" }
    category { "MyString" }
    text { "MyText" }
    urgency { 1 }
  end
end
