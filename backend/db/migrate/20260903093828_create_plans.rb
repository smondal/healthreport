class CreatePlans < ActiveRecord::Migration[8.1]
  def change
    create_table :plans, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.string :name, null: false
      t.decimal :price, precision: 10, scale: 2, null: false
      t.integer :monthly_analyses, null: false
      t.string :stripe_price_id, null: false
      t.text :description
      t.integer :tier, default: 0 # 0=free, 1=starter, 2=pro
      t.boolean :active, default: true

      t.timestamps
    end

    add_index :plans, :stripe_price_id, unique: true
  end
end
