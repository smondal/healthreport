'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, TrendingUp } from 'lucide-react';

interface QuotaInfo {
  subscription_tier: string;
  quota_limit: number;
  analyses_used_this_month: number;
  quota_usage_percent: number;
  monthly_api_cost: number;
  total_api_cost: number;
  cost_threshold_exceeded: boolean;
}

export default function QuotaIndicator() {
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuotaInfo();
    const interval = setInterval(fetchQuotaInfo, 60000); // Refresh every minute
    return () => clearInterval(interval);
  }, []);

  const fetchQuotaInfo = async () => {
    try {
      const authStore = localStorage.getItem('auth-store');
      if (!authStore) return;

      const { token } = JSON.parse(authStore);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/v1/quota-info`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Ensure numeric values
        setQuota({
          ...data,
          monthly_api_cost: Number(data.monthly_api_cost) || 0,
          total_api_cost: Number(data.total_api_cost) || 0,
        });
      }
    } catch (err) {
      console.error('Failed to fetch quota info:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !quota) return null;

  const isNearLimit = quota.quota_usage_percent > 80;
  const isExceeded = quota.quota_usage_percent >= 100;
  const costWarning = quota.cost_threshold_exceeded;

  return (
    <div className="space-y-4">
      {/* Quota Usage */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Analysis Quota ({quota.subscription_tier.toUpperCase()})
            </span>
          </div>
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            {quota.analyses_used_this_month}/{quota.quota_limit}
          </span>
        </div>

        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all ${
              isExceeded
                ? 'bg-red-600'
                : isNearLimit
                  ? 'bg-yellow-600'
                  : 'bg-green-600'
            }`}
            style={{ width: `${Math.min(quota.quota_usage_percent, 100)}%` }}
          />
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
          {quota.quota_usage_percent.toFixed(1)}% used this month
        </p>
      </div>

      {/* Cost Information */}
      <div className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            API Cost
          </span>
          <span className="text-sm font-semibold text-slate-900 dark:text-white">
            ${quota.monthly_api_cost.toFixed(2)} / month
          </span>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-400">
          <p>Total spent: ${quota.total_api_cost.toFixed(2)}</p>
        </div>
      </div>

      {/* Warnings */}
      {isExceeded && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800 rounded-lg p-3 flex gap-3">
          <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-800 dark:text-red-300">
              Quota Exceeded
            </p>
            <p className="text-xs text-red-700 dark:text-red-400 mt-1">
              You've reached your monthly analysis limit. Upgrade to {quota.subscription_tier === 'free' ? 'Starter or Pro' : 'Pro'} plan to continue analyzing reports.
            </p>
          </div>
        </div>
      )}

      {isNearLimit && !isExceeded && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-300 dark:border-yellow-800 rounded-lg p-3 flex gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
              Approaching Quota Limit
            </p>
            <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
              You have {quota.quota_limit - quota.analyses_used_this_month} analyses remaining.
            </p>
          </div>
        </div>
      )}

      {costWarning && (
        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-800 rounded-lg p-3 flex gap-3">
          <AlertCircle className="h-5 w-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-orange-800 dark:text-orange-300">
              Cost Threshold Exceeded
            </p>
            <p className="text-xs text-orange-700 dark:text-orange-400 mt-1">
              Your monthly API costs have exceeded $50. Consider upgrading your plan.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
