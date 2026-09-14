import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Text,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiClient } from '../../lib/api-client';

interface ReportData {
  id: string;
  original_filename: string;
  processing_status: string;
  uploaded_at: string;
  analysis?: {
    summary: string;
    findings: Array<{
      test: string;
      value: number;
      unit: string;
      status: string;
      explanation: string;
    }>;
    possible_conditions: Array<{
      condition: string;
      confidence: string;
    }>;
  };
}

export default function ReportDetailScreen() {
  const { id } = useLocalSearchParams();
  const [report, setReport] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadReport();
    // Poll for updates every 5 seconds if still processing
    const interval = setInterval(() => {
      if (report?.processing_status === 'processing') {
        loadReport();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [report?.processing_status]);

  const loadReport = async () => {
    if (!id || Array.isArray(id)) return;
    try {
      const response = await apiClient.getReport(id);
      setReport(response);
    } catch (err: any) {
      Alert.alert('Error', 'Failed to load report');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadReport();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal':
        return '#4CAF50';
      case 'low':
      case 'high':
        return '#FF9800';
      case 'critical':
        return '#F44336';
      default:
        return '#999';
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status) {
      case 'normal':
        return '✅';
      case 'low':
        return '⬇️';
      case 'high':
        return '⬆️';
      case 'critical':
        return '⚠️';
      default:
        return '•';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0066cc" />
        <Text style={styles.loadingText}>Loading report...</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Report not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} refreshControl={undefined}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backArrow}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{report.original_filename}</Text>
      </View>

      {/* Status Section */}
      <View style={styles.statusSection}>
        {report.processing_status === 'pending' && (
          <View style={styles.statusBox}>
            <Text style={styles.statusEmoji}>⏳</Text>
            <Text style={styles.statusLabel}>Queued</Text>
            <Text style={styles.statusDescription}>
              Your report is in the queue. Processing will start soon.
            </Text>
          </View>
        )}

        {report.processing_status === 'processing' && (
          <View style={styles.statusBox}>
            <ActivityIndicator size="large" color="#FF9800" />
            <Text style={styles.statusLabel}>Processing</Text>
            <Text style={styles.statusDescription}>
              Analyzing your medical report with AI...
            </Text>
          </View>
        )}

        {report.processing_status === 'failed' && (
          <View style={styles.statusBox}>
            <Text style={styles.statusEmoji}>❌</Text>
            <Text style={styles.statusLabel}>Failed</Text>
            <Text style={styles.statusDescription}>
              Unable to process this report. Please try uploading again.
            </Text>
          </View>
        )}
      </View>

      {/* Analysis Results */}
      {report.analysis && report.processing_status === 'completed' && (
        <>
          {/* Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Summary</Text>
            <Text style={styles.summaryText}>{report.analysis.summary}</Text>
          </View>

          {/* Findings */}
          {report.analysis.findings && report.analysis.findings.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🔍 Lab Findings</Text>
              {report.analysis.findings.map((finding, index) => (
                <View key={index} style={styles.findingCard}>
                  <View style={styles.findingHeader}>
                    <Text style={styles.findingTest}>{finding.test}</Text>
                    <Text style={styles.findingValue}>
                      {finding.value} {finding.unit}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.findingStatus,
                      {
                        borderLeftColor: getStatusColor(finding.status),
                      },
                    ]}
                  >
                    <Text style={styles.findingStatusEmoji}>
                      {getStatusEmoji(finding.status)}
                    </Text>
                    <Text
                      style={[
                        styles.findingStatusText,
                        { color: getStatusColor(finding.status) },
                      ]}
                    >
                      {finding.status.charAt(0).toUpperCase() +
                        finding.status.slice(1)}
                    </Text>
                  </View>
                  <Text style={styles.findingExplanation}>
                    {finding.explanation}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Possible Conditions */}
          {report.analysis.possible_conditions &&
            report.analysis.possible_conditions.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>⚠️ Possible Conditions</Text>
                {report.analysis.possible_conditions.map(
                  (condition, index) => (
                    <View key={index} style={styles.conditionCard}>
                      <Text style={styles.conditionName}>
                        {condition.condition}
                      </Text>
                      <Text style={styles.conditionConfidence}>
                        Confidence: {condition.confidence}
                      </Text>
                      <Text style={styles.disclaimer}>
                        ⚠️ This is educational information only. Always consult
                        with a healthcare professional for diagnosis and
                        treatment.
                      </Text>
                    </View>
                  )
                )}
              </View>
            )}

          {/* Medical Disclaimer */}
          <View style={styles.disclaimerSection}>
            <Text style={styles.disclaimerTitle}>⚠️ Important Disclaimer</Text>
            <Text style={styles.disclaimerText}>
              This AI analysis is educational only and not a medical diagnosis.
              Always consult with a licensed healthcare professional before
              making any health decisions.
            </Text>
            <Text style={styles.disclaimerText}>
              For emergencies, call 911 immediately.
            </Text>
          </View>

          {/* Refresh Button */}
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <ActivityIndicator color="#0066cc" size="small" />
            ) : (
              <Text style={styles.refreshButtonText}>🔄 Refresh</Text>
            )}
          </TouchableOpacity>
        </>
      )}

      {report.processing_status === 'completed' && !report.analysis && (
        <View style={styles.emptyAnalysis}>
          <Text style={styles.emptyAnalysisText}>
            Analysis will appear here once processing is complete
          </Text>
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  errorText: {
    color: '#F44336',
    fontSize: 16,
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backArrow: {
    color: '#0066cc',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  statusSection: {
    padding: 15,
  },
  statusBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statusEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  statusDescription: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  findingCard: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  findingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  findingTest: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  findingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  findingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: '#f5f5f5',
    borderLeftWidth: 3,
    borderRadius: 4,
    marginBottom: 8,
  },
  findingStatusEmoji: {
    fontSize: 14,
    marginRight: 6,
  },
  findingStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  findingExplanation: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
  },
  conditionCard: {
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  conditionName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  conditionConfidence: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  disclaimerSection: {
    backgroundColor: '#fff3cd',
    marginHorizontal: 15,
    marginVertical: 10,
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  disclaimerText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 18,
    marginBottom: 8,
  },
  emptyAnalysis: {
    padding: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyAnalysisText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  refreshButton: {
    backgroundColor: '#0066cc',
    marginHorizontal: 15,
    marginVertical: 10,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
