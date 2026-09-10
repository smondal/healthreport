import { getAnalytics, logEvent as firebaseLogEvent } from '@react-native-firebase/analytics';

const analytics = getAnalytics();

export interface AnalyticsEvent {
  name: string;
  params?: Record<string, string | number | boolean>;
}

/**
 * Log a custom event to Firebase Analytics
 */
export async function logEvent(eventName: string, params?: Record<string, any>) {
  try {
    await firebaseLogEvent(analytics, eventName, params);
  } catch (error) {
    console.warn(`Analytics event "${eventName}" failed:`, error);
  }
}

/**
 * Report-related events
 */
export const reportEvents = {
  uploaded: async (reportType: 'prescription' | 'lab_test' | 'scan', fileSizeMb?: number) => {
    await logEvent('report_uploaded', {
      report_type: reportType,
      file_size_mb: fileSizeMb || 0,
      timestamp: new Date().getTime(),
    });
  },

  analyzed: async (reportType: string, duration: number) => {
    await logEvent('report_analyzed', {
      report_type: reportType,
      duration_ms: duration,
    });
  },

  shared: async (recipientType: 'doctor' | 'family' | 'other') => {
    await logEvent('report_shared', {
      recipient_type: recipientType,
    });
  },

  downloaded: async (reportType: string) => {
    await logEvent('report_downloaded', {
      report_type: reportType,
    });
  },
};

/**
 * Doctor discovery events
 */
export const doctorEvents = {
  searched: async (specialty?: string, distance?: number) => {
    await logEvent('doctor_search', {
      specialty: specialty || 'any',
      distance_km: distance || 0,
    });
  },

  viewed: async (doctorId: string) => {
    await logEvent('doctor_viewed', {
      doctor_id: doctorId,
    });
  },

  contacted: async (method: 'phone' | 'email' | 'appointment') => {
    await logEvent('doctor_contacted', {
      contact_method: method,
    });
  },
};

/**
 * User engagement events
 */
export const userEvents = {
  screenViewed: async (screenName: string) => {
    await logEvent('screen_viewed', {
      screen_name: screenName,
    });
  },

  featureUsed: async (featureName: string) => {
    await logEvent('feature_used', {
      feature_name: featureName,
    });
  },

  settingsChanged: async (setting: string, value: any) => {
    await logEvent('settings_changed', {
      setting_name: setting,
      setting_value: String(value),
    });
  },
};

/**
 * Error events for tracking issues
 */
export const errorEvents = {
  reportUploadFailed: async (reason: string, errorCode?: string) => {
    await logEvent('report_upload_failed', {
      reason,
      error_code: errorCode || 'unknown',
    });
  },

  apiError: async (endpoint: string, statusCode?: number) => {
    await logEvent('api_error', {
      endpoint,
      status_code: statusCode || 0,
    });
  },

  appError: async (errorName: string, errorMessage: string) => {
    await logEvent('app_error', {
      error_name: errorName,
      error_message: errorMessage.substring(0, 100), // Truncate to prevent PII
    });
  },
};

export default {
  logEvent,
  reportEvents,
  doctorEvents,
  userEvents,
  errorEvents,
};
