import { PAGE_TITLE } from '@wtx/helper';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: `Privacy Policy - ${PAGE_TITLE}`,
  description: '',
};

const PrivacyPolicy = () => {
  return (
    <>
      <div className="mt-14">
        <title>Privacy Policy | World TradeX</title>
        <meta
          name="description"
          content="Review World TradeX's Privacy Policy covering data collection, usage, disclosures, and protection policies."
        />
      </div>

      <div className="container py-5">
        <h1 className="mb-4">Privacy Policy</h1>

        <p className="mb-4">
          World TradeX.com ("we," "us," or "our") recognizes the importance of
          privacy and confidentiality of personal information. This Privacy
          Policy applies to the collection, use, and disclosure of personal
          information in connection with the products and services offered by
          World TradeX.com through its B2B platform. This platform is intended
          for business use only.
        </p>

        <h2 className="mt-5 mb-3">1. Collection of Information</h2>
        <h5 className="mb-2">a. Information You Provide to Us</h5>
        <ul>
          <li>
            Contact details: name, address, phone number, email, job title,
            department
          </li>
          <li>
            Identity and business details: tax registration, business type,
            registration numbers, business license
          </li>
          <li>Seller-specific data: product listings, transaction history</li>
          <li>Buyer-specific data: preferences, product interests</li>
          <li>
            Influencer/blogger-related info: livestreams, social media handles,
            public posts/comments
          </li>
          <li>
            Payment data: bank accounts, billing/delivery info, card numbers,
            security codes
          </li>
          <li>
            Dispute resolution content, including health data (if consented)
          </li>
          <li>Publicly submitted content (e.g., reviews, listings)</li>
          <li>
            Device access: contacts, camera, photos, microphone (with
            permission)
          </li>
        </ul>

        <h5 className="mt-4 mb-2">b. Information Collected Automatically</h5>
        <ul>
          <li>Customer service interactions (email, chat, calls)</li>
          <li>Public user verification data</li>
          <li>
            Activity logs: transactions, specs, prices, delivery info, disputes
          </li>
          <li>Trade show/event data: business cards, contact info</li>
          <li>
            Technical info: IP address, device ID, browser, geolocation, usage
          </li>
          <li>Statistical data: sessions, page views, OS, device attributes</li>
        </ul>

        <h5 className="mt-4 mb-2">
          c. Information Received from Third Parties
        </h5>
        <ul>
          <li>Social login data: username, country, profile photo</li>
          <li>
            Verification services (e.g., Shufti Pro): company info, contact data
          </li>
          <li>External reviews and ratings</li>
        </ul>

        <h2 className="mt-5 mb-3">2. Use of Personal Information</h2>
        <ul>
          <li>Identity verification, KYC, AML checks</li>
          <li>Account registration and management</li>
          <li>Customer support and dispute resolution</li>
          <li>Facilitating buyer-seller interactions and payments</li>
          <li>Managing logistics, warehousing, and customs</li>
          <li>Security and fraud detection</li>
          <li>Personalized marketing and product suggestions</li>
          <li>Data analytics and machine learning (anonymized data)</li>
          <li>Compliance with law and system improvement</li>
        </ul>

        <h2 className="mt-5 mb-3">
          3. Disclosure or Sharing of Personal Information
        </h2>
        <ul>
          <li>
            <strong>Platform Users:</strong> For communication or completing
            transactions
          </li>
          <li>
            <strong>Third-Party Providers:</strong> WorldPay, GoX, Shufti Pro,
            Google, Meta, logistics, payment, cloud tools
          </li>
          <li>
            <strong>Legal Authorities:</strong> Law enforcement, regulators,
            legal consultants
          </li>
          <li>
            <strong>Corporate Events:</strong> Mergers, acquisitions, investors
          </li>
          <li>
            <strong>With Your Consent:</strong> As explicitly authorized by you
          </li>
          <li>Anonymized or aggregated data may be shared</li>
        </ul>

        <h2 className="mt-5 mb-3">4. Retention</h2>
        <p className="mb-4">
          We retain your data as long as necessary for operations, legal
          requirements, and dispute resolution. Afterwards, it is deleted or
          anonymized.
        </p>

        <h2 className="mt-5 mb-3">5. Cookies</h2>
        <ul>
          <li>
            <strong>Essential:</strong> Platform operation
          </li>
          <li>
            <strong>Analytics:</strong> Site performance and tracking (e.g.,
            Google Analytics)
          </li>
          <li>
            <strong>Personalization:</strong> Preferences, language, location
          </li>
          <li>
            <strong>Marketing:</strong> Ad targeting via platforms like Meta,
            Google
          </li>
        </ul>
        <p className="mb-2">
          You may manage cookies via browser settings or opt-out tools like:
        </p>
        <ul>
          <li>
            <a href="http://www.aboutads.info" target="_blank" rel="noreferrer">
              aboutads.info
            </a>
          </li>
          <li>
            <a
              href="http://www.youronlinechoices.com"
              target="_blank"
              rel="noreferrer"
            >
              youronlinechoices.com
            </a>
          </li>
          <li>
            <a
              href="http://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noreferrer"
            >
              Google Analytics Opt-out
            </a>
          </li>
        </ul>

        <h2 className="mt-5 mb-3">6. Minors</h2>
        <p className="mb-4">
          Our platform is not intended for users under 18. If we inadvertently
          collect such data, contact us at{' '}
          <strong>DataProtection@service.WorldtradeX.com</strong>.
        </p>

        <h2 className="mt-5 mb-3">7. Security Measures</h2>
        <ul>
          <li>SSL encryption</li>
          <li>Password and access control</li>
          <li>Secure data storage</li>
          <li>Routine security audits</li>
        </ul>
        <p className="mb-4">
          No system is foolproof. Use our platform at your own risk and log out
          after each session.
        </p>

        <h2 className="mt-5 mb-3">8. Changes to this Policy</h2>
        <p className="mb-4">
          We may update this Privacy Policy periodically. Updates will be posted
          here. Continued use implies agreement. Last updated date is shown at
          the top.
        </p>

        <h2 className="mt-5 mb-3">
          9. Visitors from the European Union (GDPR)
        </h2>
        <p className="mb-2">Data may be processed under:</p>
        <ul>
          <li>Contractual necessity</li>
          <li>Legal obligations</li>
          <li>Legitimate interests</li>
          <li>Consent</li>
        </ul>
        <p className="mb-2">EU users have rights to:</p>
        <ul>
          <li>Access, rectify, or delete data</li>
          <li>Object to or restrict processing</li>
          <li>Withdraw consent</li>
          <li>File a complaint with a supervisory authority</li>
        </ul>
        <p className="mb-4">
          International transfers follow lawful safeguards.
        </p>

        <h2 className="mt-5 mb-3">10. Contact Us</h2>
        <p className="mb-4">
          For inquiries or requests regarding your data, email us at{' '}
          <strong>tech@worldtradex.com</strong>.
        </p>

        <h2 className="mt-5 mb-3">11. Language</h2>
        <p className="mb-4">
          In case of discrepancies between translations, the English version
          shall prevail.
        </p>
      </div>
    </>
  );
};

export default PrivacyPolicy;
