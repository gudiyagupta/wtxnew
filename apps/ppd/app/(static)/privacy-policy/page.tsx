'use client'
import { PAGE_TITLE } from '@wtx/helper';
import Footer from 'apps/ppd/components/footer/footer';
import Header from 'apps/ppd/components/header/header';
import { Metadata } from 'next';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function PrivacyPolicyContent() {
  const searchParams = useSearchParams()
  const platform = searchParams?.get('platform')
  const [hide, setHide] = useState(false)

  useEffect(() => {
    setHide(platform === 'flutter')
  }, [platform])
  return (
    <>
     {!hide && <Header />}
      <div className="mt-14">
        <title>Privacy Policy | World TradeX</title>
        <meta
          name="description"
          content="Review World TradeX's Privacy Policy covering data collection, usage, disclosures, and protection policies."
        />
      </div>
      <div className="text-center">
        <h3>WORLD TRADEX, INC. PRIVACY POLICY</h3>
      </div>
      <div className="container py-5">
        <h1 className="mb-4">Privacy Policy</h1>

        <p className="mb-4">
          World TradeX, Inc. (“World TradeX,” “WTX,” “we,” “us,” or “our”)
          values the trust that farmers, buyers, suppliers, logistics providers,
          and other participants place in our platform. This Privacy Policy
          explains how we collect, use, share, retain, and protect personal
          information when you access or use the World TradeX trading platform,
          the PayX payment and settlement system, the GoX logistics and
          integrity layer, and any related websites, mobile applications, APIs,
          and services that reference this Policy (collectively, the
          “Services”). World TradeX operates an infrastructure layer for global
          agricultural commodity trade. Because our Services span identity
          verification, regulated financial transactions, cross-border
          logistics, and trade-compliance documentation, the personal and
          business information we process is sensitive. This Policy is designed
          to be transparent about those practices and to provide you with the
          rights and choices required by applicable laws, including the
          California Consumer Privacy Act, as amended by the California Privacy
          Rights Act (collectively, “CCPA/CPRA”), the EU and UK General Data
          Protection Regulation (“GDPR”), the Gramm-Leach-Bliley Act (“GLBA”),
          and Bank Secrecy Act / anti-money-laundering regulations (“BSA/AML”).
          By creating an account, accessing, or using the Services, you
          acknowledge that you have read this Privacy Policy. If you do not
          agree with our practices, please do not use the Services.
        </p>

        <h2 className="mt-5 mb-3">1. Scope of This Policy</h2>
        <p className="mb-2">
          This Policy applies to personal information processed by World TradeX,
          Inc. and its affiliates in connection with the Services, including
        </p>
        <ul>
          <li>
            World TradeX — the global trading platform that enables direct
            connection between agricultural producers, buyers, processors, and
            brokers.
          </li>
          <li>
            PayX — our integrated payment, escrow, and cross-border settlement
            engine, including KYC/KYB onboarding, transaction processing, and
            remittance.
          </li>
          <li>
            GoX — our logistics and integrity layer, including shipment
            tracking, condition monitoring, document management (e.g., Bills of
            Lading, phytosanitary certificates), and compliance workflows.
          </li>
          <li>
            Buyer, Seller, Inspector, and partner-facing applications,
            dashboards, and APIs that reference this Policy.
          </li>
        </ul>
        <p className="mb-3">
          This Policy does not apply to: (a) websites, services, or applications
          operated by third parties, including banking, identity verification,
          inspection, logistics carriers, and customs partners that have their
          own privacy policies; or (b) information that has been aggregated or
          de-identified such that it can no longer reasonably be associated with
          an identified or identifiable person.
        </p>
        <h2 className="mt-5 mb-3">2. Information We Collect</h2>
        <p className="mb-3">
          The categories and specific elements of personal information we
          collect depend on how you interact with the Services and the role in
          which you participate (e.g., buyer, seller, farmer, cooperative
          representative, inspector, logistics provider). We collect information
          from the following sources: (i) information you provide to us; (ii)
          information we collect automatically when you use the Services; and
          (iii) information we obtain from third parties, including identity
          verification, banking, sanctions-screening, and partner data
          providers.
        </p>

        <h5 className="mt-4 mb-3">2.1 Information You Provide</h5>
        <h6 className=" mb-3">Account and Registration Information</h6>
        <p className=" mb-3">
          When you register for the Services or apply to participate as a buyer,
          seller, or service provider, we collect identifiers and profile
          information, including: full legal name, username, password, email
          address, telephone number, postal/mailing address, country of
          residence, preferred language, and your role on the platform.
        </p>
        <h6 className=" mb-3">Business and Organization Information</h6>
        <p className=" mb-3">
          If you participate on behalf of an entity (e.g., a farm, cooperative,
          exporter, importer, distributor, broker, freight forwarder, or
          inspection company), we collect business information such as: legal
          entity name, trade name, organization type, place of establishment,
          registration and tax identification numbers (e.g., EIN, TIN, VAT,
          IEC), beneficial ownership information, import/export licenses, and
          the contact details of authorized representatives.
        </p>
        <h6 className=" mb-3">Identity Verification and KYC/KYB Data</h6>
        <p className=" mb-3">
          To comply with BSA/AML, FinCEN, and equivalent global obligations
          applicable to PayX, and to deter fraud, sanctions evasion, and money
          laundering, we collect (directly or through verification partners)
          identity documents and related data, including: government-issued ID
          (passport, national ID, driver’s license), date of birth, ID document
          number and expiration, document images, facial biometric data captured
          during liveness checks, selfie video or still frames, and the results
          of sanctions, politically exposed person (PEP), and adverse-media
          screening.
        </p>
        <h6 className=" mb-3">Financial and Payment Information</h6>
        <p className=" mb-3">
          In connection with PayX, we collect: bank account and routing numbers,
          payment card details (tokenized through our payment partners),
          micro-deposit verification responses, billing addresses, escrow
          balances, transaction amounts, payout instructions, currency,
          remittance corridors, foreign-exchange rates applied, and records of
          disputes, chargebacks, refunds, or claims.
        </p>
        <h6 className=" mb-3">Trade, Listing, and Commodity Information</h6>
        <p className=" mb-3">
          When you list, purchase, sample, or fulfill commodities on the
          platform, we collect: product type, variety, grade, origin, harvest or
          production date, quantity, pricing, Incoterms, contractual terms,
          sample-order details, and content you publish (e.g., listings, photos,
          certifications, marketing materials, messages, ratings, and reviews).
        </p>
        <h6 className=" mb-3">Logistics, Movement, and Integrity Data</h6>
        <p className=" mb-3">
          Through GoX we collect or generate: pickup, transit, and destination
          locations; warehouse and port identifiers; vessel and container
          numbers; shipment tracking telemetry; condition sensor data
          (temperature, humidity, shock, light); chain-of-custody events;
          uploaded shipping documents (Bill of Lading, packing list, certificate
          of origin); customs and brokerage data; and inspection reports from
          third-party inspection partners (e.g., SGS, Bureau Veritas, Intertek).
        </p>
        <h6 className=" mb-3">Geolocation Data</h6>
        <p className=" mb-3">
          With your consent or where necessary to provide the Services, we
          collect geolocation information, which may include precise
          geolocation, such as: GPS coordinates of registered farms or
          production facilities, warehouse and port locations, mobile device
          location during shipment scans, and approximate location derived from
          IP address.
        </p>
        <h6 className=" mb-3">Communications and Support</h6>
        <p className=" mb-3">
          When you contact us, use in-platform messaging, request mediation in a
          trade dispute, or interact with customer support, sales, or compliance
          teams, we collect the content of those communications, attachments,
          recordings (where lawful and disclosed at the time of the call), and
          metadata about the interaction.
        </p>
        <h6 className=" mb-3">Survey, Marketing, and Event Data</h6>
        <p className=" mb-3">
          If you participate in user research, events, trade shows, beta
          programs, or marketing campaigns operated by World TradeX or its
          partners, we collect the information you provide in that context,
          including responses, contact details, and event attendance records.
        </p>

        <h5 className="mt-4 mb-3">2.1 Information Collected Automatically</h5>
        <h6 className=" mb-3">Account and Registration Information</h6>

        <h6 className=" mb-3">Device and Connection Data</h6>
        <p className=" mb-3">
          When you access the Services we automatically collect technical data,
          including: IP address, device identifiers, mobile carrier, operating
          system and version, browser type and version, user agent, language and
          locale settings, time zone, screen resolution, hardware and software
          attributes, mobile network information, and crash and diagnostic logs.
        </p>
        <h6 className="mb-3">Usage and Activity Data</h6>
        <p className="mb-3">
          We log activity within the Services, including: pages and screens
          viewed, features used, search queries, listings viewed or saved, items
          added to inquiry or cart, sample and trade orders initiated, escrow
          milestones, API requests and responses, session timestamps, referring
          URLs, and click-stream data.
        </p>

        <h6 className="mb-3">Cookies, SDKs, and Similar Technologies</h6>
        <p className="mb-3">
          We and our service providers use cookies, web beacons, mobile SDKs,
          pixels, and similar technologies to operate the Services, authenticate
          sessions, remember preferences, measure performance, conduct
          analytics, protect against fraud, and (where permitted) personalize
          content. You can manage cookie preferences through the cookie banner
          in our web interface and through your browser or device settings.
          Refer to our Cookie Notice for additional detail.
        </p>

        <h6 className="mb-3">Inferences and AI-Generated Insights</h6>
        <p className="mb-3">
          World TradeX uses artificial intelligence and machine learning to
          power matching, pricing benchmarks, quality scoring, fraud detection,
          and risk modeling. As a result, we generate inferences and derived
          data, such as commodity preference profiles, predicted reliability
          scores for counterparties, and predicted compliance risk indicators.
        </p>
        <h5 className="mt-4 mb-2">2.3 Information from Third Parties</h5>
        <p className="mb-3">
          We obtain information about you from third parties, including:
        </p>
        <ul>
          <li>
            Identity verification, biometric, and document-authentication
            providers (e.g., Shufti Pro).
          </li>

          <li>
            Banking, payment processing, card-acquiring, and push-to-card
            partners (e.g., Stripe, Cross River Bank, and other licensed
            financial institutions).
          </li>

          <li>
            Sanctions, PEP, adverse-media, and watchlist-screening providers,
            including OFAC, UN, EU, and UK lists.
          </li>

          <li>
            Government and trade-compliance systems, including USDA (including
            ePhyto and APHIS), FDA (including Prior Notice), U.S. Customs and
            Border Protection, and equivalent agencies in other jurisdictions.
          </li>

          <li>
            Third-party inspection, surveyor, and certification organizations
            engaged with your authorization.
          </li>

          <li>
            Logistics carriers, freight forwarders, customs brokers, and port
            operators.
          </li>

          <li>Credit, fraud-prevention, and business-information providers.</li>

          <li>
            Publicly available sources, including business registries and
            authorized data aggregators.
          </li>

          <li>
            Partners, referrers, and joint-marketing collaborators who have your
            consent to share information with us.
          </li>
        </ul>
        <h2 className="mt-5 mb-3">3. How We Use Personal Information</h2>
        <p className="mb-2">
          We use personal information for the following purposes, each grounded
          in one or more lawful bases (such as performance of a contract,
          compliance with a legal obligation, legitimate interests, or your
          consent, as applicable).
        </p>
        <h6 className="mb-3">Provide and Operate the Services</h6>
        <p className="mb-3">
          To establish and maintain your account; provision access to World
          TradeX, PayX, and GoX; match buyers and sellers; facilitate listings,
          inquiries, sample orders, and full-shipment transactions; process and
          settle payments and escrow; route, track, and document shipments;
          manage trade documentation; and respond to support requests.
        </p>

        <h6 className="mb-3">
          Identity Verification, Fraud Prevention, and Security
        </h6>
        <p className="mb-3">
          To verify the identity of users and their authorized representatives;
          conduct KYC, KYB, and ongoing due diligence; screen against sanctions,
          PEP, and watchlists; detect, prevent, investigate, and respond to
          fraud, account takeover, unauthorized access, abuse, and other
          unlawful activity; monitor and improve the security of the Services;
          and authenticate access.
        </p>

        <h6 className="mb-3">
          Compliance with Legal and Regulatory Obligations
        </h6>
        <p className="mb-3">
          To comply with applicable laws and regulations, including BSA/AML,
          OFAC sanctions, GLBA, tax reporting, BSA/FinCEN recordkeeping, USDA
          and FDA import/export requirements, customs declarations, electronic
          phytosanitary certification, and lawful requests from regulators,
          courts, and law enforcement.
        </p>

        <h6 className="mb-3">Risk, Credit, and Pricing Models</h6>
        <p className="mb-3">
          To evaluate counterparty risk; calibrate PayX escrow and settlement
          conditions; generate aggregated commodity and market intelligence;
          benchmark pricing; and improve matching and routing logic across the
          platform.
        </p>

        <h6 className="mb-3">Communicate with You</h6>
        <p className="mb-3">
          To send transactional notifications (e.g., order status, escrow
          releases, document approvals, shipment events); deliver account,
          security, and policy notices; provide customer service; and, where
          permitted, send marketing communications about features, products, and
          events. You can opt out of marketing communications at any time as
          described below.
        </p>

        <h6 className="mb-3">Personalize and Improve the Services</h6>
        <p className="mb-3">
          To remember your preferences, surface relevant listings or
          counterparties, refine AI-driven matching, develop new features, run
          user research and A/B experiments, perform statistical analysis, and
          improve the overall quality and reliability of the Services.
        </p>

        <h6 className="mb-3">Disputes, Claims, and Insurance</h6>
        <p className="mb-3">
          To assist with the resolution of trade disputes, claims, refunds, and
          chargebacks; to support insurance claims by the party holding title to
          goods at the time of loss; and to maintain transaction records
          relevant to title-transfer events on the platform.
        </p>

        <h6 className="mb-3">Corporate Transactions</h6>
        <p className="mb-3">
          In connection with financing, mergers, acquisitions, divestitures,
          reorganizations, bankruptcy, or sale of all or a portion of our
          assets, we may use and disclose personal information consistent with
          this Policy.
        </p>
        <h2 className="mt-5 mb-3">4. How We Share Personal Information</h2>
        <p className="mb-2">
          World TradeX does not sell personal information for monetary
          consideration. We share personal information only as described below.
        </p>
        <h6 className="mb-3">With Other Platform Participants</h6>
        <p className="mb-3">
          To enable trade, we share certain account, business, listing,
          transaction, document, and shipment information with counterparties
          and other relevant participants — for example, sharing seller business
          and product information with prospective buyers, sharing shipment and
          customs information with logistics providers, and sharing inspection
          requests with engaged inspectors. We make commercially reasonable
          efforts to limit shared information to what is necessary for the
          relevant transaction. Other participants may act as independent or
          joint controllers of your information for purposes governed by their
          own privacy notices.
        </p>

        <h6 className="mb-3">With Service Providers and Processors</h6>
        <p className="mb-3">
          We share personal information with vendors that process information on
          our behalf under contractual confidentiality and data-protection
          obligations, including cloud infrastructure providers (e.g., AWS),
          payment and banking partners, identity verification and biometric
          providers, sanctions and screening providers, customer support and
          communications platforms, analytics and product-research providers,
          marketing and email-delivery providers, and professional advisors
          (legal, accounting, audit).
        </p>

        <h6 className="mb-3">With Banking, Payment, and Settlement Partners</h6>
        <p className="mb-3">
          PayX operates in cooperation with licensed financial institutions and
          payment processors. We share the information necessary to open and
          maintain payment accounts, verify ownership of bank accounts
          (including via micro-deposit flows), process card payments, originate
          ACH or wire transfers, deliver push-to-card payouts, and settle
          cross-border remittances.
        </p>

        <h6 className="mb-3">
          With Regulators, Authorities, and Compliance Bodies
        </h6>
        <p className="mb-3">
          We share personal information with government agencies, regulators,
          and authorities where required, including: USDA (ePhyto, APHIS, FSIS),
          FDA (including Prior Notice), U.S. Customs and Border Protection,
          FinCEN, OFAC, tax authorities, and equivalent foreign agencies. We
          respond to subpoenas, court orders, and other lawful legal process
          consistent with applicable law.
        </p>

        <h6 className="mb-3">
          With Inspection, Logistics, and Trade-Compliance Partners
        </h6>
        <p className="mb-3">
          We share information with third-party inspection providers (e.g., SGS,
          Bureau Veritas, Intertek), surveyors, customs brokers, freight
          forwarders, carriers, terminal operators, and certificate authorities
          to the extent necessary to coordinate inspections, transport, and
          trade documentation requested by you or your counterparty.
        </p>

        <h6 className="mb-3">In Connection with Corporate Transactions</h6>
        <p className="mb-3">
          In the event of a financing event, merger, acquisition, divestiture,
          reorganization, bankruptcy, or sale of assets, we may disclose
          personal information to the relevant parties and their advisors,
          subject to customary confidentiality protections, and we will require
          any successor entity to honor this Policy with respect to information
          collected prior to the transaction.
        </p>

        <h6 className="mb-3">To Protect Rights and Safety</h6>
        <p className="mb-3">
          We may disclose information when we believe in good faith that
          disclosure is necessary to enforce our Terms of Service, investigate
          or remedy violations, protect the rights, property, or safety of World
          TradeX, our users, or others, or address fraud, security, or technical
          issues.
        </p>

        <h6 className="mb-3">With Your Consent or At Your Direction</h6>
        <p className="mb-3">
          We share personal information with other third parties when you
          authorize us to do so or direct us to share, including authorized
          integrations and connectors that you choose to enable.
        </p>
        <h2 className="mt-5 mb-3">
          5. Blockchain, Trade Records, and Public Documentation
        </h2>
        <p className="mb-2">
          Certain trade records on the Services — including certificate hashes,
          document fingerprints, and transaction state — may be written to
          immutable ledgers used to verify document authenticity, chain of
          custody, and escrow release conditions. We use cryptographic hashes
          and tokenization techniques and do not write directly identifying
          personal information to public ledgers. However, you should be aware
          that records written to blockchain or other immutable systems
          generally cannot be modified or deleted, even if you later exercise
          your privacy rights. Where possible, we honor deletion requests by
          deleting underlying source data and severing linkages so that on-chain
          records can no longer be associated with you.
        </p>
        <h2 className="mt-5 mb-3">6. International Data Transfers</h2>
        <p className="mb-2">
          World TradeX is a global platform. Personal information may be
          transferred to, processed in, and stored in countries other than the
          country in which it was collected, including the United States, where
          our headquarters and primary infrastructure are located. These
          countries may have data-protection laws that differ from those in your
          country. When we transfer personal information from the European
          Economic Area, the United Kingdom, or Switzerland, we rely on lawful
          transfer mechanisms, including the Standard Contractual Clauses
          approved by the European Commission, the UK International Data
          Transfer Agreement or Addendum, and where applicable our
          self-certification under the EU-U.S. Data Privacy Framework and its UK
          Extension and Swiss-U.S. Data Privacy Framework. Where we rely on
          these frameworks, additional information about your rights is provided
          in Section 12.
        </p>
        <h2 className="mt-5 mb-3">7. Data Retention</h2>
        <p className="mb-2">
          We retain personal information for as long as necessary to provide the
          Services and for the additional periods required by law or by our
          legitimate business needs. Specific retention practices include:
        </p>
        <ul>
          <li>
            <strong>Transaction Records (PayX):</strong> Retained for at least
            seven (7) years to comply with BSA/AML, FinCEN, and tax
            recordkeeping obligations.
          </li>

          <li>
            <strong>KYC, KYB, and Identity Records:</strong> Retained for at
            least five (5) years following the end of the customer relationship,
            consistent with FinCEN guidance.
          </li>

          <li>
            <strong>Trade Documents:</strong> (e.g., Bills of Lading,
            phytosanitary certificates, customs filings) Retained for at least
            five (5) years to comply with USDA, CBP, and equivalent
            international requirements.
          </li>

          <li>
            <strong>Inactive Account Data:</strong> Accounts inactive for
            twenty-four (24) months may receive a deletion notice; underlying
            data is purged thirty (30) days after notice unless retention is
            required by law or a legal hold.
          </li>

          <li>
            <strong>System Logs:</strong> (application, access, audit) Retained
            for approximately twelve (12) months and purged automatically
            through lifecycle policies.
          </li>

          <li>
            <strong>Marketing and Communications Data:</strong> Retained until
            you opt out of marketing or delete your account, whichever occurs
            first.
          </li>
        </ul>
        <p className="mb-3">
          We may retain personal information for longer periods where required
          by law, where necessary to defend or pursue legal claims, or where
          subject to a regulatory or litigation hold.
        </p>

        <h2 className="mt-5 mb-3">8. Information Security</h2>
        <p className="mb-3">
          We maintain administrative, technical, and physical safeguards
          designed to protect personal information against unauthorized access,
          alteration, disclosure, and destruction. These safeguards include:
          encryption of data in transit (TLS) and at rest, key management on
          managed key services, role-based access control, multi-factor
          authentication for administrative access, network segmentation and
          firewalling, continuous logging and monitoring, vulnerability
          scanning, penetration testing, incident response procedures, and
          personnel training. Card data is handled in alignment with the Payment
          Card Industry Data Security Standard (PCI DSS) through our certified
          payment partners. No system can be guaranteed to be completely secure.
          If we become aware of a security incident affecting your personal
          information, we will notify you and the relevant authorities as
          required by law
        </p>
        <h2 className="mt-5 mb-3">9. Your Choices</h2>
        <h6 className="mb-3">Account Information</h6>
        <p className="mb-3">
          You can review and update much of your account information directly
          within the Services. If you need additional assistance, contact us
          using the details in Section 14.
        </p>

        <h6 className="mb-3">Marketing Communications</h6>
        <p className="mb-3">
          You may opt out of marketing emails by following the unsubscribe link
          in the email or by contacting us. You may opt out of marketing SMS by
          replying STOP. Transactional, security, and compliance messages are
          necessary to operate the Services and cannot be opted out of without
          closing your account.
        </p>

        <h6 className="mb-3">Cookies and Tracking</h6>
        <p className="mb-3">
          You can manage non-essential cookies through our cookie banner,
          browser, or device settings. World TradeX honors recognized opt-out
          preference signals (such as Global Privacy Control) where required by
          applicable law.
        </p>

        <h6 className="mb-3">Location Data</h6>
        <p className="mb-3">
          Where the Services request precise device location, you can grant or
          revoke permission through your device’s settings. Revoking permission
          may limit certain features (for example, mobile shipment scans).
        </p>
        <h2 className="mt-5 mb-3">10. Children’s Privacy</h2>
        <p className="mb-3">
          The Services are intended for use by businesses and adult
          professionals and are not directed to children under the age of 18. We
          do not knowingly collect personal information from individuals under
          18. If we become aware that we have collected information from a child
          without appropriate consent, we will take steps to delete it.
        </p>
        <h2 className="mt-5 mb-3">
          11. U.S. State Privacy Rights (CCPA/CPRA and Equivalents)
        </h2>
        <p className="mb-3">
          This section provides additional disclosures for residents of
          California, Colorado, Connecticut, Virginia, Utah, Texas, Oregon,
          Montana, and other U.S. states that grant consumer privacy rights, to
          the extent those laws apply
        </p>
        <h6 className="mb-3">
          Categories of Personal Information We Collect, Use, and Disclose
        </h6>
        <p className="mb-3">
          In the preceding twelve (12) months we have collected the following
          categories of personal information, as defined under CCPA/CPRA:
          identifiers; personal information described in Cal. Civ. Code §
          1798.80(e), including financial account information; characteristics
          of protected classifications (where users voluntarily provide them or
          where required for verification); commercial information, including
          transaction and listing history; internet or other electronic network
          activity; geolocation data (which may be precise); audio, electronic,
          visual, or similar information (including KYC document images and
          liveness video); professional or employment-related information;
          education information (if voluntarily provided); inferences drawn from
          the foregoing; and sensitive personal information, including
          government identifiers, account log-in credentials together with the
          means to access an account, financial account credentials, precise
          geolocation, and biometric information used for identity verification.
        </p>

        <h6 className="mb-3">Sensitive Personal Information</h6>
        <p className="mb-3">
          We use sensitive personal information only for purposes permitted
          under CCPA/CPRA, including providing the Services you have requested,
          verifying your identity, detecting and preventing fraud and security
          incidents, and complying with legal obligations. We do not use
          sensitive personal information for the purpose of inferring
          characteristics about you, and we do not sell or share sensitive
          personal information for cross-context behavioral advertising.
        </p>

        <h6 className="mb-3">Sources, Purposes, and Disclosures</h6>
        <p className="mb-3">
          The sources from which we collect each category, the business and
          commercial purposes for collection, and the categories of recipients
          to whom we disclose each category for a business purpose are described
          in Sections 2, 3, and 4 of this Policy.
        </p>

        <h6 className="mb-3">Sale or Sharing of Personal Information</h6>
        <p className="mb-3">
          World TradeX does not sell personal information for monetary
          consideration. We do not knowingly share personal information for
          purposes of cross-context behavioral advertising. We do not knowingly
          sell or share personal information of consumers under the age of
          sixteen (16).
        </p>

        <h6 className="mb-3">Your Rights</h6>
        <p className="mb-3">
          Depending on the state in which you reside, you may have certain
          privacy rights regarding your personal information, subject to
          applicable law.
        </p>
        <ul>
          <li>
            Know and access the categories and specific pieces of personal
            information we have collected about you.
          </li>

          <li>Request correction of inaccurate personal information.</li>

          <li>
            Request deletion of personal information, subject to legal and
            regulatory retention requirements (including BSA/AML, FinCEN, tax,
            and trade-documentation obligations).
          </li>

          <li>
            Request portability of personal information in a structured,
            commonly used format.
          </li>

          <li>
            Opt out of the sale or sharing of personal information (which we do
            not engage in for monetary consideration or cross-context behavioral
            advertising).
          </li>

          <li>
            Limit the use or disclosure of sensitive personal information, where
            applicable.
          </li>

          <li>Appeal a denial of a privacy request.</li>

          <li>
            Be free from unlawful discrimination for exercising your privacy
            rights.
          </li>
        </ul>
        <h6 className="mb-3">How to Exercise Your Rights</h6>
        <p className="mb-3">
          To submit a request, contact us using the details in Section 14 or use
          the in-app privacy request form (where available). You may also
          designate an authorized agent to submit a request on your behalf,
          subject to verification. For your protection, we will verify your
          identity before fulfilling a request, including by validating
          information already on file.
        </p>
        <h2 className="mt-5 mb-3">
          12. European Economic Area, United Kingdom, and Switzerland
        </h2>
        <p className="mb-3">
          If you are located in the EEA, UK, or Switzerland, the data controller
          for your personal information processed under this Policy is World
          TradeX, Inc., unless another World TradeX affiliate is identified as
          controller in a separate notice. Our legal bases for processing depend
          on the personal information concerned and the context, and include:
          performance of a contract; compliance with legal obligations;
          legitimate interests pursued by us or a third party (balanced against
          your interests and rights); protection of vital interests; performance
          of a task carried out in the public interest; and your consent, where
          applicable. Subject to applicable law, you have the right to: access
          your personal data; request rectification or erasure; restrict or
          object to processing; data portability; withdraw consent where
          processing is based on consent; and lodge a complaint with a
          supervisory authority (for example, the data protection authority in
          your country of residence). Where we transfer personal data outside
          the EEA, UK, or Switzerland, we rely on appropriate safeguards as
          described in Section 6
        </p>
        <h2 className="mt-5 mb-3">13. Changes to This Privacy Policy</h2>
        <p className="mb-3">
          We may update this Policy from time to time to reflect changes to our
          practices, the Services, or applicable law. The “Last Updated” date at
          the top of this Policy indicates when it was last revised. If we make
          material changes, we will provide additional notice through the
          Services or by email. Your continued use of the Services after the
          effective date of an updated Policy constitutes acceptance of the
          changes, except where additional consent is required by law
        </p>
        <h2 className="mt-5 mb-3">14. How to Contact Us</h2>
        <p className="mb-3">
          If you have questions, comments, or complaints about this Policy or
          our privacy practices, or if you would like to exercise your rights,
          you can contact us at:
        </p>
        <p className="mb-2">World TradeX, Inc</p>
        <p className="mb-3">
          Attn: Privacy Office / Data Protection Officer
          <br />
          One World Trade Center Suite 800
          <br />
          Long Beach, CA, 90831, United States
          <br />
          Email: privacy@worldtradex.com
          <br />
          EEA/UK Representative (if appointed): privacy@worldtradex.com
        </p>
      </div>
    </>
  );
};

// PrivacyPolicyContent reads useSearchParams(); keeping it under a Suspense
// boundary stops the whole page from opting out of prerendering into CSR.
function PrivacyPolicy() {
  return (
    <Suspense>
      <PrivacyPolicyContent />
    </Suspense>
  );
}

export default PrivacyPolicy;