'use client';

import React from 'react';
import { AlertCircle, TrendingDown, TrendingUp, CheckCircle2, Zap } from 'lucide-react';
import { HealthInsights } from '@/lib/trendApi';

interface HealthInsightsProps {
  insights: HealthInsights | null;
  loading: boolean;
}

export default function HealthInsightsComponent({ insights, loading }: HealthInsightsProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!insights) {
    return null;
  }

  const statusColors = {
    stable: 'bg-blue-50 border-blue-200',
    improving: 'bg-green-50 border-green-200',
    concerning: 'bg-red-50 border-red-200',
    needs_attention: 'bg-yellow-50 border-yellow-200',
  };

  const statusIcons = {
    stable: <CheckCircle2 className="h-6 w-6 text-blue-600" />,
    improving: <TrendingUp className="h-6 w-6 text-green-600" />,
    concerning: <AlertCircle className="h-6 w-6 text-red-600" />,
    needs_attention: <Zap className="h-6 w-6 text-yellow-600" />,
  };

  const statusLabels = {
    stable: 'Health Status: Stable',
    improving: 'Health Status: Improving',
    concerning: 'Health Status: Concerning',
    needs_attention: 'Health Status: Needs Attention',
  };

  return (
    <div className="space-y-6">
      {/* Overall Health Status */}
      <div
        className={`border-l-4 rounded-lg p-6 ${
          statusColors[insights.overall_health_status]
        }`}
      >
        <div className="flex items-center gap-3 mb-2">
          {statusIcons[insights.overall_health_status]}
          <h3 className="text-lg font-semibold text-gray-900">
            {statusLabels[insights.overall_health_status]}
          </h3>
        </div>
        <p className="text-gray-600">
          Based on your recent health data and trends
        </p>
      </div>

      {/* Concerning Trends */}
      {insights.concerning_trends.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <h3 className="text-lg font-semibold text-red-900">
              Concerning Trends
            </h3>
          </div>
          <div className="space-y-3">
            {insights.concerning_trends.map((trend, idx) => (
              <div
                key={idx}
                className="bg-white rounded p-4 border border-red-100"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-900">
                    {trend.test_name}
                  </h4>
                  <span className="text-sm font-medium text-red-600">
                    {trend.status === 'high' ? '⬆️ High' : '⬇️ Low'}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Latest: {trend.latest_value} {trend.unit}
                </p>
                <p className="text-sm text-gray-600">
                  Trend: {trend.percent_change > 0 ? '↑' : '↓'} {Math.abs(trend.percent_change)}% (
                  {trend.trend_direction})
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Improvements */}
      {insights.improvements.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold text-green-900">
              Improvements
            </h3>
          </div>
          <div className="space-y-3">
            {insights.improvements.map((trend, idx) => (
              <div
                key={idx}
                className="bg-white rounded p-4 border border-green-100"
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-900">
                    {trend.test_name}
                  </h4>
                  <span className="text-sm font-medium text-green-600">
                    ✨ Improving
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Latest: {trend.latest_value} {trend.unit}
                </p>
                <p className="text-sm text-gray-600">
                  Change: ↓ {Math.abs(trend.percent_change)}% (positive trend)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {insights.recommendations.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💡 Personalized Recommendations
          </h3>
          <div className="space-y-3">
            {insights.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === 'high'
                    ? 'border-red-400 bg-red-50'
                    : rec.priority === 'medium'
                    ? 'border-yellow-400 bg-yellow-50'
                    : 'border-blue-400 bg-blue-50'
                }`}
              >
                <p className="font-medium text-gray-900">{rec.message}</p>
                {rec.action && (
                  <p className="text-sm text-gray-600 mt-2">
                    → {rec.action}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Data Message */}
      {insights.trending_metrics.length === 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-gray-600">
            Upload health reports to see insights about your health trends.
          </p>
        </div>
      )}
    </div>
  );
}
