FactoryBot.define do
  factory :nutrition_log do
    user { nil }
    meal { nil }
    date { "2026-09-08" }
    time { "2026-09-08 17:35:05" }
    calories_consumed { "9.99" }
    protein_consumed { "9.99" }
    carbs_consumed { "9.99" }
    fat_consumed { "9.99" }
  end
end
