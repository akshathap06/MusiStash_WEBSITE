import React from 'react';
import { FileText, Shield, Users, AlertCircle, CreditCard, MessageSquare, Scale, Ban, Globe } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const Terms = () => {
  const effectiveDate = "December 18, 2024";
  
  return (
    <div className="min-h-screen flex flex-col bg-[#0f1216] text-white">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4">
              <FileText className="h-12 w-12 text-blue-400 mr-4" />
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 text-transparent bg-clip-text">
                Terms of Service
              </h1>
            </div>
            <p className="text-lg text-gray-400">
              Effective Date: {effectiveDate}
            </p>
          </div>

          <div className="bg-gradient-to-br from-gray-900/70 to-gray-800/30 rounded-xl p-8 md:p-12 border border-gray-700/50 backdrop-blur-sm">
            <div className="prose prose-invert max-w-none">
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Shield className="h-6 w-6 text-blue-400 mr-2" />
                  1. Acceptance of Terms
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  Welcome to MusiStash. These Terms of Service ("Terms") constitute a legally binding agreement between you 
                  and MusiStash, LLC ("MusiStash," "we," "us," or "our") governing your access to and use of the MusiStash 
                  mobile application, website, and related services (collectively, the "Service").
                </p>
                <p className="text-gray-300 leading-relaxed mb-4">
                  By accessing or using our Service, you agree to be bound by these Terms. If you do not agree to these Terms, 
                  you may not access or use the Service. If you are using the Service on behalf of an organization, you represent 
                  and warrant that you have the authority to bind that organization to these Terms.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  <strong>PLEASE READ THESE TERMS CAREFULLY, INCLUDING THE ARBITRATION AGREEMENT AND CLASS ACTION WAIVER IN SECTION 15.</strong>
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">2. Description of Service</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  MusiStash is a platform that connects music artists, service providers, and industry professionals. Our Service enables users to:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Create and manage professional profiles as artists or service providers</li>
                  <li>Share content including posts, music, photos, and videos</li>
                  <li>Browse and book services from music industry professionals</li>
                  <li>Connect with other users through messaging and networking features</li>
                  <li>Access AI-powered tools for artist comparison and recommendations</li>
                  <li>Manage projects and collaborations</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Users className="h-6 w-6 text-purple-400 mr-2" />
                  3. Account Registration and Eligibility
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  To use certain features of the Service, you must create an account. You agree to:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Be at least 13 years of age (or the minimum age required in your jurisdiction)</li>
                  <li>Provide accurate, current, and complete information during registration</li>
                  <li>Maintain and promptly update your account information</li>
                  <li>Keep your password secure and confidential</li>
                  <li>Notify us immediately of any unauthorized use of your account</li>
                  <li>Be responsible for all activities that occur under your account</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  We reserve the right to suspend or terminate your account if any information provided is inaccurate, false, or 
                  no longer current, or if you violate these Terms.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <MessageSquare className="h-6 w-6 text-blue-400 mr-2" />
                  4. User Content
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  Our Service allows you to post, upload, and share content, including text, images, audio, video, and other 
                  materials ("User Content"). You retain ownership of your User Content, but by posting it, you grant us:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>A non-exclusive, worldwide, royalty-free, sublicensable, and transferable license to use, reproduce, 
                      modify, distribute, display, and perform your User Content in connection with operating and providing the Service</li>
                  <li>The right to make your User Content available to other users of the Service who may also use your 
                      User Content subject to these Terms</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  You represent and warrant that you own or have the necessary rights to post your User Content and that it 
                  does not violate any third-party rights or applicable laws.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">5. Content Moderation and Community Guidelines</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  We are committed to maintaining a safe and respectful community. You agree not to post or share content that:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Is illegal, harmful, threatening, abusive, harassing, defamatory, or otherwise objectionable</li>
                  <li>Infringes on intellectual property rights of others</li>
                  <li>Contains sexually explicit material, hate speech, or promotes violence</li>
                  <li>Impersonates any person or entity or misrepresents your affiliation</li>
                  <li>Contains viruses, malware, or other harmful code</li>
                  <li>Constitutes spam, unauthorized advertising, or promotional material</li>
                  <li>Violates the privacy or publicity rights of others</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  We reserve the right to remove any content that violates these guidelines and to suspend or terminate 
                  accounts of users who repeatedly violate our policies. Users can report inappropriate content using the 
                  reporting features within the App.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <CreditCard className="h-6 w-6 text-blue-400 mr-2" />
                  6. Marketplace and Payments
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  MusiStash provides a marketplace where service providers can offer their services and users can book them. 
                  Regarding marketplace transactions:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>All payments are processed securely through Stripe, our third-party payment processor</li>
                  <li>Service providers are responsible for the accuracy of their service descriptions and pricing</li>
                  <li>Users are responsible for reviewing service details before booking</li>
                  <li>MusiStash may charge service fees for marketplace transactions as disclosed at the time of booking</li>
                  <li>Refunds and disputes are handled according to our refund policy and applicable payment processor terms</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  MusiStash acts as an intermediary platform and is not a party to the agreements between service providers 
                  and users. We are not responsible for the quality, safety, or legality of services offered.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">7. Service Provider Obligations</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  If you offer services through our platform, you agree to:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Provide accurate descriptions of your services, qualifications, and pricing</li>
                  <li>Deliver services as described and in a professional manner</li>
                  <li>Respond to booking requests and messages in a timely manner</li>
                  <li>Comply with all applicable laws, regulations, and licensing requirements</li>
                  <li>Maintain appropriate insurance coverage for your services where applicable</li>
                  <li>Handle customer information in accordance with applicable privacy laws</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Ban className="h-6 w-6 text-red-400 mr-2" />
                  8. Prohibited Conduct
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  You agree not to engage in any of the following prohibited activities:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Violating any applicable laws, regulations, or third-party rights</li>
                  <li>Using the Service for any fraudulent, deceptive, or illegal purpose</li>
                  <li>Harassing, threatening, or intimidating other users</li>
                  <li>Attempting to gain unauthorized access to our systems or other users' accounts</li>
                  <li>Interfering with or disrupting the Service or servers</li>
                  <li>Scraping, data mining, or using automated tools to access the Service</li>
                  <li>Circumventing any access control or rate-limiting measures</li>
                  <li>Creating multiple accounts for deceptive purposes</li>
                  <li>Manipulating ratings, reviews, or feedback systems</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">9. Intellectual Property</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  The Service and its original content (excluding User Content), features, and functionality are owned by 
                  MusiStash, LLC and are protected by international copyright, trademark, patent, trade secret, and other 
                  intellectual property laws.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  Our trademarks, logos, and service marks may not be used in connection with any product or service without 
                  our prior written consent. You may not copy, modify, distribute, sell, or lease any part of the Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">10. AI Features and Consent</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  MusiStash offers AI-powered features including artist comparison and recommendations. By using these features:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>You consent to the processing of relevant data by AI systems</li>
                  <li>You understand that AI-generated content is for informational purposes only</li>
                  <li>You acknowledge that AI outputs may not always be accurate or complete</li>
                  <li>You can opt out of AI features at any time through the App settings</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <AlertCircle className="h-6 w-6 text-yellow-400 mr-2" />
                  11. Disclaimers
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. 
                  TO THE FULLEST EXTENT PERMITTED BY LAW, MUSISTASH DISCLAIMS ALL WARRANTIES, INCLUDING IMPLIED WARRANTIES OF 
                  MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  We do not warrant that the Service will be uninterrupted, secure, or error-free, that defects will be corrected, 
                  or that the Service is free of viruses or other harmful components. We do not guarantee the accuracy, completeness, 
                  or usefulness of any content on the Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">12. Limitation of Liability</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, MUSISTASH AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT 
                  BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, 
                  DATA, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICE.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  OUR TOTAL LIABILITY TO YOU FOR ANY CLAIMS ARISING FROM OR RELATED TO THESE TERMS OR THE SERVICE SHALL NOT EXCEED 
                  THE GREATER OF (A) THE AMOUNT YOU PAID US IN THE PAST TWELVE MONTHS, OR (B) ONE HUNDRED DOLLARS ($100).
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">13. Indemnification</h2>
                <p className="text-gray-300 leading-relaxed">
                  You agree to indemnify, defend, and hold harmless MusiStash and its officers, directors, employees, agents, 
                  and affiliates from and against any claims, liabilities, damages, losses, and expenses, including reasonable 
                  attorney fees, arising out of or in any way connected with your access to or use of the Service, your User 
                  Content, or your violation of these Terms.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">14. Termination</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, 
                  for any reason, including if you breach these Terms. Upon termination:
                </p>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li>Your right to use the Service will immediately cease</li>
                  <li>We may delete your account and User Content</li>
                  <li>Provisions that by their nature should survive termination will remain in effect</li>
                </ul>
                <p className="text-gray-300 leading-relaxed mt-4">
                  You may terminate your account at any time by deleting it through the App settings.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Scale className="h-6 w-6 text-blue-400 mr-2" />
                  15. Dispute Resolution and Arbitration
                </h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  Any dispute arising from these Terms or the Service shall be resolved through binding arbitration in accordance 
                  with the rules of the American Arbitration Association. The arbitration shall be conducted in the English language, 
                  and the arbitrator's decision shall be final and binding.
                </p>
                <p className="text-gray-300 leading-relaxed">
                  <strong>CLASS ACTION WAIVER:</strong> You agree that any arbitration or proceeding shall be limited to the dispute 
                  between you and MusiStash individually. You waive any right to participate in a class action lawsuit or class-wide arbitration.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center">
                  <Globe className="h-6 w-6 text-blue-400 mr-2" />
                  16. Governing Law
                </h2>
                <p className="text-gray-300 leading-relaxed">
                  These Terms shall be governed by and construed in accordance with the laws of the State of Delaware, United States, 
                  without regard to its conflict of law provisions. Any legal action or proceeding arising under these Terms shall 
                  be brought exclusively in courts located in Delaware.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">17. Changes to Terms</h2>
                <p className="text-gray-300 leading-relaxed">
                  We reserve the right to modify these Terms at any time. We will provide notice of material changes by posting 
                  the updated Terms on this page and updating the "Effective Date." Your continued use of the Service after any 
                  changes constitutes acceptance of the new Terms. If you do not agree to the modified Terms, you should 
                  discontinue use of the Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">18. General Provisions</h2>
                <ul className="list-disc list-inside text-gray-300 space-y-2 ml-4">
                  <li><strong>Entire Agreement:</strong> These Terms constitute the entire agreement between you and MusiStash regarding the Service</li>
                  <li><strong>Severability:</strong> If any provision is found unenforceable, the remaining provisions will continue in effect</li>
                  <li><strong>Waiver:</strong> Our failure to enforce any right or provision shall not constitute a waiver of such right or provision</li>
                  <li><strong>Assignment:</strong> You may not assign or transfer these Terms without our prior written consent</li>
                  <li><strong>Notices:</strong> We may provide notices to you via email, in-app notifications, or posting on the Service</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">19. Contact Information</h2>
                <p className="text-gray-300 leading-relaxed mb-4">
                  If you have any questions about these Terms of Service, please contact us:
                </p>
                <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50">
                  <p className="text-blue-400 font-semibold">MusiStash, LLC</p>
                  <p className="text-gray-300">Email: legal@musistash.com</p>
                  <p className="text-gray-300">General Inquiries: contact@musistash.com</p>
                  <p className="text-gray-300">Website: https://musistash.com</p>
                </div>
              </section>

              <div className="mt-8 p-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg border border-blue-700/30">
                <p className="text-gray-300">
                  By using MusiStash, you acknowledge that you have read, understood, and agree to be bound by these 
                  Terms of Service. Thank you for being part of the MusiStash community.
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

export default Terms;
