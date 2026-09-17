export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
            <p className="text-gray-600">Last updated: September 2026</p>
          </div>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">1. Introduction</h2>
            <p className="text-gray-700">
              RxAnalyze ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we
              collect, use, disclose, and safeguard your information when you visit our website and use our services.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">2. Information We Collect</h2>
            <div className="space-y-3">
              <h3 className="text-lg font-medium text-gray-800">Personal Information</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Name, email address, and contact information</li>
                <li>Account credentials and authentication data</li>
                <li>Medical reports and health data you upload</li>
                <li>Profile preferences and settings</li>
              </ul>

              <h3 className="text-lg font-medium text-gray-800 mt-4">Automatically Collected Information</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>IP address and device information</li>
                <li>Browser type and operating system</li>
                <li>Pages visited and time spent on the site</li>
                <li>Referral sources and usage patterns</li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Provide and improve our services</li>
              <li>Process your medical report analyses</li>
              <li>Send service updates and notifications</li>
              <li>Respond to your inquiries and support requests</li>
              <li>Comply with legal obligations</li>
              <li>Analyze usage patterns to enhance user experience</li>
              <li>Prevent fraud and ensure security</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">4. Data Security</h2>
            <p className="text-gray-700">
              We implement industry-standard security measures to protect your information:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Encryption of data in transit (SSL/TLS)</li>
              <li>Encryption of sensitive data at rest</li>
              <li>Secure authentication with JWT tokens</li>
              <li>Regular security audits and monitoring</li>
              <li>Access controls and role-based permissions</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">5. Data Sharing and Disclosure</h2>
            <p className="text-gray-700">
              We do not sell, trade, or share your personal information with third parties except:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>With your explicit consent</li>
              <li>To trusted service providers who assist in operating our platform</li>
              <li>To comply with legal requirements or court orders</li>
              <li>To protect our rights, privacy, safety, or property</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">6. Your Privacy Rights</h2>
            <p className="text-gray-700">You have the right to:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Access your personal data</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your data</li>
              <li>Export your data in a portable format</li>
              <li>Withdraw consent at any time</li>
              <li>Opt-out of marketing communications</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">7. Medical Data Privacy</h2>
            <p className="text-gray-700">
              Your medical information is treated with the highest level of confidentiality:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Protected under HIPAA and equivalent privacy regulations</li>
              <li>Stored separately from general account information</li>
              <li>Only shared with healthcare providers you explicitly authorize</li>
              <li>AI analysis is performed securely without storing raw data</li>
              <li>You can revoke access to your medical data at any time</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">8. Cookies and Tracking</h2>
            <p className="text-gray-700">
              We use cookies to improve user experience and analytics. You can control cookie preferences in your browser settings.
              We do not use cookies to track you across different websites.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">9. Data Retention</h2>
            <p className="text-gray-700">
              We retain your information as long as necessary to provide our services and comply with legal obligations.
              You can request deletion of your account and associated data at any time.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">10. International Data Transfers</h2>
            <p className="text-gray-700">
              Your information may be transferred to and processed in countries other than your country of residence.
              We implement appropriate safeguards for such transfers in compliance with applicable laws.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">11. Children's Privacy</h2>
            <p className="text-gray-700">
              RxAnalyze is not intended for users under 18 years of age. We do not knowingly collect personal information
              from children. If we become aware of such collection, we will take steps to delete such information promptly.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">12. Third-Party Links</h2>
            <p className="text-gray-700">
              Our platform may contain links to third-party websites. We are not responsible for their privacy practices.
              We encourage you to review their privacy policies before providing personal information.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">13. Changes to This Policy</h2>
            <p className="text-gray-700">
              We may update this Privacy Policy periodically. Changes are effective upon posting to our website.
              Your continued use of RxAnalyze constitutes acceptance of the updated policy.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-gray-900">14. Contact Us</h2>
            <p className="text-gray-700">
              If you have questions about this Privacy Policy or our privacy practices, please contact us at:
            </p>
            <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-gray-700">
              <p><strong>Email:</strong> privacy@rxanalyze.app</p>
              <p><strong>Mailing Address:</strong> RxAnalyze Privacy Team, [Your Address]</p>
              <p><strong>Data Protection Officer:</strong> dpo@rxanalyze.app</p>
            </div>
          </section>

          <section className="space-y-4 bg-blue-50 p-6 rounded-lg">
            <h2 className="text-lg font-semibold text-gray-900">Your Consent</h2>
            <p className="text-gray-700">
              By using RxAnalyze, you consent to our collection, use, and disclosure of your information as described in
              this Privacy Policy. If you do not agree, please do not use our services.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
