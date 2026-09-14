import {
  StyleSheet,
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Link, useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>MedLens</Text>
          <Text style={styles.subtitle}>AI-Powered Medical Report Analysis</Text>
        </View>

        {/* Main Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity
            style={[styles.actionButton, styles.scanButton]}
            onPress={() => router.push('/scan')}
            activeOpacity={0.8}
          >
            <Text style={styles.actionIcon}>📷</Text>
            <Text style={styles.actionTitle}>Scan Report</Text>
            <Text style={styles.actionDesc}>
              Capture medical report with camera
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.reportsButton]}
            onPress={() => router.push('/reports')}
            activeOpacity={0.8}
          >
            <Text style={styles.actionIcon}>📊</Text>
            <Text style={styles.actionTitle}>My Reports</Text>
            <Text style={styles.actionDesc}>
              View uploaded reports and analyses
            </Text>
          </TouchableOpacity>
        </View>

        {/* Legal & Compliance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Legal & Compliance</Text>

          <Link href="/privacy" asChild>
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>🔒 Privacy Policy</Text>
              <Text style={styles.linkDescription}>
                How we protect your medical data
              </Text>
            </TouchableOpacity>
          </Link>

          <Link href="/terms" asChild>
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>📋 Terms of Service</Text>
              <Text style={styles.linkDescription}>
                App usage terms and conditions
              </Text>
            </TouchableOpacity>
          </Link>

          <Link href="/medical-disclaimer" asChild>
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>⚠️ Medical Disclaimer</Text>
              <Text style={styles.linkDescription}>
                Important health information
              </Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoText}>
            <Text style={styles.bold}>Version:</Text> 1.0.0
          </Text>
          <Text style={styles.infoText}>
            <Text style={styles.bold}>Last Updated:</Text> September 2026
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 30,
  },
  header: {
    marginBottom: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0066cc',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  actionSection: {
    marginBottom: 30,
    gap: 12,
  },
  actionButton: {
    borderRadius: 14,
    padding: 18,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scanButton: {
    backgroundColor: '#0066cc',
  },
  reportsButton: {
    backgroundColor: '#4CAF50',
  },
  actionIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  actionDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
    lineHeight: 18,
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  linkButton: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0066cc',
    marginBottom: 3,
  },
  linkDescription: {
    fontSize: 12,
    color: '#888',
  },
  infoSection: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#999',
  },
  infoText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  bold: {
    fontWeight: '600',
    color: '#333',
  },
});
