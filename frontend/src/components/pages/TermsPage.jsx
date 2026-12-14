import React, { useState } from 'react';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

const TERMS_SECTIONS = [
  {
    heading: '1. Introduction',
    body: 'These Terms of Service ("Terms") govern your use of the C-Mopol GH website and services provided by C-Mopol GH ("we," "us," or "our"). By accessing or using our storefront, you ("user" or "customer") agree to abide by these Terms.',
  },
  {
    heading: '2. Eligibility',
    body: 'To use C-Mopol GH, you must be at least 18 years old and capable of entering into a legally binding agreement. By creating an account or placing an order, you represent and warrant that you meet these requirements.',
  },
  {
    heading: '3. Account Registration',
    items: [
      { label: 'Accuracy', text: 'You must provide accurate, current, and complete information during the registration process.' },
      { label: 'Security', text: 'You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.' },
      { label: 'Notification', text: 'Notify us immediately at support@c-mopol-gh.com if you suspect any unauthorized use of your account.' },
    ],
  },
  {
    heading: '4. Prohibited Activities',
    items: [
      { label: 'Illegal Content', text: 'Posting, uploading, or sharing content that is illegal, fraudulent, or violates any third-party rights is strictly prohibited.' },
      { label: 'Spam', text: 'No spam, unsolicited messages, or automated scraping activities are allowed.' },
      { label: 'Harmful Activities', text: 'Activities that disrupt, overload, or interfere with the proper functioning and security of C-Mopol GH are prohibited.' },
    ],
  },
  {
    heading: '5. Pricing & Payments',
    items: [
      { label: 'Product Pricing', text: 'All prices are listed in Ghana Cedis (GH₵) and include applicable store pricing as displayed at checkout.' },
      { label: 'Payment Methods', text: 'Payments are processed securely via Paystack (Mobile Money, Visa/Mastercard), bank transfer, or cash on delivery where available.' },
      { label: 'Refunds', text: 'Refunds to customers are managed in accordance with our Returns & Exchange policy.' },
    ],
  },
  {
    heading: '6. Shipping & Delivery',
    items: [
      { label: 'Delivery Fulfillment', text: 'C-Mopol GH is responsible for dispatching verified mobile accessories and gadgets in a timely manner and ensuring they reach customers in good condition across Ghana.' },
      { label: 'Order Tracking', text: 'Customers can view real-time order and fulfillment status updates directly from their My Orders page.' },
      { label: 'Delays', text: 'We will communicate any unexpected delivery delays promptly via email or phone.' },
    ],
  },
  {
    heading: '7. Returns & Refunds',
    items: [
      { label: 'Policy', text: 'Eligible items may be returned or exchanged within our stated return window in unused condition with original packaging.' },
      { label: 'Compliance', text: 'We comply with applicable Ghanaian consumer protection laws regarding returns and refunds.' },
      { label: 'Dispute Resolution', text: 'We handle return and order disputes fairly and promptly to resolve issues amicably.' },
    ],
  },
  {
    heading: '8. Intellectual Property',
    items: [
      { label: 'Ownership', text: 'All content on C-Mopol GH, including text, graphics, logos, product media, and software, is the property of C-Mopol GH or its licensors.' },
      { label: 'License', text: 'Users grant C-Mopol GH a non-exclusive, royalty-free license to use, reproduce, and display feedback or content submitted by them on the platform.' },
      { label: 'Infringement', text: 'Report any suspected intellectual property infringements to us promptly at support@c-mopol-gh.com.' },
    ],
  },
  {
    heading: '9. Privacy & Data Protection',
    items: [
      { label: 'Privacy Policy', text: 'Refer to our Privacy Policy for details on how we collect, use, and protect your personal information.' },
      { label: 'Data Security', text: 'We implement industry-standard security measures (including encrypted passwords and httpOnly session cookies) to protect your data, though no system can guarantee absolute security.' },
    ],
  },
  {
    heading: '10. Dispute Resolution',
    items: [
      { label: 'Mediation', text: 'In case of disputes, parties agree to attempt amicable resolution or mediation before pursuing formal legal action.' },
      { label: 'Jurisdiction', text: 'These Terms are governed by the laws of the Republic of Ghana, and disputes will be resolved in the courts of Ghana.' },
    ],
  },
  {
    heading: '11. Limitation of Liability',
    body: 'C-Mopol GH provides the platform "as is" without warranties of any kind, express or implied, to the fullest extent permitted by law.',
  },
  {
    heading: '12. Termination',
    items: [
      { label: 'For Cause', text: 'We may suspend or terminate your account for violation of these Terms or any applicable law.' },
      { label: 'Voluntary', text: 'You may permanently delete your account at any time from your Profile settings.' },
    ],
  },
  {
    heading: '13. Changes to Terms',
    body: 'We reserve the right to modify these Terms at any time. Significant updates will be reflected on this page, and continued use of C-Mopol GH constitutes acceptance of the revised Terms.',
  },
  {
    heading: '14. Contact Us',
    body: 'For questions or concerns regarding these Terms, please contact us at support@c-mopol-gh.com or call +233 598 225 284.',
  },
];

export const TermsPage = () => {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  return (
    <div className="homepage-root">
      <TopUtilityBar />
      <div className="sticky-header-container">
        <MainHeader onToggleMobileNav={() => setIsMobileNavOpen(true)} />
        <CategoriesNav />
      </div>

      <main className="legal-page-main">
        <div className="legal-page-card">
          {/* <div className="legal-page-kicker">C-MOPOL LEGAL</div> */}
          <h1 className="legal-page-title">Terms of Service</h1>
          <p className="legal-page-lead">
            Welcome to C-Mopol GH! By using our storefront and services, you agree to comply with and be bound by the following terms and conditions. Please read them carefully.
          </p>

          <div className="legal-sections-stack">
            {TERMS_SECTIONS.map((sec) => (
              <section key={sec.heading} className="legal-section-block">
                <h2 className="legal-section-heading">{sec.heading}</h2>
                {sec.body && <p className="legal-section-text">{sec.body}</p>}
                {sec.items && (
                  <ul className="legal-section-list">
                    {sec.items.map((item) => (
                      <li key={item.label}>
                        <strong>{item.label}:</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </div>
      </main>

      <HomeFooter />
      <MobileNavDrawer isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
    </div>
  );
};

export default TermsPage;
