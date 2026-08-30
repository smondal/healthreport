class HealthProfileSerializer < ActiveModel::Serializer
  attributes :id, :date_of_birth, :gender, :height_cm, :weight_kg, :dietary_preference,
             :allergies, :medications, :existing_conditions, :preferred_language,
             :preferred_location, :age, :bmi
end
