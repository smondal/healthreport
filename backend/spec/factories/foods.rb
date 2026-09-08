FactoryBot.define do
  factory :food do
    name { "MyString" }
    food_group { "MyString" }
    category { "MyString" }
    calories_per_100g { "9.99" }
    protein_g { "9.99" }
    carbs_g { "9.99" }
    fat_g { "9.99" }
    fiber_g { "9.99" }
    glycemic_index { 1 }
    suitable_for { "MyText" }
    tags { "MyText" }
  end
end
