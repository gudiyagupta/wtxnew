'use client'
import { PAGE_TITLE } from '@wtx/helper';
import Footer from 'apps/ppd/components/footer/footer';
import Header from 'apps/ppd/components/header/header';
import { Metadata } from 'next';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';


function TermsContent() {

  const searchParams = useSearchParams()
  const platform = searchParams.get('platform')
  const [hide, setHide] = useState(false)

  useEffect(() => {
    setHide(platform === 'flutter')
  }, [platform])

  return (
    <>
      {!hide && <Header />}
    <section className="mt-100">
      <div>
        <div className="container">
          <div className="text-center">
            <h3>WORLD TRADEX, INC. TERMS OF SERVICE</h3>
          </div>
          <div className="my-5"></div>
          <div>
            <p className="mb-3">
              These Terms of Service (the “Terms”) form a binding agreement
              between you and World TradeX, Inc. (“World TradeX,” “WTX,” “we,”
              “us,” or “our”), a Delaware corporation headquartered in
              California, and govern your access to and use of the World TradeX
              trading platform, the PayX payment and settlement system, the GoX
              logistics and integrity layer, and any related websites, mobile
              applications, dashboards, APIs, and services that reference these
              Terms (collectively, the “Services”).
              <br></br>
              <strong>
                PLEASE READ THESE TERMS CAREFULLY. SECTION 21 CONTAINS A BINDING
                ARBITRATION CLAUSE AND CLASS-ACTION WAIVER THAT AFFECT YOUR
                LEGAL RIGHTS. BY ACCESSING OR USING THE SERVICES, YOU AGREE TO
                THESE TERMS. IF YOU DO NOT AGREE, DO NOT ACCESS OR USE THE
                SERVICES
              </strong>
              <br></br>
              If you are entering into these Terms on behalf of a company,
              cooperative, partnership, or other entity, you represent that you
              have authority to bind that entity, and “you” refers both to you
              individually and to the entity
            </p>
            <h2 className="mt-5 mb-3">1. Definitions</h2>
            <p className="mb-2">
              In addition to terms defined elsewhere in this agreement, the
              following definitions apply:
            </p>
            <ul>
              <li>
                <strong>“Account”</strong> means your registered user profile on
                the Services.
              </li>

              <li>
                <strong>“Buyer”</strong> means a User that purchases or offers
                to purchase Commodities through the Services.
              </li>

              <li>
                <strong>“Commodities”</strong> means agricultural products,
                inputs, samples, and related goods listed or transacted through
                the Services.
              </li>

              <li>
                <strong>“Content”</strong> means data, text, images, video,
                certificates, documents, listings, messages, ratings, and other
                materials submitted to or through the Services.
              </li>

              <li>
                <strong>“GoX”</strong> means the World TradeX logistics,
                tracking, and integrity layer.
              </li>

              <li>
                <strong>“Inspector”</strong> means an accredited third-party
                inspection or certification organization participating in the
                Services.
              </li>

              <li>
                <strong>“Logistics Provider”</strong> means a carrier, freight
                forwarder, customs broker, warehouse, or other logistics
                participant on the Services.
              </li>

              <li>
                <strong>“Master Trade Agreement” or “MTA”</strong> means the
                standard transactional terms that govern each trade order
                between a Buyer and Seller on the Services, as referenced in
                Section 7.
              </li>

              <li>
                <strong>“PayX”</strong> means the World TradeX payment, escrow,
                and settlement engine, operated in cooperation with licensed
                financial institutions and payment partners.
              </li>

              <li>
                <strong>“Seller”</strong> means a User that lists, offers, or
                sells Commodities through the Services, including farmers,
                cooperatives, processors, exporters, and authorized
                representatives.
              </li>

              <li>
                <strong>“Services Fees”</strong> means the platform,
                transaction, payment processing, foreign exchange, escrow,
                logistics, inspection coordination, and other fees described in
                our published fee schedule or in the Account interface.
              </li>

              <li>
                <strong>“Transaction”</strong> means an order, sample request,
                sale, purchase, settlement, or related activity initiated
                through the Services.
              </li>

              <li>
                <strong>“User,” “you,” and “your”</strong> mean any individual
                or entity that accesses or uses the Services, including Buyers,
                Sellers, Inspectors, Logistics Providers, and other
                participants.
              </li>
            </ul>
            <h2 className="mt-5 mb-3">
              2. Acceptance, Modifications, and Additional Terms
            </h2>
            <p className="mb-2">
              These Terms are effective when you first access or use the
              Services or click “I Agree” (or a similar acceptance mechanism),
              whichever is earlier. We may modify these Terms from time to time.
              If we make material changes, we will provide notice through the
              Services or by email at least fifteen (15) days before the changes
              take effect, except where changes are required by law or relate to
              new features, in which case the change may be effective
              immediately. Your continued use of the Services after the
              effective date of a change constitutes acceptance. Certain
              features of the Services are subject to additional terms
              (“Additional Terms”), including without limitation the PayX User
              Agreement, the GoX Carrier Terms, the Inspector Portal Terms, the
              Master Trade Agreement, the Acceptable Use Policy, and the Privacy
              Policy. Additional Terms are incorporated into these Terms by
              reference. If there is a conflict between Additional Terms and
              these Terms, the Additional Terms control with respect to the
              relevant feature.
            </p>
            <h2 className="mt-5 mb-3">
              3. Eligibility and Account Registration
            </h2>
            <h6 className="mb-3">3.1 Eligibility</h6>
            <p className="mb-3">
              To use the Services, you must (a) be at least eighteen (18) years
              of age and have the legal capacity to enter into binding
              contracts; (b) be a legitimate business or authorized
              representative of one; (c) not be barred from receiving services
              under the laws of the United States or any other applicable
              jurisdiction; and (d) not appear on any U.S. or international
              sanctions, denied party, or restricted entity list.
            </p>
            <h6 className="mb-3">3.2 Registration</h6>
            <p className="mb-3">
              You agree to provide accurate, current, and complete information
              during registration and to keep it updated. You are responsible
              for safeguarding your Account credentials and for all activity
              that occurs under your Account. You must promptly notify us of any
              actual or suspected unauthorized use. We may suspend or terminate
              Accounts that contain false, stale, or unverifiable information.
            </p>
            <h6 className="mb-3">3.3 Identity Verification (KYC/KYB)</h6>
            <p className="mb-3">
              Because PayX is operated in cooperation with licensed financial
              institutions and is subject to Bank Secrecy Act /
              anti-money-laundering (“BSA/AML”) and Office of Foreign Assets
              Control (“OFAC”) requirements, you must complete identity
              verification (“KYC” for individuals and “KYB” for entities) before
              transacting. Verification may include providing government-issued
              identification, business registration documents, beneficial
              ownership disclosures, tax identifiers, bank account information,
              and completing biometric liveness checks. You authorize World
              TradeX and its verification partners to verify the information you
              provide, including by checking it against third-party and
              governmental databases and sanctions, politically exposed person,
              and watchlist sources. We may decline to verify, may limit your
              Account, and may suspend or terminate access at any time if
              verification cannot be completed or if we determine that continued
              service would create regulatory, fraud, or reputational risk.
            </p>
            <h6 className="mb-3">3.4 Business Accounts and Authorized Users</h6>
            <p className="mb-3">
              If you register on behalf of an entity, you are responsible for
              the actions of all authorized users you add to the Account, and
              you agree that those authorized users are bound by these Terms.
              You are responsible for assigning appropriate roles and
              permissions and for promptly removing access for individuals who
              are no longer authorized.
            </p>
            <h2 className="mt-5 mb-3">4. Description of the Services</h2>
            <p className="mb-3">
              World TradeX is an infrastructure layer for global agricultural
              commodity trade. The Services include three interconnected
              components:
            </p>
            <h6 className="mb-3">4.1 World TradeX (Trading Platform)</h6>
            <p className="mb-3">
              The trading platform connects Buyers and Sellers, supports the
              listing and discovery of Commodities, facilitates communication
              and negotiation, and creates and records Transactions.
            </p>
            <h6 className="mb-3">4.2 PayX (Payments and Settlement)</h6>
            <p className="mb-3">
              PayX enables Buyers to fund Transactions and Sellers to receive
              proceeds, including through card acquiring, ACH, push-to-card
              payouts, wire transfers, and cross-border remittance. PayX may
              hold funds in escrow and release funds based on the conditional
              milestones described in Section 8.
            </p>
            <h6 className="mb-3">4.3 GoX (Logistics and Integrity)</h6>
            <p className="mb-3">
              GoX provides shipment tracking, condition monitoring, document
              capture (including Bills of Lading, packing lists, certificates of
              origin, and customs filings), inspection coordination, and
              chain-of-custody recordkeeping. GoX may be used either with World
              TradeX-coordinated Logistics Providers or as a record layer over
              third-party carriers.
            </p>
            <h6 className="mb-3">
              4.4 No Investment, Brokerage, or Legal Advice
            </h6>
            <p className="mb-3">
              The Services do not provide investment, brokerage, banking, legal,
              customs, tax, insurance, or trade-compliance advice. Information
              presented on the Services, including pricing benchmarks, market
              data, AI-generated matches, and risk scores, is informational only
              and does not constitute a recommendation.
            </p>
            <h2 className="mt-5 mb-3">5. Marketplace Facilitator Model</h2>
            <p className="mb-3">
              <strong>
                WORLD TRADEX IS A TECHNOLOGY PLATFORM AND MARKETPLACE
                FACILITATOR. WORLD TRADEX IS NOT A PARTY TO THE UNDERLYING TRADE
                BETWEEN A BUYER AND A SELLER, AND THE FOLLOWING PROVISIONS APPLY
                TO EVERY TRANSACTION
              </strong>
            </p>
            <ul>
              <li>
                World TradeX does not take title to any Commodity at any point
                in the Transaction lifecycle.
              </li>

              <li>
                World TradeX is not the seller, buyer, importer of record,
                exporter of record, consignor, consignee, shipper, carrier,
                customs broker, or insurer of any Commodity.
              </li>

              <li>
                World TradeX does not bear freight risk, cargo loss risk,
                counterparty credit risk, or product liability for Commodities
                listed or transacted through the Services.
              </li>

              <li>
                Risk and title pass between the Buyer and Seller in accordance
                with the Incoterms or other delivery terms they agree in their
                Transaction documents; the upload of a Bill of Lading and the
                conditional release of PayX escrow create a record of the
                title-transfer event but do not by themselves shift legal title.
              </li>

              <li>
                World TradeX provides Transaction records (including listings,
                communications, documents, inspection status, and payment
                milestones), but does not adjudicate, arbitrate, or guarantee
                the outcome of disputes between Users beyond the platform-level
                processes described in Section 10.
              </li>
            </ul>
            <p className="mb-3">
              World TradeX’s responsibilities are limited to the operation of
              the Services, the security and availability of the platform
              infrastructure, the accuracy of the platform-generated matching
              and routing logic, the integrity of payment facilitation through
              PayX (within the limits imposed by our financial partners), and
              other obligations expressly stated in these Terms.
            </p>
            <h2 className="mt-5 mb-3">
              6. Listings, User Content, and Conduct
            </h2>
            <h6 className="mb-3">6.1 Accuracy of Listings</h6>
            <p className="mb-3">
              Sellers are solely responsible for the accuracy, completeness, and
              legality of their listings, including descriptions, grade, origin,
              certifications, photographs, available quantity, pricing, and
              delivery terms. You may not list Commodities you do not have the
              right to sell or that you cannot lawfully deliver to the intended
              destination.
            </p>
            <h6 className="mb-3">6.2 User Content License</h6>
            <p className="mb-3">
              By submitting Content to the Services, you grant World TradeX a
              worldwide, royalty-free, sublicensable, transferable,
              non-exclusive license to host, store, copy, transmit, display,
              publish, modify (for formatting and technical purposes), and use
              the Content for the purposes of operating, improving, marketing,
              and securing the Services and for complying with legal
              obligations. You retain ownership of your Content. You represent
              and warrant that you have all rights necessary to grant the
              foregoing license and that the Content does not infringe any third
              party’s rights or violate applicable law.
            </p>
            <h6 className="mb-3">6.3 Acceptable Use</h6>
            <p className="mb-3">
              You agree not to, and not to permit any third party to:
            </p>
            <ul>
              <li>
                List, transact in, or facilitate trade in Commodities that are
                prohibited, restricted, sanctioned, or that you are not
                authorized to trade in any relevant jurisdiction.
              </li>

              <li>
                Engage in fraud, misrepresentation, double-listing, price
                manipulation, fictitious orders, or wash trading.
              </li>

              <li>
                Use the Services to launder proceeds, evade sanctions or export
                controls, or finance terrorism or other unlawful activity.
              </li>

              <li>
                Solicit Users to move payment, communications, or fulfillment
                off-platform to avoid Services Fees, escrow protections, or
                compliance controls.
              </li>

              <li>
                Upload counterfeit certificates, forged Bills of Lading,
                falsified inspection results, or misleading certifications.
              </li>

              <li>
                Introduce malware, conduct denial-of-service attacks, attempt
                unauthorized access, scrape the Services without our written
                consent, or reverse engineer the Services except to the extent
                permitted by applicable law.
              </li>

              <li>
                Interfere with another User’s use of the Services, harass other
                Users, or post defamatory, discriminatory, or unlawful content.
              </li>

              <li>
                Use the Services to make any decision that has a legal or
                similarly significant effect about an individual based solely on
                automated processing, except where the User itself is the data
                controller and has independently obtained the required consents.
              </li>
            </ul>
            <p className="mb-3">
              We may investigate suspected violations and may take enforcement
              action, including warning, suspension, termination, withholding of
              funds pending review, reporting to authorities, and pursuit of
              civil or criminal remedies.
            </p>
            <h6 className="mb-3">6.4 Off-Platform Activity</h6>
            <p className="mb-3">
              Once a counterparty relationship has been initiated through the
              Services, you may not circumvent the Services by moving the
              Transaction, payment, communications, or fulfillment off-platform
              for the purpose of avoiding Services Fees or compliance controls.
              We may, at our discretion, treat off-platform activity initiated
              through Users introduced via the Services as a Transaction for
              purposes of fee calculation and Acceptable Use enforcement.
            </p>
            <h2 className="mt-5 mb-3">
              7. Transactions and the Master Trade Agreement
            </h2>
            <p className="mb-3">
              Each accepted order between a Buyer and Seller forms a separate,
              binding sale contract directly between the Buyer and the Seller
              (the “Master Trade Agreement” or “MTA”). The MTA incorporates
              these Terms and the standard transactional terms published on the
              Services, including:
            </p>
            <ul>
              <li>
                Incoterms election (e.g., FOB, CIF, DAP) and the corresponding
                allocation of risk, title, freight, insurance, and customs
                responsibility.
              </li>

              <li>
                Commodity description, grade or specification, quantity, price,
                currency, and tolerances.
              </li>

              <li>Inspection rights, sampling, and acceptance procedures.</li>

              <li>
                Payment terms via PayX, including the escrow milestones
                described in Section 8.
              </li>

              <li>
                Dispute resolution between the Buyer and the Seller as described
                in Section 10.
              </li>
            </ul>
            <p className="mb-3">
              Buyers and Sellers may agree to additional or modified terms in
              writing through the Services. Any such modifications apply only
              between the Buyer and Seller and do not alter World TradeX’s
              rights or obligations under these Terms.
            </p>
            <h2 className="mt-5 mb-3">8. PayX Payments, Escrow, and Fees</h2>
            <h6 className="mb-3">8.1 Payment Methods</h6>
            <p className="mb-3">
              PayX supports Buyer funding through card networks, ACH, wire
              transfer, and other rails enabled from time to time. PayX
              disburses funds to Sellers through ACH, push-to-card, wire
              transfer, and supported cross-border remittance corridors.
              Available methods, limits, processing times, and supported
              currencies are described in the Account interface and in our
              published fee schedule.
            </p>
            <h6 className="mb-3">8.2 PayX Provider Relationships</h6>
            <p className="mb-3">
              PayX is operated in cooperation with licensed banking and payment
              partners (the “PayX Providers”). PayX Providers hold and move
              funds in accordance with their own terms, which are presented to
              you during onboarding and may be amended from time to time. Card
              transactions are processed in accordance with Payment Card
              Industry Data Security Standard (PCI DSS) requirements through
              certified payment processors.
            </p>
            <h6 className="mb-3">8.3 Escrow and Conditional Release</h6>
            <p className="mb-3">
              Where the Transaction is structured as an escrowed sale, Buyer
              funds are received by PayX (or the relevant PayX Provider) and
              held until release conditions are satisfied. Standard release
              conditions include verification of: (a) the Buyer’s and Seller’s
              KYC/KYB status; (b) acceptance of the relevant inspection
              certificate or quality result, where applicable; (c) upload of the
              Bill of Lading or equivalent shipping document; (d) for
              international shipments, customs clearance and landed verification
              at the destination port; and (e) any other milestones specified in
              the Transaction. Buyers and Sellers acknowledge that release of
              escrow upon completion of these milestones reflects platform-level
              controls and does not constitute World TradeX’s independent
              verification of merchantability, fitness for purpose, or
              contractual performance.
            </p>
            <h6 className="mb-3">8.4 Refunds, Reversals, and Chargebacks</h6>
            <p className="mb-3">
              Refund, dispute, and chargeback procedures depend on the funding
              method and the rules of the relevant card network, bank, or rail.
              You agree to cooperate with World TradeX and the PayX Providers in
              investigating disputes and chargebacks, and you authorize us to
              hold, deduct, or reverse funds in your Account to satisfy
              chargebacks, fraud-related losses, or amounts you owe under these
              Terms.
            </p>
            <h6 className="mb-3">8.5 Fees and Taxes</h6>
            <p className="mb-3">
              You agree to pay all applicable Services Fees, payment processing
              fees, foreign exchange spreads, and other charges as described in
              our published fee schedule or in the Account interface at the time
              of the Transaction. Fees are inclusive of value-added tax only
              where stated. Each User is solely responsible for determining and
              remitting any taxes (including sales, use, value-added,
              withholding, and income taxes) that may apply to its activities on
              the Services, and for issuing any required invoices and tax
              documents to its counterparties.
            </p>
            <h6 className="mb-3">8.6 Inactive Balances and Set-Off</h6>
            <p className="mb-3">
              If your Account has a positive balance that remains inactive for
              an extended period, we may attempt to return the funds in
              accordance with applicable unclaimed property laws. We may set off
              amounts you owe us, our affiliates, or PayX Providers (including
              unpaid fees, chargebacks, indemnification obligations, or
              judgments) against any balance held in your Account.
            </p>
            <h2 className="mt-5 mb-3">
              9. GoX Logistics, Inspections, and Trade Documents
            </h2>
            <h6 className="mb-3">9.1 Logistics Coordination</h6>
            <p className="mb-3">
              GoX enables you to request and coordinate Logistics Providers for
              pickup, transport, warehousing, and delivery. Logistics Providers
              are independent third parties and operate under their own
              contracts, tariffs, and insurance. GoX surfaces information about
              Logistics Providers (including FMCSA, DOT, and equivalent
              registrations where applicable), but World TradeX does not
              guarantee any Logistics Provider’s performance, schedule,
              compliance status, or financial condition.
            </p>
            <h6 className="mb-3">9.2 Inspections</h6>
            <p className="mb-3">
              The Services support one-button inspection requests to accredited
              Inspectors. Inspections may be coordinated through API-connected
              Inspectors or via the Inspector Portal. The Inspector contracts
              directly with the User that engages it (typically the Buyer), and
              the Inspector is solely responsible for the conduct, timing,
              methodology, and results of the inspection. World TradeX records
              and transmits inspection results within the Services but does not
              endorse, audit, or warrant any inspection outcome.
            </p>
            <h6 className="mb-3">9.3 Trade Documents and Certifications</h6>
            <p className="mb-3">
              GoX captures and transmits trade-compliance documents, including
              Bills of Lading, packing lists, certificates of origin,
              phytosanitary certificates, and customs declarations. The User
              issuing or providing each document is solely responsible for its
              accuracy, completeness, validity, and timely lodging with the
              relevant authority. World TradeX may, where supported, integrate
              with government systems such as USDA ePhyto, APHIS, FSIS, FDA
              Prior Notice, and U.S. Customs and Border Protection, but does not
              act as the importer of record, exporter of record, filer, or
              customs broker.
            </p>
            <h6 className="mb-3">9.4 Blockchain and Document Integrity</h6>
            <p className="mb-3">
              Certain trade records and document hashes may be written to
              immutable ledgers to support document authenticity, chain of
              custody, and conditional escrow release. Users acknowledge that
              records written to such ledgers generally cannot be modified or
              deleted and that the cryptographic integrity of a record does not,
              by itself, guarantee the underlying truth of the document.
            </p>
            <h2 className="mt-5 mb-3">10. Disputes Between Users</h2>
            <h6 className="mb-3">10.1 Direct Resolution</h6>
            <p className="mb-3">
              Buyers and Sellers are expected to resolve disputes about quality,
              quantity, delivery, or other Transaction performance directly
              through the Services’ in-app dispute workflow. While a dispute is
              open, the affected escrow funds will be held.
            </p>
            <h6 className="mb-3">10.2 Platform Escalation</h6>
            <p className="mb-3">
              If the parties cannot resolve a dispute within the timeframe shown
              in the dispute interface, the dispute may be escalated to World
              TradeX administrators for a non-binding facilitation. World TradeX
              administrators may review submitted evidence (listings,
              communications, documents, inspection results, sensor data, and
              shipment records), request additional information, and propose a
              resolution. Any proposed resolution by World TradeX is provided as
              a facilitation only and does not constitute legal advice,
              arbitration award, or adjudication; the underlying contractual
              rights of the Buyer and Seller are determined by the MTA and
              applicable law.
            </p>
            <h6 className="mb-3">10.3 Dispute Window</h6>
            <p className="mb-3">
              Disputes must be raised before the dispute deadline displayed in
              the Transaction interface. Disputes raised after the deadline may
              be reviewed at our discretion but are not eligible for escrow
              holds or platform facilitation.
            </p>
            <h6 className="mb-3">
              10.4 Claims Against Carriers, Inspectors, and Other Third Parties
            </h6>
            <p className="mb-3">
              Claims for cargo damage, loss, delay, mis-delivery, or inspection
              error are subject to the contracts and laws governing the relevant
              carrier, freight forwarder, Inspector, or insurer. World TradeX
              may, where requested, provide Transaction records to support such
              claims but is not a party to and does not adjudicate those claims.
            </p>
            <h2 className="mt-5 mb-3">
              11. Trade Compliance, Sanctions, and Export Controls
            </h2>
            <p className="mb-3">
              You represent, warrant, and covenant on a continuing basis that:
            </p>
            <ul>
              <li>
                You hold all licenses, permits, registrations, and
                authorizations required to list, sell, purchase, import, export,
                transport, store, or otherwise deal in the relevant Commodities,
                including USDA, APHIS, FSIS, FDA (and Prior Notice where
                applicable), CBP, PACA (for produce), and equivalent foreign
                authorities.
              </li>

              <li>
                You are responsible for compliance with all applicable sanitary
                and phytosanitary measures, food-safety regulations,
                traceability requirements, organic and other certification
                regimes, and animal- and plant-health requirements.
              </li>

              <li>
                You are not, and your beneficial owners and principal authorized
                users are not, on any U.S. sanctions list (including OFAC SDN),
                the U.S. Commerce Department’s Denied Persons or Entity List,
                the U.S. State Department’s debarred parties list, or any
                equivalent international list.
              </li>

              <li>
                You will not use the Services to engage in transactions
                involving sanctioned jurisdictions, sanctioned persons,
                prohibited end-uses, or dual-use items requiring an export
                license you have not obtained.
              </li>

              <li>
                You will comply with all anti-corruption laws, including the
                U.S. Foreign Corrupt Practices Act and the U.K. Bribery Act, and
                will not offer or accept improper payments in connection with
                the Services.
              </li>
            </ul>
            <p className="mb-3">
              We may screen Users, counterparties, and Transactions against
              sanctions, denied-party, and watchlist sources and may decline,
              hold, reverse, or report Transactions where we identify a
              potential violation. You agree to provide promptly any information
              we reasonably request to perform compliance checks.
            </p>
            <h2 className="mt-5 mb-3">12. Intellectual Property</h2>
            <h6 className="mb-3">12.1 Our Intellectual Property</h6>
            <p className="mb-3">
              World TradeX, PayX, GoX, the Services, their look and feel,
              software, algorithms, data models, analytics, documentation, and
              the names “World TradeX,” “PayX,” “GoX,” and related logos are the
              intellectual property of World TradeX and its licensors and are
              protected by copyright, trademark, patent, trade secret, and other
              laws. No rights are granted to you except as expressly stated in
              these Terms.
            </p>
            <h6 className="mb-3">12.2 Limited License to Use the Services</h6>
            <p className="mb-3">
              Subject to your compliance with these Terms, we grant you a
              limited, revocable, non-exclusive, non-transferable,
              non-sublicensable license to access and use the Services for your
              internal business purposes. You may not copy, modify, distribute,
              sell, lease, sublicense, or create derivative works based on the
              Services, except as expressly permitted in writing by us.
            </p>
            <h6 className="mb-3">12.3 Feedback</h6>
            <p className="mb-3">
              If you provide suggestions, ideas, or feedback about the Services
              (“Feedback”), you grant us a perpetual, irrevocable, worldwide,
              royalty-free, sublicensable, transferable license to use the
              Feedback for any purpose without compensation to you.
            </p>
            <h6 className="mb-3">12.4 DMCA / Copyright Claims</h6>
            <p className="mb-3">
              If you believe that Content on the Services infringes your
              copyright, you may submit a notice to our designated agent under
              the U.S. Digital Millennium Copyright Act. Our DMCA notice address
              and counter-notice procedures are published in the Help Center.
            </p>
            <h2 className="mt-5 mb-3">13. Confidentiality</h2>
            <p className="mb-3">
              Each User may receive information that is non-public, proprietary,
              or sensitive (including counterparty identities, pricing, volumes,
              supplier and buyer lists, sample formulations, inspection results,
              and platform analytics). You agree to use such information only to
              perform Transactions through the Services and to protect it with
              at least the same degree of care you use to protect your own
              confidential information of similar importance, and in any event
              no less than reasonable care. This obligation does not apply to
              information that is or becomes publicly available without breach,
              was independently developed, was rightfully received from a third
              party without confidentiality obligations, or is required to be
              disclosed by law (in which case you will, to the extent permitted,
              give us prompt notice and reasonable cooperation).
            </p>
            <h2 className="mt-5 mb-3">14. Privacy</h2>
            <p className="mb-3">
              Our collection, use, and disclosure of personal information is
              described in our Privacy Policy, which is incorporated by
              reference. You are responsible for providing all notices to, and
              obtaining all consents from, individuals whose personal
              information you upload to or process through the Services, and for
              complying with applicable data protection laws when you act as a
              data controller of personal information that you make available to
              other Users.
            </p>
            <h2 className="mt-5 mb-3">15. Beta and Pre-Release Features</h2>
            <p className="mb-3">
              We may make beta, pilot, or pre-release features available to
              selected Users (“Beta Features”). Beta Features are provided “as
              is,” may be discontinued at any time, and may be subject to
              additional terms presented at the time of access. World TradeX
              makes no representations or warranties of any kind regarding Beta
              Features, and Beta Features are excluded from any service-level
              commitments.
            </p>
            <h2 className="mt-5 mb-3">16. Third-Party Services and Links</h2>
            <p className="mb-3">
              The Services may interoperate with or link to third-party
              services, including banking and payment partners, identity
              verification providers, sanctions-screening providers, government
              systems (USDA, FDA, CBP, and equivalent foreign agencies),
              inspection providers, Logistics Providers, and insurers. Those
              third parties are independent contractors and their services are
              governed by their own terms and policies. World TradeX does not
              control and is not responsible for third-party services.
            </p>
            <h2 className="mt-5 mb-3">17. Disclaimers</h2>
            <p className=" mb-3">
              <strong>
                THE SERVICES, INCLUDING ALL CONTENT, MATCHING, RECOMMENDATIONS,
                PRICING BENCHMARKS, RISK SCORES, INSPECTION RESULTS, SHIPMENT
                TRACKING, DOCUMENTS, AND OTHER MATERIALS, ARE PROVIDED “AS IS”
                AND “AS AVAILABLE.” TO THE FULLEST EXTENT PERMITTED BY LAW,
                WORLD TRADEX AND ITS AFFILIATES, SUPPLIERS, AND LICENSORS
                DISCLAIM ALL WARRANTIES, EXPRESS, IMPLIED, AND STATUTORY,
                INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
                PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, ACCURACY, QUIET
                ENJOYMENT, AND ANY WARRANTIES ARISING FROM A COURSE OF DEALING,
                COURSE OF PERFORMANCE, OR USAGE OF TRADE. WITHOUT LIMITING THE
                FOREGOING, WORLD TRADEX DOES NOT WARRANT THAT THE SERVICES WILL
                BE UNINTERRUPTED, ERROR-FREE, SECURE, OR FREE FROM MALICIOUS
                CODE; THAT MATCHING, ROUTING, OR RISK MODELS WILL PRODUCE ANY
                PARTICULAR RESULT; THAT COMMODITIES, COUNTERPARTIES, INSPECTORS,
                LOGISTICS PROVIDERS, OR ANY THIRD PARTY ENGAGED THROUGH THE
                SERVICES WILL PERFORM AS REPRESENTED; OR THAT TRADE-COMPLIANCE
                INFORMATION ON THE SERVICES IS COMPLETE OR CURRENT FOR YOUR
                PARTICULAR TRANSACTION.
              </strong>
              Some jurisdictions do not allow the disclaimer of certain
              warranties; in those jurisdictions, the foregoing disclaimers
              apply only to the maximum extent permitted by law.
            </p>
            <h2 className="mt-5 mb-3">18. Limitation of Liability</h2>
            <p className="mt-5 mb-3">
              <strong>
                TO THE FULLEST EXTENT PERMITTED BY LAW, WORLD TRADEX AND ITS
                AFFILIATES, OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, SUPPLIERS,
                AND LICENSORS WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
                CONSEQUENTIAL, SPECIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR FOR
                LOST PROFITS, LOST REVENUE, LOSS OF GOODWILL, LOSS OR CORRUPTION
                OF DATA, LOSS OF BUSINESS OPPORTUNITY, COST OF SUBSTITUTE GOODS
                OR SERVICES, CARGO LOSS OR DAMAGE, TRADE DEFAULT, OR
                COUNTERPARTY INSOLVENCY, IN EACH CASE WHETHER BASED IN CONTRACT,
                TORT (INCLUDING NEGLIGENCE), STRICT LIABILITY, OR ANY OTHER
                THEORY, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. THE
                AGGREGATE LIABILITY OF WORLD TRADEX AND ITS AFFILIATES ARISING
                OUT OF OR RELATING TO THESE TERMS OR THE SERVICES WILL NOT
                EXCEED THE GREATER OF (A) THE SERVICES FEES PAID OR PAYABLE BY
                YOU TO WORLD TRADEX FOR THE SERVICES IN THE TWELVE (12) MONTHS
                PRECEDING THE EVENT GIVING RISE TO THE CLAIM AND (B) ONE
                THOUSAND U.S. DOLLARS (US$1,000).
              </strong>
              Some jurisdictions do not allow the exclusion or limitation of
              certain damages; in those jurisdictions, our liability is limited
              to the maximum extent permitted by law. The limitations in this
              section are essential elements of the bargain between you and
              World TradeX and apply even if a limited remedy fails of its
              essential purpose.
            </p>
            <h2 className="mt-5 mb-3">19. Indemnification</h2>
            <p className="mb-3">
              You agree to defend, indemnify, and hold harmless World TradeX and
              its affiliates, and each of their respective officers, directors,
              employees, agents, suppliers, and licensors, from and against any
              claims, demands, investigations, actions, damages, fines,
              penalties, losses, liabilities, costs, and expenses (including
              reasonable attorneys’ fees and disbursements) arising out of or
              relating to: (a) your access to or use of the Services; (b) your
              Content; (c) your Transactions, including any Commodity you list,
              sell, purchase, transport, store, or process; (d) your breach of
              these Terms or any Additional Terms; (e) your violation of
              applicable law, including trade, sanctions, export, import, food
              safety, anti-corruption, data protection, and tax laws; or (f)
              your infringement or misappropriation of any third party’s rights.
              We may, at our option, assume the exclusive defense and control of
              any matter subject to indemnification, in which case you agree to
              cooperate with our defense.
            </p>
            <h2 className="mt-5 mb-3">20. Suspension and Termination</h2>

            <h6>20.1 By You</h6>
            <p>
              You may close your Account at any time through the Services,
              subject to completion of any pending Transactions, escrow holds,
              dispute resolutions, and post-relationship recordkeeping
              obligations.
            </p>

            <h6>20.2 By Us</h6>
            <p>
              We may suspend or terminate your Account or your access to all or
              any part of the Services at any time, with or without notice, if
              we believe in good faith that:
            </p>

            <ul>
              <li>
                You have violated these Terms, Additional Terms, or applicable
                law.
              </li>
              <li>
                Your continued use creates regulatory, fraud, security,
                reputational, or financial risk.
              </li>
              <li>
                We are required to do so by law or by our financial partners.
              </li>
              <li>The Services are being discontinued.</li>
            </ul>

            <p>
              We are not liable to you or any third party for any suspension or
              termination.
            </p>

            <h6>20.3 Effect of Termination</h6>
            <p>
              On termination, your right to access the Services ceases. Pending
              Transactions, escrow obligations, dispute processes, fees owed,
              indemnification obligations, confidentiality obligations, and any
              provisions that by their nature should survive will survive
              termination.
            </p>

            <p>
              We will retain personal information and Transaction records to the
              extent required by our Privacy Policy and applicable law
              (including BSA/AML and trade-document retention requirements).
            </p>
            <h2 className="mt-5 mb-3">
              21. Dispute Resolution; Arbitration; Class Waiver
            </h2>
            <p className="mb-3">
              <strong>
                THIS SECTION CONTAINS A BINDING ARBITRATION AGREEMENT AND
                CLASS-ACTION WAIVER THAT AFFECTS YOUR LEGAL RIGHTS. READ IT
                CAREFULLY.
              </strong>
            </p>
            <h6 className="mb-3">21.1 Informal Resolution</h6>
            <p className="mb-3">
              Before initiating a formal proceeding against World TradeX, you
              agree to attempt informal resolution by contacting us at
              legal@worldtradex.com with a written description of the dispute,
              the relief sought, and your contact information.
            </p>
            <h6 className="mb-3">21.2 Binding Arbitration</h6>
            <p className="mb-3">
              Except as expressly excluded below, any dispute, claim, or
              controversy arising out of or relating to these Terms or the
              Services that is not resolved informally will be resolved by
              binding arbitration.
            </p>
            <h6 className="mb-3">21.3 Class Action Waiver</h6>
            <p className="mb-3">
              <strong>
                YOU AND WORLD TRADEX AGREE THAT EACH PARTY MAY BRING CLAIMS
                AGAINST THE OTHER ONLY IN AN INDIVIDUAL CAPACITY, AND NOT AS A
                PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS, COLLECTIVE, OR
                REPRESENTATIVE PROCEEDING. THE ARBITRATOR MAY NOT CONSOLIDATE
                MORE THAN ONE PERSON’S CLAIMS AND MAY NOT OTHERWISE PRESIDE OVER
                ANY FORM OF A REPRESENTATIVE OR CLASS PROCEEDING.
              </strong>
            </p>
            <h6>21.4 Exceptions</h6>
            <p>
              Either party may bring an individual action in small-claims court
              for disputes within that court’s jurisdiction. Either party may
              seek injunctive or equitable relief in court to protect
              intellectual property rights, trade secrets, confidential
              information, or to address violations of Section 6 (Acceptable
              Use) or Section 11 (Trade Compliance). Nothing in this Section
              prevents a party from making a good-faith filing with any
              government agency.
            </p>
            <h6>21.5 Opt-Out</h6>
            <p>
              You may opt out of this arbitration agreement by sending a written
              notice to legal@worldtradex.com within thirty (30) days after
              first accepting these Terms. The notice must include your name,
              Account information, and a clear statement that you wish to opt
              out of arbitration. If you opt out, neither party will be bound by
              the arbitration provisions of this Section, but all other
              provisions of these Terms remain in effect.
            </p>
            <h2 className="mt-5 mb-3">22. Governing Law and Venue</h2>
            <p>
              These Terms are governed by the laws of the State of California,
              United States, without regard to its conflict-of-laws principles,
              and excluding the United Nations Convention on Contracts for the
              International Sale of Goods. For any dispute not subject to
              arbitration under Section 21, you and World TradeX submit to the
              exclusive jurisdiction of the state and federal courts located in
              [Insert County], California, and waive any objection to venue in
              those courts. The MTA between a Buyer and Seller may select
              different governing law and venue for disputes solely between
              Buyer and Seller.
            </p>
            <h2 className="mt-5 mb-3">23. General Provisions</h2>
            <h6>23.1 Entire Agreement</h6>
            <p>
              These Terms, together with the Additional Terms and any other
              agreements expressly incorporated by reference, constitute the
              entire agreement between you and World TradeX regarding the
              Services and supersede all prior or contemporaneous understandings
              on that subject.
            </p>
            <h6>23.2 Assignment</h6>
            <p>
              You may not assign or transfer these Terms or your Account without
              our prior written consent. We may assign these Terms in connection
              with a merger, acquisition, financing, reorganization, sale of
              assets, or by operation of law.
            </p>
            <h6>23.3 Severability</h6>
            <p>
              If any provision of these Terms is held unenforceable, that
              provision will be modified to the minimum extent necessary to make
              it enforceable, and the remaining provisions will remain in full
              force and effect.
            </p>
            <h6>23.4 No Waiver</h6>
            <p>
              Our failure to enforce any provision is not a waiver of our right
              to do so later.
            </p>
            <h6>23.5 Force Majeure</h6>
            <p>
              Neither party is liable for failure or delay in performance (other
              than payment obligations) caused by circumstances beyond its
              reasonable control, including acts of God, pandemics, war,
              terrorism, civil unrest, sanctions, embargoes, port closures,
              strikes, weather, infrastructure failures, third-party service
              outages, or governmental orders.
            </p>
            <h6>23.6 Relationship of the Parties</h6>
            <p>
              These Terms do not create any partnership, joint venture,
              employment, agency, or fiduciary relationship between the parties.
              Neither party has authority to bind the other except as expressly
              set forth in these Terms.
            </p>
            <h6>23.7 Electronic Communications and Signatures</h6>
            <p>
              You consent to receive communications from us electronically,
              including through email and through notifications in the Services.
              Electronic signatures, click-through acceptances, and electronic
              records satisfy any legal requirement that an agreement be in
              writing or signed.
            </p>
            <h6>23.8 Export and U.S. Government Rights</h6>
            <p>
              The Services and any related software are subject to U.S.
              export-control laws and may not be exported or re-exported in
              violation of those laws. If the Services are used by or on behalf
              of the U.S. government, they are commercial computer software and
              documentation licensed with only those rights granted to all other
              Users under these Terms.
            </p>
            <h6>23.9 Notices</h6>
            <p>
              We may give notices to you through the Services or by email to the
              address on your Account. Notices to us must be sent to:
              legal@worldtradex.com, with a copy to World TradeX, Inc., Attn:
              Legal Department, One World Trade Center Suite 800, Long Beach,
              CA, 90831, United States.
            </p>
            <h2 className="mt-5 mb-3">24. Contact Information</h2>
            <p>If you have questions about these Terms, contact us at:</p>
            <p>
              World TradeX, Inc.
              <br />
              Attn: Legal Department
              <br />
              One World Trade Center Suite 800
              <br />
              Long Beach, CA, 90831, United States
              <br />
              Email: legal@worldtradex.com
            </p>
          </div>
        </div>
      </div>
    </section>
          {!hide && <Footer />}
    </>
  );
}

// TermsContent reads useSearchParams(); keeping it under a Suspense boundary
// stops the whole page from opting out of prerendering into CSR.
function Terms() {
  return (
    <Suspense>
      <TermsContent />
    </Suspense>
  );
}

export default Terms;