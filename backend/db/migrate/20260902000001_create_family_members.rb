class CreateFamilyMembers < ActiveRecord::Migration[8.0]
  def change
    create_table :family_members, id: :uuid do |t|
      t.references :user, null: false, foreign_key: true, type: :uuid
      t.string :name, null: false
      t.integer :relationship, default: 0
      t.date :date_of_birth
      t.string :gender
      t.text :medical_conditions
      t.text :medications
      t.string :blood_type
      t.boolean :is_primary, default: false

      t.timestamps
    end

    add_index :family_members, [:user_id, :name], unique: true
  end
end
