class CreateDoctors < ActiveRecord::Migration[8.1]
  def change
    create_table :doctors, id: :uuid do |t|
      t.string :name, null: false
      t.uuid :specialty_id, null: false
      t.string :clinic_name
      t.text :address
      t.string :city, null: false
      t.string :state, null: false
      t.string :pin_code
      t.decimal :latitude, precision: 10, scale: 8
      t.decimal :longitude, precision: 11, scale: 8
      t.string :encrypted_phone
      t.integer :years_of_experience, default: 0
      t.decimal :rating, precision: 3, scale: 1, default: 0
      t.boolean :verified, default: false
      t.timestamps
    end

    add_foreign_key :doctors, :specialties
    add_index :doctors, :city
    add_index :doctors, :specialty_id
    add_index :doctors, [:city, :specialty_id]
    add_index :doctors, [:latitude, :longitude]
  end
end
