class CreateAuditLogs < ActiveRecord::Migration[8.1]
  def change
    create_table :audit_logs, id: :uuid do |t|
      t.references :user, type: :uuid, foreign_key: true, null: true
      t.integer :action, null: false
      t.string :ip_address
      t.jsonb :metadata, default: {}

      t.timestamps
    end

    add_index :audit_logs, :created_at
    add_index :audit_logs, :action
  end
end
