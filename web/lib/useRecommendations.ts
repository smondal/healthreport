/**
 * Custom hook for managing recommendations
 */

import { useState, useCallback } from 'react';
import type { Recommendation, UrgencyLevel } from '@/types/recommendations';

interface UseRecommendationsReturn {
  expandedSections: Record<string, boolean>;
  toggleSection: (section: string) => void;
  shareMessage: string;
  handleShare: () => Promise<void>;
  handlePrint: () => void;
  filterByUrgency: (urgency: UrgencyLevel) => (recs: Recommendation[]) => Recommendation[];
  sortByUrgency: (recs: Recommendation[]) => Recommendation[];
}

export function useRecommendations(): UseRecommendationsReturn {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});
  const [shareMessage, setShareMessage] = useState('');

  const toggleSection = useCallback((section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  }, []);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage('Link copied to clipboard!');
      setTimeout(() => setShareMessage(''), 3000);
    } catch (err) {
      setShareMessage('Failed to copy link');
      setTimeout(() => setShareMessage(''), 3000);
    }
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const filterByUrgency = useCallback(
    (urgency: UrgencyLevel) => (recs: Recommendation[]) => {
      return recs.filter((rec) => rec.urgency === urgency);
    },
    []
  );

  const sortByUrgency = useCallback((recs: Recommendation[]) => {
    const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return [...recs].sort(
      (a, b) =>
        urgencyOrder[a.urgency as keyof typeof urgencyOrder] -
        urgencyOrder[b.urgency as keyof typeof urgencyOrder]
    );
  }, []);

  return {
    expandedSections,
    toggleSection,
    shareMessage,
    handleShare,
    handlePrint,
    filterByUrgency,
    sortByUrgency,
  };
}

/**
 * Utility functions for recommendations
 */

export const urgencyColorMap = {
  critical: 'bg-red-100 text-red-800 border-red-300',
  high: 'bg-orange-100 text-orange-800 border-orange-300',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  low: 'bg-green-100 text-green-800 border-green-300',
};

export const urgencyBadgeColorMap = {
  critical: 'bg-red-500 text-white',
  high: 'bg-orange-500 text-white',
  medium: 'bg-yellow-500 text-white',
  low: 'bg-green-500 text-white',
};

export const urgencyLabelMap = {
  critical: '🔴 Urgent',
  high: '🟠 Important',
  medium: '🟡 Moderate',
  low: '🟢 General',
};

export const categoryColorMap = {
  diet: {
    icon: 'Apple',
    label: 'Diet & Nutrition',
    color: 'from-green-500 to-green-600',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
  },
  exercise: {
    icon: 'Dumbbell',
    label: 'Exercise & Activity',
    color: 'from-blue-500 to-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
  },
  lifestyle: {
    icon: 'Heart',
    label: 'Lifestyle Changes',
    color: 'from-purple-500 to-purple-600',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
  },
  medical: {
    icon: 'Stethoscope',
    label: 'Doctor Consultations',
    color: 'from-indigo-500 to-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
  },
  monitoring: {
    icon: 'Activity',
    label: 'Follow-up Tests',
    color: 'from-cyan-500 to-cyan-600',
    bgColor: 'bg-cyan-50',
    borderColor: 'border-cyan-200',
  },
};

/**
 * Get urgency color classes
 */
export function getUrgencyColor(urgency: UrgencyLevel): string {
  return urgencyColorMap[urgency] || urgencyColorMap.low;
}

/**
 * Get urgency badge color classes
 */
export function getUrgencyBadgeColor(urgency: UrgencyLevel): string {
  return urgencyBadgeColorMap[urgency] || urgencyBadgeColorMap.low;
}

/**
 * Get urgency label with emoji
 */
export function getUrgencyLabel(urgency: UrgencyLevel): string {
  return urgencyLabelMap[urgency] || urgencyLabelMap.low;
}

/**
 * Group recommendations by urgency and category
 */
export function groupRecommendations(recs: Recommendation[]) {
  return {
    critical: recs.filter((r) => r.urgency === 'critical'),
    high: recs.filter((r) => r.urgency === 'high'),
    medium: recs.filter((r) => r.urgency === 'medium'),
    low: recs.filter((r) => r.urgency === 'low'),
    diet: recs.filter((r) => r.category === 'diet'),
    exercise: recs.filter((r) => r.category === 'exercise'),
    lifestyle: recs.filter((r) => r.category === 'lifestyle'),
    medical: recs.filter((r) => r.category === 'medical'),
    monitoring: recs.filter((r) => r.category === 'monitoring'),
  };
}

/**
 * Format date string to readable format
 */
export function formatRecommendationDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Calculate recommendation statistics
 */
export function calculateRecommendationStats(recs: Recommendation[]) {
  return {
    total: recs.length,
    critical: recs.filter((r) => r.urgency === 'critical').length,
    high: recs.filter((r) => r.urgency === 'high').length,
    medium: recs.filter((r) => r.urgency === 'medium').length,
    low: recs.filter((r) => r.urgency === 'low').length,
    byCategory: {
      diet: recs.filter((r) => r.category === 'diet').length,
      exercise: recs.filter((r) => r.category === 'exercise').length,
      lifestyle: recs.filter((r) => r.category === 'lifestyle').length,
      medical: recs.filter((r) => r.category === 'medical').length,
      monitoring: recs.filter((r) => r.category === 'monitoring').length,
    },
  };
}
