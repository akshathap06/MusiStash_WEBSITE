import React from 'react';
import { Shield, Eye, Lock, Database, UserCheck, AlertTriangle, Smartphone, Bell, Trash2, Globe } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const Privacy = () => {
  const effectiveDate = "December 18, 2024";
  
  return (
    <div className="min-h-screen flex flex-col bg-[#0f1216] text-white">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <Shield className="h-12 w-12 text-blue-400 mr-4" />
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text">
                Privacy Policy
              </h1>
            </div>
            <p className="text-lg text-gray-400">
              Effective Date: {effectiveDate}
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-900/70 to-gray-800/30 rounded-xl p-8 md:p-12 border border-gray-700/50 backdrop-blur-sm">
            <div className="prose prose-invert max-w-none">
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">Introduction</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  MusiStash, LLC ("MusiStash," "we," "us," or "our") is committed to protecting your privacy. This Privacy Policy 
                  explains how we collect, use, disclose, and safeguard your information when you use our mobile application 
                  ("App") and website (collectively, the "Service").
                </p>
                <p className="text-gray-300 leading-relaxed">
                  By using our Service, you agree to the collection and use of information in accordance with this Privacy Policy. 
                  If you do not agree with our policies and practices, please do not use our Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Eye className="h-6 w-6 text-blue-400 mr-2" />
                  1. Information We Collect
                </h2>
                
                <h3 className="text-xl font-semibold text-white mt-6 mb-3">1.1 Information You Provide Directly</h3>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Account Information:</strong> Name, email address, phone number, username, password, and profile picture</li>
                  <li><strong>Profile Information:</strong> Artist/service provider details, biography, portfolio content, and professional information</li>
                  <li><strong>User Content:</strong> Posts, photos, videos, audio files, comments, reviews, and messages you create or share</li>
                  <li><strong>Payment Information:</strong> Billing address and payment method details (processed securely by our payment processor, Stripe)</li>
                  <li><strong>Communications:</strong> Messages, feedback, support requests, and correspondence with us or other users</li>
                  <li><strong>Service Booking Information:</strong> Details about services you book or provide through our marketplace</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mt-6 mb-3">1.2 Information Collected Automatically</h3>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Device Information:</strong> Device type, operating system, limited device identifiers used for security, analytics, and app functionality, and mobile network information</li>
                  <li><strong>Usage Data:</strong> Features used, actions taken, time and duration of activities, and interaction patterns</li>
                  <li><strong>Log Data:</strong> IP address, browser type, access times, pages viewed, and referring URLs</li>
                  <li><strong>Location Data:</strong> Approximate location based on IP address or device settings, where enabled, for location-based features.</li>
                </ul>

                <h3 className="text-xl font-semibold text-white mt-6 mb-3 flex items-center">
                  <Smartphone className="h-5 w-5 text-blue-400 mr-2" />
                  1.3 Device Permissions
                </h3>
                <p className="text-gray-300 leading-relaxed mb-4">
                  Our App may request access to certain features on your device:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Camera:</strong> To capture photos and videos for your profile and project submissions</li>
                  <li><strong>Photo Library:</strong> To select and upload images for your projects and profile</li>
                  <li><strong>Microphone:</strong> To record audio for music projects and voice features</li>
                  <li><strong>Push Notifications:</strong> To send you updates about messages, bookings, and important account activity</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  You can manage these permissions through your device settings at any time.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Database className="h-6 w-6 text-blue-400 mr-2" />
                  2. How We Use Your Information
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  We use the information we collect for the following purposes:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Provide and Maintain the Service:</strong> Create and manage your account, enable features, and process transactions</li>
                  <li><strong>Facilitate Marketplace Transactions:</strong> Connect artists with service providers and process bookings and payments</li>
                  <li><strong>Personalization:</strong> Customize your experience and provide relevant content and recommendations</li>
                  <li><strong>Communications:</strong> Send service-related notices, respond to inquiries, and provide customer support</li>
                  <li><strong>AI-Powered Features:</strong> Power our AI tools for artist comparison, recommendations, and content analysis (with your consent)</li>
                  <li><strong>Safety and Security:</strong> Detect, prevent, and address fraud, abuse, and security issues</li>
                  <li><strong>Analytics:</strong> We do not track users across apps or websites owned by other companies for advertising purposes.</li>
                  <li><strong>Legal Compliance:</strong> Comply with applicable laws, regulations, and legal processes</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">3. Information Sharing and Disclosure</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  We may share your information in the following circumstances:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>With Other Users:</strong> Profile information, posts, and content you choose to make public are visible to other users</li>
                  <li><strong>Service Providers:</strong> Third-party vendors who assist us in operating our Service (e.g., hosting, payment processing, analytics)</li>
                  <li><strong>Payment Processing:</strong> Stripe processes payments; their use of your information is governed by their privacy policy</li>
                  <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
                  <li><strong>Legal Requirements:</strong> When required by law or to respond to legal process</li>
                  <li><strong>Protection of Rights:</strong> To protect our rights, privacy, safety, or property, and that of our users</li>
                  <li><strong>With Your Consent:</strong> When you have given us explicit permission to share your information</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  <strong>We do not sell your personal information to third parties.</strong>
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Lock className="h-6 w-6 text-purple-400 mr-2" />
                  4. Data Security
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  We implement industry-standard security measures to protect your information:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Encryption of data in transit using TLS/SSL</li>
                  <li>Encryption of sensitive data at rest</li>
                  <li>Secure authentication mechanisms</li>
                  <li>Regular security assessments and monitoring</li>
                  <li>Access controls limiting employee access to personal data</li>
                  <li>Secure cloud infrastructure with reputable providers</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  While we strive to protect your information, no method of transmission over the Internet or electronic storage 
                  is 100% secure. We cannot guarantee absolute security.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">5. Data Retention</h2>
                <p className="text-gray-300 leading-relaxed">
                  We retain your personal information for as long as your account is active or as needed to provide you services. 
                  We may also retain certain information as required by law, to resolve disputes, enforce agreements, or for 
                  legitimate business purposes. When your information is no longer needed, we will securely delete or anonymize it.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <UserCheck className="h-6 w-6 text-blue-400 mr-2" />
                  6. Your Rights and Choices
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  You have the following rights regarding your personal information:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Access:</strong> Request a copy of the personal information we hold about you</li>
                  <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                  <li><strong>Deletion:</strong> Request deletion of your personal information and account</li>
                  <li><strong>Data Portability:</strong> Request your data in a structured, machine-readable format</li>
                  <li><strong>Opt-Out:</strong> Unsubscribe from marketing communications at any time</li>
                  <li><strong>Withdraw Consent:</strong> Revoke consent for optional data processing (e.g., AI features)</li>
                </ul>
                
                <div className="mt-6 p-4 bg-blue-900/30 rounded-lg border border-blue-700/30">
                  <h3 className="text-lg font-semibold text-white mb-2 flex items-center">
                    <Trash2 className="h-5 w-5 text-blue-400 mr-2" />
                    Account Deletion
                  </h3>
                  <p className="text-gray-300">
                    You can delete your account at any time through the Settings section of the App. Upon deletion, we will 
                    remove your personal information, subject to any legal retention requirements. Some information may 
                    persist in backups for a limited period before being permanently deleted.
                  </p>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Bell className="h-6 w-6 text-blue-400 mr-2" />
                  7. Push Notifications
                </h2>
                <p className="text-gray-300 leading-relaxed">
                  We may send push notifications to your device about messages, booking updates, and account activity. 
                  You can manage notification preferences in the App settings or through your device's notification settings.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">8. Third-Party Services</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  Our Service integrates with third-party services that have their own privacy policies:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Stripe:</strong> Payment processing (https://stripe.com/privacy)</li>
                  <li><strong>Supabase:</strong> Backend infrastructure and authentication</li>
                  <li><strong>OpenAI:</strong> “AI features process user-provided content transiently and do not retain personal data beyond what is required to provide functionality.</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  We encourage you to review the privacy policies of these third-party services.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Globe className="h-6 w-6 text-blue-400 mr-2" />
                  9. International Data Transfers
                </h2>
                <p className="text-gray-300 leading-relaxed">
                  Your information may be transferred to and processed in countries other than your country of residence. 
                  These countries may have different data protection laws. When we transfer data internationally, we implement 
                  appropriate safeguards to protect your information.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">10. Children's Privacy</h2>
                <p className="text-gray-300 leading-relaxed">
                  Our Service is not intended for children under 13 years of age (or 16 in certain jurisdictions). We do not 
                  knowingly collect personal information from children. If you believe a child has provided us with personal 
                  information, please contact us immediately so we can delete such information.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">11. California Privacy Rights (CCPA)</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  If you are a California resident, you have additional rights under the California Consumer Privacy Act (CCPA):
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Right to know what personal information we collect, use, and share</li>
                  <li>Right to delete personal information we hold about you</li>
                  <li>Right to opt-out of the sale of personal information (we do not sell personal information)</li>
                  <li>Right to non-discrimination for exercising your privacy rights</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  To exercise these rights, please contact us using the information provided below.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <AlertTriangle className="h-6 w-6 text-yellow-400 mr-2" />
                  12. Changes to This Privacy Policy
                </h2>
                <p className="text-gray-300 leading-relaxed">
                  We may update this Privacy Policy from time to time. We will notify you of any material changes by posting 
                  the new Privacy Policy on this page and updating the "Effective Date." We encourage you to review this 
                  Privacy Policy periodically. Your continued use of the Service after changes constitutes acceptance of the 
                  updated policy.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">13. Contact Us</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  If you have any questions about this Privacy Policy or wish to exercise your privacy rights, please contact us:
                </p>
                <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
                  <p className="text-blue-400 font-semibold">MusiStash, LLC</p>
                  <p className="text-gray-300">Email: privacy@musistash.com</p>
                  <p className="text-gray-300">General Inquiries: contact@musistash.com</p>
                  <p className="text-gray-300">Website: https://musistash.com</p>
                  <p className="text-gray-300 mt-2">
                    For privacy-related inquiries, please include "Privacy Request" in your subject line.
                  </p>
                </div>
              </section>

              <div className="mt-8 p-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg border border-blue-700/30">
                <h3 className="text-xl font-semibold text-white mb-3 flex items-center">
                  <Shield className="h-5 w-5 text-blue-400 mr-2" />
                  Your Privacy Matters
                </h3>
                <p className="text-gray-300">
                  At MusiStash, we are committed to protecting your privacy and being transparent about how we handle your data. 
                  We design our products and services with privacy and security in mind, and we continuously work to earn and 
                  maintain your trust.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Privacy;
