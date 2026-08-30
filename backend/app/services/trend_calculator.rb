class TrendCalculator
  # Calculates health trends across multiple reports
  #
  # @param user [User] The user whose trends to calculate
  # @param findings [Array<Hash>] Array of findings with test_name and value keys
  # @return [Hash] Hash with test_name => {values: last 5, dates: last 5, direction, change_percent}
  def self.calculate(user, findings)
    trends = {}

    findings.each do |finding|
      test_name = finding['test_name'] || finding[:test_name]
      value = (finding['value'] || finding[:value])

      # Skip if we don't have essential data
      next unless test_name && value.present?

      # Convert value to float
      value = value.to_f

      # Find or create the trend record
      trend = ReportTrend.find_or_create_by(user_id: user.id, test_name: test_name)

      # Append value and date to arrays
      trend.values ||= []
      trend.dates ||= []

      trend.values << value
      trend.dates << Date.today

      # Calculate trend direction
      # If >= 3 values, compare first vs last (oldest vs most recent)
      if trend.values.length >= 3
        oldest_value = trend.values.first
        recent_value = trend.values.last

        trend.trend_direction = if recent_value > oldest_value
                                 'worsening'
                               elsif recent_value < oldest_value
                                 'improving'
                               else
                                 'stable'
                               end
      else
        trend.trend_direction = 'stable'
      end

      # Calculate change_percent: ((last - second_to_last) / second_to_last * 100).round(1)
      change_percent = nil
      if trend.values.length >= 2
        last_value = trend.values.last
        second_to_last_value = trend.values[-2]

        if second_to_last_value != 0
          change_percent = ((last_value - second_to_last_value) / second_to_last_value * 100).round(1)
        end
      end

      # Update last_updated_at
      trend.last_updated_at = Time.current

      # Save the record
      trend.save

      # Build response hash with last 5 values and dates
      last_five_values = trend.values.last(5)
      last_five_dates = trend.dates.last(5)

      trends[test_name] = {
        values: last_five_values,
        dates: last_five_dates,
        direction: trend.trend_direction,
        change_percent: change_percent
      }
    end

    trends
  end
end
