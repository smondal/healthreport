class CreateMedicalSources < ActiveRecord::Migration[8.1]
  def change
    create_table :medical_sources, id: :uuid do |t|
      t.string :name, null: false
      t.string :url
      t.text :description
      t.boolean :trustworthy, default: true
      t.timestamps
    end

    add_index :medical_sources, :name, unique: true
  end
end
