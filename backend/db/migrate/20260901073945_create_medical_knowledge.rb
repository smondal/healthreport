class CreateMedicalKnowledge < ActiveRecord::Migration[8.1]
  def change
    create_table :medical_knowledge, id: :uuid do |t|
      t.string :title, null: false
      t.text :content, null: false
      t.string :category, null: false
      t.uuid :source_id
      t.string :tags, array: true, default: []
      t.string :verified_by, default: 'peer-reviewed'
      t.integer :version, default: 1
      t.timestamps
    end

    add_foreign_key :medical_knowledge, :medical_sources, column: :source_id, primary_key: :id
    add_index :medical_knowledge, :category
    add_index :medical_knowledge, :tags, using: 'gin'
    add_index :medical_knowledge, :title
  end
end
