'use client';
import { VideoCard } from './VideoCard';

const VIDEOS = [
  'Creating Your Buyer Account',
  'Completing Buyer Verification',
  'Setting Up Your Wallet',
  'Posting Your First RFQ',
  'How to Read a Seller Storefront',
  'Comparing and Negotiating Quotes',
  'Funding Escrow and Why It Protects You',
  'Reading the Integrity Tracker',
  'How Connect Order Links Sub-Orders',
  'Confirming Delivery and Closing the Trade',
  'Understanding Your Digital Sellable Receipt',
];

export function WatchSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-accent-violet">
            Training Center · Full library
          </p>
          <h2 className="mt-3 text-3xl font-bold text-black md:text-4xl">
            Every walkthrough, in one place.
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Most run under three minutes. Captioned. Recorded by the same U.S. team that picks up
          the phone when you call.
        </p>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {VIDEOS.map((title, i) => (
          <VideoCard key={title} title={title} variant="tile" index={i} />
        ))}
      </div>
    </section>
  );
}
