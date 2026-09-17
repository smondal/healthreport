import { StyleSheet, ScrollView, Text, View } from 'react-native';

export default function TermsOfServiceScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Terms of Service</Text>
      <Text style={styles.lastUpdated}>Last Updated: September 2026</Text>

      <Section title="1. Acceptance of Terms">
        <Text style={styles.text}>
          By downloading, installing, or using RxAnalyze, you agree to these Terms of Service. If you do not agree, please do not use the app. We reserve the right to modify these terms at any time.
        </Text>
      </Section>

      <Section title="2. Eligibility">
        <Text style={styles.text}>
          • You must be at least 18 years old to use this app{'\n'}
          • By using RxAnalyze, you represent and warrant that you are of legal age{'\n'}
          • You are responsible for maintaining the confidentiality of your account
        </Text>
      </Section>

      <Section title="3. License Grant">
        <Text style={styles.text}>
          We grant you a limited, non-exclusive, non-transferable license to use RxAnalyze for personal, non-commercial purposes. You agree not to:{'\n'}
          {'\n'}
          • Reverse engineer or decompile the app{'\n'}
          • Sell or redistribute the app{'\n'}
          • Use the app for commercial purposes without permission{'\n'}
          • Attempt to gain unauthorized access{'\n'}
          • Violate any applicable laws or regulations
        </Text>
      </Section>

      <Section title="4. User Responsibilities">
        <Text style={styles.text}>
          You are responsible for:{'\n'}
          {'\n'}
          • Providing accurate and complete information{'\n'}
          • Keeping your password secure{'\n'}
          • Notifying us of unauthorized access{'\n'}
          • Not using the app for illegal activities{'\n'}
          • Respecting others' intellectual property rights
        </Text>
      </Section>

      <Section title="5. Content Ownership">
        <Text style={styles.text}>
          <Text style={styles.bold}>Your Medical Data:</Text> You retain all rights to your medical information. By using RxAnalyze, you grant us a license to process and analyze your data to provide services.{'\n'}
          {'\n'}
          <Text style={styles.bold}>App Content:</Text> All app content, logos, and features are our intellectual property. You may not copy or reproduce without permission.
        </Text>
      </Section>

      <Section title="6. Medical Disclaimer">
        <Text style={styles.text}>
          <Text style={styles.bold}>IMPORTANT:</Text> RxAnalyze is NOT a substitute for professional medical advice. The AI-generated insights are informational only. Always consult a licensed healthcare provider for medical decisions.{'\n'}
          {'\n'}
          See our Medical Disclaimer section for complete details.
        </Text>
      </Section>

      <Section title="7. Prohibited Activities">
        <Text style={styles.text}>
          You agree not to use RxAnalyze to:{'\n'}
          {'\n'}
          • Upload false or misleading medical information{'\n'}
          • Harass or defame other users{'\n'}
          • Transmit malware or harmful code{'\n'}
          • Access unauthorized data{'\n'}
          • Interfere with app functionality{'\n'}
          • Violate privacy laws (HIPAA, GDPR, etc.)
        </Text>
      </Section>

      <Section title="8. Third-Party Links & Services">
        <Text style={styles.text}>
          RxAnalyze may contain links to third-party services (doctor directories, medical websites). We are not responsible for:{'\n'}
          {'\n'}
          • Third-party content or services{'\n'}
          • External website availability{'\n'}
          • Privacy practices of third parties{'\n'}
          • Quality of services provided
        </Text>
      </Section>

      <Section title="9. Limitation of Liability">
        <Text style={styles.text}>
          <Text style={styles.bold}>TO THE EXTENT PERMITTED BY LAW:</Text>{'\n'}
          {'\n'}
          • RxAnalyze is provided "as-is" without warranties{'\n'}
          • We are not liable for medical decisions based on app insights{'\n'}
          • We are not liable for data loss or unauthorized access{'\n'}
          • Maximum liability is limited to amounts paid for the app{'\n'}
          • We are not liable for indirect or consequential damages
        </Text>
      </Section>

      <Section title="10. Indemnification">
        <Text style={styles.text}>
          You agree to indemnify us against claims arising from:{'\n'}
          {'\n'}
          • Your violation of these terms{'\n'}
          • Your use of the app{'\n'}
          • Your violation of applicable laws{'\n'}
          • Your infringement of third-party rights
        </Text>
      </Section>

      <Section title="11. Account Suspension">
        <Text style={styles.text}>
          We reserve the right to suspend or terminate your account if you:{'\n'}
          {'\n'}
          • Violate these terms{'\n'}
          • Upload illegal or harmful content{'\n'}
          • Engage in fraudulent activity{'\n'}
          • Violate health regulations
        </Text>
      </Section>

      <Section title="12. Data Retention">
        <Text style={styles.text}>
          • You can delete your account and data anytime{'\n'}
          • Deleted data is removed from production servers within 30 days{'\n'}
          • Backups may retain data for up to 90 days{'\n'}
          • We may retain anonymized data for analytics
        </Text>
      </Section>

      <Section title="13. Governing Law">
        <Text style={styles.text}>
          These terms are governed by the laws of India and applicable international regulations (GDPR for EU users). Any disputes shall be resolved in applicable courts.
        </Text>
      </Section>

      <Section title="14. Severability">
        <Text style={styles.text}>
          If any portion of these terms is found invalid, the remaining portions continue in full force and effect.
        </Text>
      </Section>

      <Section title="15. Contact for Disputes">
        <Text style={styles.text}>
          For any disputes or questions:{'\n'}
          {'\n'}
          <Text style={styles.bold}>Email:</Text> support@healthreport.app{'\n'}
          <Text style={styles.bold}>Website:</Text> healthreport.app{'\n'}
          <Text style={styles.bold}>Response Time:</Text> Within 14 days
        </Text>
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By continuing to use RxAnalyze, you accept these Terms of Service.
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
