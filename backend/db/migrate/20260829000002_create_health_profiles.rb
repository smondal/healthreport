class CreateHealthProfiles < ActiveRecord::Migration[8.1]
  def change
    create_table :health_profiles, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.date :date_of_birth
      t.integer :gender, default: 0
      t.decimal :height_cm, precision: 5, scale: 2
      t.decimal :weight_kg, precision: 5, scale: 2
      t.integer :dietary_preference, default: 0
      t.text :encrypted_allergies
      t.text :encrypted_medications
      t.text :encrypted_existing_conditions
      t.string :preferred_language, default: 'en'
      t.jsonb :preferred_location, default: {}
      t.datetime :deleted_at

      t.timestamps
    end

    add_index :health_profiles, :deleted_at
  end
end
