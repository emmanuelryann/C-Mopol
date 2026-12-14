import React, { useState } from 'react';
import { TopUtilityBar } from '../home/TopUtilityBar';
import { MainHeader } from '../home/MainHeader';
import { CategoriesNav } from '../home/CategoriesNav';
import { HomeFooter } from '../home/HomeFooter';
import { MobileNavDrawer } from '../home/MobileNavDrawer';

const PRIVACY_SECTIONS = [
  {
    heading: '1. Registration & Account',
    body: 'To access full account features on C-Mopol GH, you must be at least 18 years old. When registering for an account, you provide an email address and password (or sign in via Google), which you agree to keep confidential. Any activity on your account is your responsibility, and you must notify us immediately of any unauthorized use.',
  },
  {
    heading: '2. Terms & Conditions of Sale',
    body: 'C-Mopol GH operates as an online retail storefront supplying authentic mobile accessories and tech gadgets directly to customers. Product listings follow strict quality guidelines with accurate Ghana Cedi (GH₵) pricing and clear descriptions.',
  },
  {
    heading: '3. Returns & Refunds',
    body: 'Our returns and refunds process is managed in accordance with our Returns & Exchange policy and applicable Ghanaian consumer laws. Refunds may be issued to your original payment method depending on the circumstances of the return.',
  },
  {
    heading: '4. Payments',
    body: 'Payment for products must be made using the supported checkout options on C-Mopol GH, including Paystack (Mobile Money and Visa/Mastercard), bank transfer, or cash on delivery where eligible.',
  },
  {
    heading: '5. Store Credit & Promotions',
    body: 'Any store credits, coupon codes, or promotional flash deals offered by C-Mopol GH are governed by their specific terms and validity windows. We reserve the right to cancel or withdraw promotional credits in cases of suspected abuse or fraud.',
  },
  {
    heading: '6. Rules About Your Content',
    body: 'You are responsible for the accuracy and appropriateness of any content or feedback you submit to C-Mopol GH. Submitted content must not infringe upon third-party rights or breach any applicable laws.',
  },
  {
    heading: '7. Our Rights to Use Your Content',
    body: 'By submitting feedback or content to C-Mopol GH, you grant us a non-exclusive license to use, reproduce, and display it in connection with operating and improving our storefront.',
  },
  {
    heading: '8. Use of Website & Mobile Experience',
    body: 'You may use the C-Mopol GH web application for personal or legitimate business purchasing. Any unauthorized access, automated scraping, or interference with our platform is strictly prohibited.',
  },
  {
    heading: '9. Copyright & Trademarks',
    body: 'All intellectual property rights in the C-Mopol GH storefront, branding, and software belong to C-Mopol GH or its licensors. Unauthorized use of our trademarks or intellectual property is prohibited.',
  },
  {
    heading: '10. Data Privacy',
    body: 'We collect and process personal data (such as your name, email address, phone number, and delivery addresses) strictly to fulfill orders, secure your sessions, and deliver requested notifications or newsletters in line with your account Preferences.',
  },
  {
    heading: '11. Due Diligence & Security Checks',
    body: 'We reserve the right to perform security, fraud-prevention, and verification checks on accounts and transactions to protect customers and maintain compliance with our policies.',
  },
  {
    heading: '12. Limitations & Exclusions of Liability',
    body: 'Our liability is limited to the maximum extent permitted by applicable law. While we strive for uninterrupted availability, we do not guarantee uninterrupted operation of the website at all times.',
  },
  {
    heading: '13. Indemnification & Breaches',
    body: 'You agree to indemnify C-Mopol GH against losses or liabilities arising from misuse of our storefront or breach of these policies. We reserve the right to suspend or permanently delete accounts that violate our terms.',
  },
  {
    heading: '14. Entire Agreement, Severability & Assignment',
    body: 'These policies together with our Terms of Service constitute the entire agreement between you and C-Mopol GH. If any provision is found unenforceable, the remaining provisions stay in effect. Failure to enforce any right does not constitute a waiver. We may assign our rights and obligations as permitted by law, and these policies do not confer rights upon third parties.',
  },
  {
    heading: '15. Law, Jurisdiction & Contact',
    body: 'These policies are governed by the laws of the Republic of Ghana, with disputes subject to the exclusive jurisdiction of the courts of Ghana. For inquiries or privacy requests, contact support@c-mopol-gh.com or call +233 598 225 284.',
  },
];

export const PrivacyPage = () => {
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
          {/* <div className="legal-page-kicker">C-MOPOL PRIVACY &amp; DATA</div> */}
          <h1 className="legal-page-title">Privacy Policy</h1>
          <p className="legal-page-lead">
            By using C-Mopol GH, you agree to the data privacy and platform practices outlined below. If you do not agree with any part of this policy, please refrain from using our platform.
          </p>

          <div className="legal-sections-stack">
            {PRIVACY_SECTIONS.map((sec) => (
              <section key={sec.heading} className="legal-section-block">
                <h2 className="legal-section-heading">{sec.heading}</h2>
                <p className="legal-section-text">{sec.body}</p>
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

export default PrivacyPage;
