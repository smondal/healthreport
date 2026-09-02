'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';

interface Metric {
  name: string;
  value: string | number;
  unit: string;
  status: 'normal' | 'warning' | 'alert';
}

interface HealthMetricsSectionProps {
  reportId: string;
}

interface MetricsResponse {
  metrics: Metric[];
}

const statusConfig = {
  normal: {
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-500',
    textColor: 'text-green-700 dark:text-green-300',
    icon: '✓',
    label: 'Normal',
  },
  warning: {
    bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
    borderColor: 'border-yellow-500',
    textColor: 'text-yellow-700 dark:text-yellow-300',
    icon: '⚠',
    label: 'Monitor',
  },
  alert: {
    bgColor: 'bg-red-50 dark:bg-red-900/20',
    borderColor: 'border-red-500',
    textColor: 'text-red-700 dark:text-red-300',
    icon: '⚠',
    label: 'Consult Doctor',
  },
};

export function HealthMetricsSection({ reportId }: HealthMetricsSectionProps) {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reportId) {
      setLoading(false);
      setMetrics([]);
      return;
    }

    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/v1/reports/${reportId}/metrics`);

        if (!response.ok) {
          throw new Error('Failed to fetch health metrics');
        }

        const data: MetricsResponse = await response.json();
        setMetrics(data.metrics || []);
      } catch (err) {
        setError('Failed to load health metrics');
        console.error('Error fetching health metrics:', err);
        setMetrics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [reportId]);

  if (!reportId) {
    return null;
  }

  return (
    <div className="w-full">
      {loading ? (
        // Skeleton Loader
        <div
          data-testid="metrics-skeleton"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-slate-200 dark:bg-slate-700 rounded-lg h-40 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="text-center text-red-600 dark:text-red-400 py-8">
          {error}
        </div>
      ) : metrics.length > 0 ? (
        // Metrics Grid
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((metric, index) => {
            const config = statusConfig[metric.status];
            return (
              <div
                key={index}
                className={`${config.bgColor} border-l-4 ${config.borderColor} rounded-r-lg p-4`}
              >
                <div className="mb-3">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    {metric.name}
                  </p>
                </div>

                <div className="mb-3">
                  <p className={`text-3xl font-bold ${config.textColor}`}>
                    {metric.value}
                  </p>
                  <p className={`text-sm ${config.textColor}`}>{metric.unit}</p>
                </div>

                <div className={`flex items-center gap-1 text-sm font-medium ${config.textColor}`}>
                  <span>{config.icon}</span>
                  <span>
                    {metric.status === 'normal'
                      ? 'Normal'
                      : metric.status === 'warning'
                        ? 'Monitor'
                        : 'Consult Doctor'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Empty State
        <div className="text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">
            No health metrics available
          </p>
        </div>
      )}
    </div>
  );
}
