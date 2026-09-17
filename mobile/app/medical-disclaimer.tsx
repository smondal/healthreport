import { StyleSheet, ScrollView, Text, View } from 'react-native';

export default function MedicalDisclaimerScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>⚠️ Medical Disclaimer</Text>
      <Text style={styles.lastUpdated}>Last Updated: September 2026</Text>

      <View style={styles.warningBox}>
        <Text style={styles.warningTitle}>CRITICAL NOTICE</Text>
        <Text style={styles.warningText}>
          RxAnalyze is an educational tool for understanding medical reports. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always consult with a licensed healthcare provider.
        </Text>
      </View>

      <Section title="1. Not Medical Advice">
        <Text style={styles.text}>
          The information and insights provided by RxAnalyze, including AI-generated analysis of medical reports, are:
        </Text>
        <Text style={styles.text}>
          {'\n'}
          ❌ NOT a diagnosis{'\n'}
          ❌ NOT a treatment recommendation{'\n'}
          ❌ NOT a substitute for a doctor's consultation{'\n'}
          ❌ NOT legally binding medical advice
        </Text>
      </Section>

      <Section title="2. AI Limitations">
        <Text style={styles.text}>
          The AI system used in RxAnalyze:{'\n'}
          {'\n'}
          • May make errors in interpretation{'\n'}
          • Cannot consider your complete medical history{'\n'}
          • Cannot assess your current symptoms{'\n'}
          • Cannot replace clinical judgment{'\n'}
          • Has knowledge cutoffs and limitations{'\n'}
          {'\n'}
          <Text style={styles.bold}>Always verify AI insights with your doctor.</Text>
        </Text>
      </Section>

      <Section title="3. Accuracy Disclaimer">
        <Text style={styles.text}>
          While we strive for accuracy, we make no guarantees regarding:{'\n'}
          {'\n'}
          • Completeness of analysis{'\n'}
          • Accuracy of interpretations{'\n'}
          • Appropriateness for your specific situation{'\n'}
          • Absence of errors or omissions{'\n'}
          • Fitness for any particular purpose
        </Text>
      </Section>

      <Section title="4. User Responsibilities">
        <Text style={styles.text}>
          <Text style={styles.bold}>You are responsible for:</Text>{'\n'}
          {'\n'}
          ✓ Consulting qualified healthcare providers{'\n'}
          ✓ Seeking professional medical attention for health concerns{'\n'}
          ✓ Not relying solely on this app for medical decisions{'\n'}
          ✓ Obtaining second opinions when appropriate{'\n'}
          ✓ Following your doctor's advice over this app's insights
        </Text>
      </Section>

      <Section title="5. Emergency Situations">
        <Text style={styles.text}>
          <Text style={styles.bold}>IF YOU HAVE A MEDICAL EMERGENCY:</Text>{'\n'}
          {'\n'}
          🚑 Call emergency services immediately (911 in US){'\n'}
          🚑 Do NOT rely on this app for emergency care{'\n'}
          🚑 Seek immediate medical attention from qualified professionals
        </Text>
      </Section>

      <Section title="6. Clinical Use">
        <Text style={styles.text}>
          This app is not intended for clinical diagnosis or treatment. For clinical use, healthcare providers should use regulated, certified medical software that complies with:
        </Text>
        <Text style={styles.text}>
          {'\n'}
          📋 FDA regulations (in the United States){'\n'}
          📋 CE marking requirements (in Europe){'\n'}
          📋 HIPAA compliance (for protected health information){'\n'}
          📋 GDPR requirements (for EU users){'\n'}
          📋 Local medical device regulations
        </Text>
      </Section>

      <Section title="7. Report Accuracy">
        <Text style={styles.text}>
          RxAnalyze cannot verify the accuracy of medical reports you upload. You are responsible for:{'\n'}
          {'\n'}
          • Ensuring reports are from legitimate healthcare providers{'\n'}
          • Verifying report authenticity{'\n'}
          • Confirming values and measurements{'\n'}
          • Checking for transcription errors
        </Text>
      </Section>

      <Section title="8. Lab Value Interpretation">
        <Text style={styles.text}>
          Lab reference ranges vary by:{'\n'}
          {'\n'}
          • Laboratory and testing equipment{'\n'}
          • Age and gender{'\n'}
          • Individual health conditions{'\n'}
          • Medications and supplements{'\n'}
          • Time of day and preparation
        </Text>
        <Text style={styles.text}>
          {'\n'}
          <Text style={styles.bold}>Normal ranges shown are typical but not universal. Your doctor interprets your results based on your complete context.</Text>
        </Text>
      </Section>

      <Section title="9. Data Limitations">
        <Text style={styles.text}>
          This app cannot access or consider:{'\n'}
          {'\n'}
          • Your complete medical history{'\n'}
          • Current medications and supplements{'\n'}
          • Allergies and contraindications{'\n'}
          • Family history implications{'\n'}
          • Current symptoms and complaints{'\n'}
          • Your overall health context
        </Text>
      </Section>

      <Section title="10. Medication Information">
        <Text style={styles.text}>
          <Text style={styles.bold}>DO NOT:</Text> Use this app to self-diagnose or self-treat. Never start, stop, or change medications without consulting your doctor.
        </Text>
      </Section>

      <Section title="11. Mental Health Disclaimer">
        <Text style={styles.text}>
          If you are experiencing mental health concerns or having suicidal thoughts:
        </Text>
        <Text style={styles.text}>
          {'\n'}
          🆘 Contact a mental health professional immediately{'\n'}
          🆘 Call the National Suicide Prevention Lifeline: 988 (US){'\n'}
          🆘 Text "HELLO" to 741741 (Crisis Text Line){'\n'}
          🆘 Seek immediate emergency help
        </Text>
      </Section>

      <Section title="12. Liability Limitation">
        <Text style={styles.text}>
          We are not liable for any medical decisions, outcomes, or consequences resulting from the use of this app, including:
        </Text>
        <Text style={styles.text}>
          {'\n'}
          • Delayed or missed medical diagnoses{'\n'}
          • Medical errors or complications{'\n'}
          • Worsening of health conditions{'\n'}
          • Adverse reactions to medications{'\n'}
          • Reliance on inaccurate information
        </Text>
      </Section>

      <Section title="13. Regulatory Compliance">
        <Text style={styles.text}>
          <Text style={styles.bold}>This app is NOT:</Text>{'\n'}
          {'\n'}
          ❌ FDA-approved (US){'\n'}
          ❌ CE-marked (Europe){'\n'}
          ❌ A regulated medical device{'\n'}
          ❌ HIPAA-compliant (not a covered entity){'\n'}
          {'\n'}
          <Text style={styles.bold}>For clinical use, contact healthcare IT vendors offering regulated solutions.</Text>
        </Text>
      </Section>

      <Section title="14. Updates and Changes">
        <Text style={styles.text}>
          Medical knowledge constantly evolves. We strive to keep information current, but cannot guarantee the latest medical guidelines are reflected. Always consult current medical literature and healthcare providers.
        </Text>
      </Section>

      <Section title="15. Questions or Concerns">
        <Text style={styles.text}>
          If you have concerns about any health information in RxAnalyze:{'\n'}
          {'\n'}
          <Text style={styles.bold}>Email:</Text> medical@healthreport.app{'\n'}
          <Text style={styles.bold}>Response Time:</Text> Within 24 hours{'\n'}
          {'\n'}
          <Text style={styles.bold}>Always consult your healthcare provider for medical guidance.</Text>
        </Text>
      </Section>

      <View style={styles.acknowledgmentBox}>
        <Text style={styles.acknowledgmentTitle}>BY USING RXANALYZE, YOU ACKNOWLEDGE:</Text>
        <Text style={styles.acknowledgmentText}>
          ✓ I understand this is NOT medical advice{'\n'}
          ✓ I will consult healthcare professionals for medical decisions{'\n'}
          ✓ I assume all responsibility for how I use this app{'\n'}
          ✓ I understand the limitations of AI analysis{'\n'}
          ✓ I release the app from liability for medical outcomes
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
    color: '#cc3300',
    marginBottom: 8,
  },
  lastUpdated: {
    fontSize: 12,
    color: '#888',
    marginBottom: 16,
  },
  warningBox: {
    backgroundColor: '#ffe8e8',
    borderLeftWidth: 4,
    borderLeftColor: '#cc3300',
    borderRadius: 8,
    padding: 14,
    marginBottom: 20,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#cc3300',
    marginBottom: 6,
  },
  warningText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#662211',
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
  acknowledgmentBox: {
    backgroundColor: '#fff3cd',
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
    borderRadius: 8,
    padding: 14,
    marginTop: 10,
  },
  acknowledgmentTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ff6600',
    marginBottom: 8,
  },
  acknowledgmentText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#666',
  },
});
