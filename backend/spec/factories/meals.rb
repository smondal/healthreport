FactoryBot.define do
  factory :meal do
    name { "MyString" }
    description { "MyText" }
    cuisine { "MyString" }
    calories { "9.99" }
    protein_g { "9.99" }
    carbs_g { "9.99" }
    fat_g { "9.99" }
    fiber_g { "9.99" }
    ingredients { "MyText" }
    preparation_time_minutes { 1 }
    difficulty_level { "MyString" }
    tags { "MyText" }
  end
end
