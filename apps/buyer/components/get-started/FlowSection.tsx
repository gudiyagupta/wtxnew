'use client';
import {
  Banknote,
  ClipboardCheck,
  PackageSearch,
  Radar,
  Scale,
  ShieldCheck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { StepCard } from './StepCard';

export function FlowSection() {
  return (
    <section id="flow" className="relative bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-violet">
            The end-to-end flow
          </p>
          <h2 className="mt-3 text-3xl font-bold text-navy md:text-5xl">
            Eight steps.{' '}
            <span className="gradient-text-2">Most under three minutes.</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            Each step links to a Training Center walkthrough — captioned, recorded by the same U.S.
            team that answers your support calls.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <StepCard
            number={1}
            accent="primary"
            icon={<UserPlus className="h-5 w-5" />}
            title="Create your buyer account"
            videos={['Creating Your Buyer Account']}
            ctaLabel="Create account"
            ctaHref="/user-selection"
          >
            <p>Two minutes. Email, password, company name, country.</p>
          </StepCard>

          <StepCard
            number={2}
            accent="violet"
            icon={<ShieldCheck className="h-5 w-5" />}
            title="Complete verification (KYC/KYB)"
            videos={['Completing Buyer Verification']}
          >
            <p>
              Upload your business documents. Identify beneficial owners. Pass continuous AML,
              sanctions, and PEP screening — the same compliance stack regulated banks use.
            </p>
            <p>
              Most buyers complete verification within{' '}
              <strong className="text-navy">24–48 business hours.</strong> You'll receive a
              notification when your account is cleared to transact.
            </p>
          </StepCard>

          <StepCard
            number={3}
            accent="success"
            icon={<Wallet className="h-5 w-5" />}
            title="Set up your wallet"
            videos={['Setting Up Your Wallet']}
          >
            <p>
              Add your bank account by micro-deposit. Connect ACH, wire, or card as funding
              sources.
            </p>
            <p>
              You don't fund anything until you accept a quote — this step just connects the
              rails.
            </p>
          </StepCard>

          <StepCard
            number={4}
            accent="coral"
            icon={<PackageSearch className="h-5 w-5" />}
            title="Browse verified sellers, or post your first RFQ"
            videos={['Posting Your First RFQ', 'How to Read a Seller Storefront']}
          >
            <p>
              <strong className="text-navy">Browse</strong> — Search verified seller storefronts
              by product, region, certification, or volume capacity. View farm details,
              certifications, and the full product catalog.
            </p>
            <p>
              <strong className="text-navy">Post an RFQ</strong> — Describe what you need
              (product, volume, packaging, delivery window). AI matches your RFQ against the
              network's verified capacity in seconds.
            </p>
          </StepCard>

          <StepCard
            number={5}
            accent="rose"
            icon={<Scale className="h-5 w-5" />}
            title="Compare AI-matched quotes side-by-side"
            videos={['Comparing and Negotiating Quotes']}
          >
            <p>
              Quotes return with price, prep time, packaging, and attached documents.{' '}
              <strong className="text-navy">Accept</strong>,{' '}
              <strong className="text-navy">Reject</strong>, or send a{' '}
              <strong className="text-navy">Change Request</strong> — all in-app. No email chains.
              No WhatsApp threads.
            </p>
          </StepCard>

          <StepCard
            number={6}
            accent="primary"
            icon={<Banknote className="h-5 w-5" />}
            title="Accept and fund escrow"
            videos={['Funding Escrow and Why It Protects You']}
          >
            <p>
              When you accept, funds move from your wallet into escrow at our U.S.-regulated
              banking partner, tied to your specific PO.
            </p>
            <p>
              They don't move again until the{' '}
              <strong className="text-navy">Conditional Release Engine</strong> confirms delivery
              cleared.
            </p>
          </StepCard>

          <StepCard
            number={7}
            accent="violet"
            icon={<Radar className="h-5 w-5" />}
            title="Track the trade end-to-end"
            videos={['Reading the Integrity Tracker', 'How Connect Order Links Sub-Orders']}
          >
            <p>You'll see, in real time:</p>
            <ul className="ml-4 list-disc space-y-1">
              <li>The seller's prep and packaging milestones</li>
              <li>
                Logistics pickup, transit, and handoffs on the{' '}
                <strong className="text-navy">Integrity Tracker</strong> — location, temperature,
                humidity
              </li>
            </ul>
          </StepCard>

          <StepCard
            number={8}
            accent="success"
            icon={<ClipboardCheck className="h-5 w-5" />}
            title="Inspect, clear, receive"
            videos={[
              'Confirming Delivery and Closing the Trade',
              'Understanding Your Digital Sellable Receipt',
            ]}
          >
            <p>When the shipment arrives:</p>
            <ul className="ml-4 list-disc space-y-1">
              <li>Inspection company verifies</li>
              <li>You confirm delivery via QR scan or NFC</li>
              <li>
                The Conditional Release Engine releases payment — split to farmer, freight, and
                inspector in one transaction
              </li>
            </ul>
            <p>
              You now hold the{' '}
              <strong className="text-navy">Digital Sellable Receipt</strong> — tamper-evident
              proof of trade.
            </p>
          </StepCard>
        </div>
      </div>
    </section>
  );
}
