/**
 * Tests for Health Recommendations functionality
 *
 * This file contains unit tests for recommendations utilities and hooks
 * Run with: npm test
 */

import {
  getUrgencyColor,
  getUrgencyBadgeColor,
  getUrgencyLabel,
  groupRecommendations,
  formatRecommendationDate,
  calculateRecommendationStats,
} from '@/lib/useRecommendations';
import type { Recommendation } from '@/types/recommendations';

describe('Recommendation Utilities', () => {
  describe('getUrgencyColor', () => {
    it('should return red color classes for critical urgency', () => {
      const result = getUrgencyColor('critical');
      expect(result).toContain('red');
    });

    it('should return orange color classes for high urgency', () => {
      const result = getUrgencyColor('high');
      expect(result).toContain('orange');
    });

    it('should return yellow color classes for medium urgency', () => {
      const result = getUrgencyColor('medium');
      expect(result).toContain('yellow');
    });

    it('should return green color classes for low urgency', () => {
      const result = getUrgencyColor('low');
      expect(result).toContain('green');
    });
  });

  describe('getUrgencyBadgeColor', () => {
    it('should return red badge for critical urgency', () => {
      const result = getUrgencyBadgeColor('critical');
      expect(result).toContain('red-500');
    });

    it('should return orange badge for high urgency', () => {
      const result = getUrgencyBadgeColor('high');
      expect(result).toContain('orange-500');
    });
  });

  describe('getUrgencyLabel', () => {
    it('should return "🔴 Urgent" for critical urgency', () => {
      const result = getUrgencyLabel('critical');
      expect(result).toBe('🔴 Urgent');
    });

    it('should return "🟠 Important" for high urgency', () => {
      const result = getUrgencyLabel('high');
      expect(result).toBe('🟠 Important');
    });

    it('should return "🟡 Moderate" for medium urgency', () => {
      const result = getUrgencyLabel('medium');
      expect(result).toBe('🟡 Moderate');
    });

    it('should return "🟢 General" for low urgency', () => {
      const result = getUrgencyLabel('low');
      expect(result).toBe('🟢 General');
    });
  });

  describe('formatRecommendationDate', () => {
    it('should format date string to readable format', () => {
      const dateString = '2026-01-15T10:30:00Z';
      const result = formatRecommendationDate(dateString);
      expect(result).toMatch(/Jan/);
      expect(result).toMatch(/15/);
      expect(result).toMatch(/2026/);
    });

    it('should handle different date formats', () => {
      const dateString = '2025-12-25';
      const result = formatRecommendationDate(dateString);
      expect(result).toMatch(/Dec/);
      expect(result).toMatch(/25/);
    });
  });

  describe('groupRecommendations', () => {
    const mockRecommendations: Recommendation[] = [
      {
        id: '1',
        type: 'medical_followup',
        category: 'medical',
        text: 'See a cardiologist',
        urgency: 'critical',
        created_at: '2026-01-15T10:00:00Z',
      },
      {
        id: '2',
        type: 'dietary',
        category: 'diet',
        text: 'Reduce salt intake',
        urgency: 'high',
        created_at: '2026-01-15T10:00:00Z',
      },
      {
        id: '3',
        type: 'lifestyle',
        category: 'exercise',
        text: 'Do 30 minutes of cardio',
        urgency: 'medium',
        created_at: '2026-01-15T10:00:00Z',
      },
      {
        id: '4',
        type: 'general',
        category: 'monitoring',
        text: 'Get blood pressure checked',
        urgency: 'low',
        created_at: '2026-01-15T10:00:00Z',
      },
    ];

    it('should group recommendations by urgency', () => {
      const result = groupRecommendations(mockRecommendations);
      expect(result.critical).toHaveLength(1);
      expect(result.high).toHaveLength(1);
      expect(result.medium).toHaveLength(1);
      expect(result.low).toHaveLength(1);
    });

    it('should group recommendations by category', () => {
      const result = groupRecommendations(mockRecommendations);
      expect(result.medical).toHaveLength(1);
      expect(result.diet).toHaveLength(1);
      expect(result.exercise).toHaveLength(1);
      expect(result.monitoring).toHaveLength(1);
    });

    it('should return empty arrays for missing groups', () => {
      const result = groupRecommendations(mockRecommendations);
      expect(result.lifestyle).toHaveLength(0);
    });
  });

  describe('calculateRecommendationStats', () => {
    const mockRecommendations: Recommendation[] = [
      {
        id: '1',
        type: 'medical_followup',
        category: 'medical',
        text: 'See a cardiologist',
        urgency: 'critical',
        created_at: '2026-01-15T10:00:00Z',
      },
      {
        id: '2',
        type: 'dietary',
        category: 'diet',
        text: 'Reduce salt intake',
        urgency: 'high',
        created_at: '2026-01-15T10:00:00Z',
      },
      {
        id: '3',
        type: 'lifestyle',
        category: 'exercise',
        text: 'Do 30 minutes of cardio',
        urgency: 'medium',
        created_at: '2026-01-15T10:00:00Z',
      },
    ];

    it('should calculate total count correctly', () => {
      const result = calculateRecommendationStats(mockRecommendations);
      expect(result.total).toBe(3);
    });

    it('should calculate urgency counts correctly', () => {
      const result = calculateRecommendationStats(mockRecommendations);
      expect(result.critical).toBe(1);
      expect(result.high).toBe(1);
      expect(result.medium).toBe(1);
      expect(result.low).toBe(0);
    });

    it('should calculate category counts correctly', () => {
      const result = calculateRecommendationStats(mockRecommendations);
      expect(result.byCategory.medical).toBe(1);
      expect(result.byCategory.diet).toBe(1);
      expect(result.byCategory.exercise).toBe(1);
      expect(result.byCategory.lifestyle).toBe(0);
      expect(result.byCategory.monitoring).toBe(0);
    });

    it('should handle empty recommendations array', () => {
      const result = calculateRecommendationStats([]);
      expect(result.total).toBe(0);
      expect(result.critical).toBe(0);
      expect(result.byCategory.diet).toBe(0);
    });
  });
});

/**
 * Integration Test Example
 *
 * These tests would require React Testing Library setup
 *
 * describe('RecommendationsPage', () => {
 *   it('should render recommendations page with auth check', () => {
 *     // Render page with mock auth
 *     // Assert page content is displayed
 *   });
 *
 *   it('should toggle recommendation sections', async () => {
 *     // Render page
 *     // Click section header
 *     // Assert section expands/collapses
 *   });
 *
 *   it('should handle share button click', async () => {
 *     // Render page
 *     // Click share button
 *     // Mock clipboard API
 *     // Assert success message appears
 *   });
 *
 *   it('should trigger print dialog', () => {
 *     // Render page
 *     // Click print button
 *     // Mock window.print
 *     // Assert print was called
 *   });
 * });
 */
