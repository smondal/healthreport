/**
 * Health Recommendations Types
 * Defines TypeScript interfaces for recommendation data structures
 */

/**
 * Individual recommendation object
 */
export interface Recommendation {
  id: string;
  type: RecommendationType;
  category: RecommendationCategory;
  text: string;
  urgency: UrgencyLevel;
  created_at: string;
}

/**
 * Recommendation type enumeration
 */
export type RecommendationType = 'lifestyle' | 'dietary' | 'medical_followup' | 'general';

/**
 * Recommendation category enumeration
 */
export type RecommendationCategory = 'diet' | 'exercise' | 'lifestyle' | 'medical' | 'monitoring';

/**
 * Urgency level enumeration
 */
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Report header information
 */
export interface ReportHeader {
  id: string;
  filename: string;
  uploaded_at: string;
  processing_completed_at: string;
  file_size?: number;
}

/**
 * Page data combining report and recommendations
 */
export interface RecommendationsPageData {
  report: ReportHeader;
  recommendations: Recommendation[];
}

/**
 * Grouped recommendations by category
 */
export interface GroupedRecommendations {
  critical: Recommendation[];
  urgent: Recommendation[];
  diet: Recommendation[];
  exercise: Recommendation[];
  lifestyle: Recommendation[];
  medical: Recommendation[];
  monitoring: Recommendation[];
}

/**
 * Category information with visual properties
 */
export interface CategoryInfo {
  icon: React.ReactNode;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

/**
 * Recommendation section configuration
 */
export interface RecommendationSection {
  key: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  count: number;
  recommendations: Recommendation[];
}

/**
 * API Response types
 */
export interface RecommendationsAPIResponse {
  recommendations: Recommendation[];
  total_count?: number;
  filtered_count?: number;
}

export interface ReportAPIResponse {
  report: ReportHeader;
  findings?: any[];
  trends?: any[];
  analysis?: any;
}

/**
 * Color and style utilities
 */
export interface UrgencyColorMap {
  critical: string;
  high: string;
  medium: string;
  low: string;
}

/**
 * Action configuration for recommendations
 */
export interface RecommendationAction {
  type: 'link' | 'button' | 'schedule';
  label: string;
  href?: string;
  icon?: React.ReactNode;
  color?: string;
}
