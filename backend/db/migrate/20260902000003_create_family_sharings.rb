class CreateFamilySharings < ActiveRecord::Migration[8.0]
  def change
    create_table :family_sharings, id: :uuid do |t|
      t.references :shared_by_user, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.references :shared_with_user, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.references :family_member, null: false, foreign_key: true, type: :uuid
      t.integer :access_level, default: 0
      t.integer :status, default: 0
      t.date :accepted_at
      t.text :message

      t.timestamps
    end

    add_index :family_sharings, [:shared_by_user_id, :shared_with_user_id, :family_member_id], unique: true, name: 'idx_family_sharing_unique'
  end
end
