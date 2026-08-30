class ReportTrend < ApplicationRecord
  belongs_to :user

  enum :trend_direction, { stable: 'stable', improving: 'improving', worsening: 'worsening' }

  validates :user_id, presence: true
  validates :test_name, presence: true

  class << self
    def update_user_trends(user_id, findings)
      findings.each do |finding|
        test_name = finding['test_name'] || finding[:test_name]
        test_value = finding['test_value'] || finding[:test_value]

        # Skip if we don't have the essential data
        next unless test_name && test_value

        # Convert test_value to float for trend calculation
        value = test_value.to_f

        # Find or create the trend record
        trend = find_or_create_by(user_id: user_id, test_name: test_name)

        # Append the new value and today's date to the arrays
        trend.values ||= []
        trend.dates ||= []

        trend.values << value
        trend.dates << Date.today

        # Calculate trend direction
        if trend.values.length > 1
          oldest_value = trend.values.first
          recent_value = trend.values.last

          trend.trend_direction = if recent_value < oldest_value
                                   :improving
                                 elsif recent_value > oldest_value
                                   :worsening
                                 else
                                   :stable
                                 end
        else
          trend.trend_direction = :stable
        end

        # Update last_updated_at
        trend.last_updated_at = Time.current

        # Save the record
        trend.save
      end
    end
  end
end
