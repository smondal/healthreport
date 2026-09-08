class CreateSubscriptions < ActiveRecord::Migration[8.1]
  def change
    create_table :subscriptions, id: :uuid, default: -> { "gen_random_uuid()" } do |t|
      t.uuid :user_id, null: false
      t.uuid :plan_id, null: false
      t.string :stripe_subscription_id, null: false
      t.string :status, default: 'active' # active, past_due, canceled, trialing
      t.datetime :current_period_start, null: false
      t.datetime :current_period_end, null: false
      t.datetime :cancel_at
      t.datetime :canceled_at

      t.timestamps
    end

    add_foreign_key :subscriptions, :users
    add_foreign_key :subscriptions, :plans
    add_index :subscriptions, :user_id
    add_index :subscriptions, :stripe_subscription_id, unique: true
    add_index :subscriptions, :status
  end
end
