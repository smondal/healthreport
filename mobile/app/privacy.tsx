import { StyleSheet, ScrollView, Text, View } from 'react-native';

export default function PrivacyPolicyScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Privacy Policy</Text>
      <Text style={styles.lastUpdated}>Last Updated: September 2026</Text>

      <Section title="1. Overview">
        <Text style={styles.text}>
          RxAnalyze ("App") is committed to protecting your privacy and ensuring you have a positive experience on our platform. This Privacy Policy explains how we collect, use, disclose, and safeguard your information, especially sensitive medical data.
        </Text>
      </Section>

      <Section title="2. Information We Collect">
        <Text style={styles.subsectionTitle}>2.1 Medical Information</Text>
        <Text style={styles.text}>
          • Lab test reports (blood tests, urinalysis, etc.)
          {'\n'}
          • Medical scans (X-rays, CT scans, ultrasounds)
          {'\n'}
          • Prescriptions and medications{'\n'}
          • Doctor and clinic information
        </Text>

        <Text style={styles.subsectionTitle}>2.2 User Account Information</Text>
        <Text style={styles.text}>
          • Name, email address{'\n'}
          • Phone number (optional){'\n'}
          • Family member information (optional){'\n'}
          • Health profile data
        </Text>

        <Text style={styles.subsectionTitle}>2.3 Technical Information</Text>
        <Text style={styles.text}>
          • Device type and OS version{'\n'}
          • App usage patterns{'\n'}
          • Crash reports and errors{'\n'}
          • Location (when permission granted)
        </Text>
      </Section>

      <Section title="3. How We Use Your Information">
        <Text style={styles.text}>
          We use your medical information to:{'\n'}
          {'\n'}
          • Analyze and interpret medical reports using AI{'\n'}
          • Provide personalized health insights{'\n'}
          • Find nearby qualified doctors{'\n'}
          • Enable sharing with healthcare providers{'\n'}
          • Improve app features and user experience{'\n'}
          • Comply with legal obligations
        </Text>
      </Section>

      <Section title="4. Data Security">
        <Text style={styles.text}>
          We implement industry-standard security measures:{'\n'}
          {'\n'}
          ✓ End-to-end encryption for sensitive data{'\n'}
          ✓ Secure HTTPS communication{'\n'}
          ✓ Regular security audits{'\n'}
          ✓ Secure credential storage on device{'\n'}
          ✓ No sensitive data stored in plain text
        </Text>
      </Section>

      <Section title="5. Data Retention">
        <Text style={styles.text}>
          • Medical reports: Retained until you delete them{'\n'}
          • Account data: Retained while account is active{'\n'}
          • Deleted data: Permanently removed from servers within 30 days{'\n'}
          • Backups: May retain copies for up to 90 days
        </Text>
      </Section>

      <Section title="6. Third-Party Services">
        <Text style={styles.text}>
          We use the following third-party services:{'\n'}
          {'\n'}
          • <Text style={styles.bold}>Google Places API</Text> - For doctor location discovery{'\n'}
          • <Text style={styles.bold}>AI Providers</Text> - For medical report analysis (Claude/Gemini/Ollama){'\n'}
          • <Text style={styles.bold}>Firebase</Text> - For analytics and crash reporting (optional){'\n'}
          • <Text style={styles.bold}>Sentry</Text> - For error monitoring{'\n'}
          {'\n'}
          Each service has its own privacy policy. Medical data is never shared with third parties except as necessary for analysis.
        </Text>
      </Section>

      <Section title="7. Your Rights">
        <Text style={styles.text}>
          You have the right to:{'\n'}
          {'\n'}
          • Access your personal data{'\n'}
          • Correct inaccurate information{'\n'}
          • Delete your account and data{'\n'}
          • Export your medical records{'\n'}
          • Opt-out of analytics{'\n'}
          • Withdraw consent at any time
        </Text>
      </Section>

      <Section title="8. Medical Data Privacy (HIPAA/GDPR)">
        <Text style={styles.text}>
          <Text style={styles.bold}>Important:</Text> While we implement strong security measures, this app is not a HIPAA-covered entity. For clinical use, consult with HIPAA-compliant systems.{'\n'}
          {'\n'}
          <Text style={styles.bold}>GDPR Compliance:</Text> If you're in the EU, your data is processed under GDPR principles including data minimization and purpose limitation.
        </Text>
      </Section>

      <Section title="9. Children's Privacy">
        <Text style={styles.text}>
          RxAnalyze is not intended for users under 18. We do not knowingly collect information from minors. If we discover such data, we will delete it immediately.
        </Text>
      </Section>

      <Section title="10. Policy Updates">
        <Text style={styles.text}>
          We may update this policy periodically. Material changes will be notified via in-app notification. Continued use constitutes acceptance.
        </Text>
      </Section>

      <Section title="11. Contact Us">
        <Text style={styles.text}>
          For privacy questions or data requests:{'\n'}
          {'\n'}
          <Text style={styles.bold}>Email:</Text> privacy@healthreport.app{'\n'}
          <Text style={styles.bold}>Website:</Text> healthreport.app{'\n'}
          <Text style={styles.bold}>Response Time:</Text> Within 14 days
        </Text>
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By using RxAnalyze, you acknowledge you have read and understood this Privacy Policy.
        </Text>
      </View>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0066cc',
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#888',
    marginBottom: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  subsectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0066cc',
    marginTop: 10,
    marginBottom: 5,
  },
  text: {
    fontSize: 13,
    lineHeight: 20,
    color: '#555',
  },
  bold: {
    fontWeight: '600',
    color: '#333',
  },
  footer: {
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    padding: 14,
    marginTop: 10,
  },
  footerText: {
    fontSize: 12,
    color: '#0066cc',
    lineHeight: 18,
    fontWeight: '500',
  },
});
