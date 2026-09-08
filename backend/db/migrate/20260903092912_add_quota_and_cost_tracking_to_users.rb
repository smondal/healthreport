class AddQuotaAndCostTrackingToUsers < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :subscription_tier, :integer, default: 0 # 0=free, 1=starter, 2=pro
    add_column :users, :analyses_used_this_month, :integer, default: 0
    add_column :users, :total_api_cost, :decimal, precision: 10, scale: 2, default: 0.0
    add_column :users, :monthly_api_cost, :decimal, precision: 10, scale: 2, default: 0.0
    add_column :users, :last_quota_reset, :datetime, default: -> { "CURRENT_TIMESTAMP" }
    add_column :users, :quota_exceeded_at, :datetime
  end
end
