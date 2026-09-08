class EnablePgvectorExtension < ActiveRecord::Migration[8.1]
  def up
    # Create medical_knowledge table with text embeddings
    # (On Supabase, update embeddings column type to vector manually after migration)
    create_table :medical_knowledge, id: :uuid do |t|
      t.string :title, null: false
      t.text :content, null: false
      t.string :category, null: false
      t.string :source, null: false
      t.string :verified_by
      t.string :tags, array: true, default: []
      t.integer :version, default: 1
      t.text :embeddings  # Stored as JSON array locally; vector type on Supabase

      t.timestamps
    end

    # Create medical_sources table
    create_table :medical_sources, id: :uuid do |t|
      t.string :name, null: false, index: { unique: true }
      t.string :url
      t.text :description
      t.boolean :trustworthy, default: false

      t.timestamps
    end

    puts "✅  Medical knowledge tables created."
    puts "💡  Note: On Supabase, run this SQL to enable vector search:"
    puts "    ALTER TABLE medical_knowledge ALTER COLUMN embeddings TYPE vector(1536);"
    puts "    CREATE INDEX idx_medical_knowledge_embeddings ON medical_knowledge USING ivfflat (embeddings vector_cosine_ops);"
  end

  def down
    drop_table :medical_sources
    drop_table :medical_knowledge
  end
end
