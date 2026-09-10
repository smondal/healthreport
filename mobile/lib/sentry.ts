import * as Sentry from '@sentry/react-native';

/**
 * Initialize Sentry for crash reporting and error tracking
 * Call this at the very start of your app before rendering
 */
export function initSentry() {
  const dsn = process.env.SENTRY_DSN;
  const environment = process.env.REACT_APP_ENVIRONMENT || 'production';

  // Only initialize if DSN is provided
  if (!dsn) {
    console.warn('Sentry DSN not configured. Error reporting disabled.');
    return;
  }

  Sentry.init({
    dsn,
    environment,
    tracesSampleRate: 1.0, // Capture 100% of transactions (can reduce to 0.1 for high-traffic apps)
    attachStacktrace: true,
    enableCaptureFailedRequests: true,
    maxBreadcrumbs: 100,
    integrations: [
      new Sentry.Native.ReactNativeIntegration({
        enableNativeStacktraces: true,
      }),
    ],
  });
}

/**
 * Set user context for error reporting
 * Call this after user authentication
 */
export function setSentryUser(userId: string, email?: string, name?: string) {
  Sentry.setUser({
    id: userId,
    email,
    username: name,
  });
}

/**
 * Clear user context on logout
 */
export function clearSentryUser() {
  Sentry.setUser(null);
}

/**
 * Capture custom exception
 */
export function captureException(error: Error, context?: Record<string, any>) {
  if (context) {
    Sentry.setContext('custom', context);
  }
  Sentry.captureException(error);
}

/**
 * Capture custom message
 */
export function captureMessage(message: string, level: 'fatal' | 'error' | 'warning' | 'info' = 'info') {
  Sentry.captureMessage(message, level);
}

/**
 * Add a breadcrumb (context about what happened before an error)
 */
export function addBreadcrumb(
  message: string,
  category: string = 'app',
  level: 'fatal' | 'error' | 'warning' | 'info' = 'info',
  data?: Record<string, any>
) {
  Sentry.addBreadcrumb({
    message,
    category,
    level,
    data,
  });
}

/**
 * Set custom context for debugging
 */
export function setContext(contextName: string, contextData: Record<string, any>) {
  Sentry.setContext(contextName, contextData);
}

/**
 * Report API errors
 */
export function captureApiError(endpoint: string, statusCode: number, errorMessage: string) {
  addBreadcrumb(`API Error: ${endpoint}`, 'api', 'error', {
    status_code: statusCode,
  });

  captureException(new Error(`API ${statusCode}: ${errorMessage}`), {
    endpoint,
    status_code: statusCode,
  });
}

/**
 * Report report upload errors
 */
export function captureReportError(reportType: string, reason: string) {
  addBreadcrumb(`Report Upload Failed: ${reportType}`, 'report', 'error', {
    reason,
  });

  captureException(new Error(`Report upload failed: ${reason}`), {
    report_type: reportType,
  });
}

/**
 * Report authentication errors
 */
export function captureAuthError(reason: string) {
  addBreadcrumb(`Auth Error: ${reason}`, 'auth', 'error');

  captureException(new Error(`Authentication error: ${reason}`), {
    error_type: 'auth',
  });
}

export default {
  initSentry,
  setSentryUser,
  clearSentryUser,
  captureException,
  captureMessage,
  addBreadcrumb,
  setContext,
  captureApiError,
  captureReportError,
  captureAuthError,
};
