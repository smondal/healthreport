import { StyleSheet, View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>MedLens</Text>
        <Text style={styles.subtitle}>AI-Powered Medical Report Analysis</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Legal & Compliance</Text>

        <Link href="/privacy" asChild>
          <TouchableOpacity style={styles.linkButton}>
            <Text style={styles.linkText}>🔒 Privacy Policy</Text>
            <Text style={styles.linkDescription}>How we protect your medical data</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/terms" asChild>
          <TouchableOpacity style={styles.linkButton}>
            <Text style={styles.linkText}>📋 Terms of Service</Text>
            <Text style={styles.linkDescription}>App usage terms and conditions</Text>
          </TouchableOpacity>
        </Link>

        <Link href="/medical-disclaimer" asChild>
          <TouchableOpacity style={styles.linkButton}>
            <Text style={styles.linkText}>⚠️ Medical Disclaimer</Text>
            <Text style={styles.linkDescription}>Important health information</Text>
          </TouchableOpacity>
        </Link>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoText}>
          <Text style={styles.bold}>Version:</Text> 1.0.0
        </Text>
        <Text style={styles.infoText}>
          <Text style={styles.bold}>Last Updated:</Text> September 2026
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
    marginTop: 10,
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
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  linkButton: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#0066cc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  linkText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0066cc',
    marginBottom: 4,
  },
  linkDescription: {
    fontSize: 13,
    color: '#888',
  },
  infoSection: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  bold: {
    fontWeight: '600',
    color: '#333',
  },
});
