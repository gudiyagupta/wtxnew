'use client';
import { useState, useRef } from 'react';
import { Check } from 'lucide-react';
import { Reveal } from './Reveal';

const trustItems = [
  'U.S.-regulated banking partner holding escrow',
  'KYC/KYB on every participant, with continuous AML, sanctions, and PEP screening',
  'Milestone-gated release via the Conditional Release Engine',
  'Virtual account references on every transaction',
  'Hash-anchored audit trail for every release',
  'Local-currency payouts on local rails across major corridors',
];

const getStartedCards = [
  {
    label: 'Buyers',
    action: 'Fund your first order',
    href: '/',
  },
  {
    label: 'Sellers, PPDs, Logistics Providers',
    action: 'Apply to join the network',
    href: '/user-selection?type=seller',
  },
  {
    label: 'Banks, payment processors, corridor partners',
    action: 'Partnership inquiry',
    href: '/contact-us',
  },
];

export function TrustWhySection() {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleBuyerClick(e: React.MouseEvent) {
    e.preventDefault();
    setShowTooltip(true);
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2000);
  }

  return (
    <>
      <section className="bg-navy py-14 lg:py-24 text-white">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal className="max-w-2xl">
            <h2 className="text-3xl font-bold sm:text-4xl">
              The trust layer behind every transaction.
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-12">
            {trustItems.map((t, i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="flex items-start gap-4 rounded-xl bg-white/5 p-5 ring-1 ring-white/10">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-green text-navy">
                    <Check className="h-4 w-4" />
                  </span>
                  <p className="text-white/85">{t}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <Reveal>
            <h2 className="text-3xl font-bold sm:text-4xl">
              Why this works
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Cross-border payments break because every layer was built for a
              different job. Consumer payment apps were built for buying coffee.
              Wire transfers were built for treasury operations. Crypto rails
              were built for speculation.
            </p>
            <p className="mt-4 text-lg text-muted-foreground">
              WTX built one layer that does the whole job — verification,
              escrow, milestone release, local-currency payout, audit trail —
              for one industry, on rails designed for it.
            </p>
            <p className="mt-6 text-xl font-semibold">
              That&apos;s not a payment processor with food clients.{' '}
              <span className="text-gradient-brand">
                That&apos;s payments infrastructure for the global food supply chain.
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      <section id="get-started" className="pb-14 lg:pb-28">
        <div className="mx-auto max-w-7xl px-6">
          <div className="rounded-3xl bg-primary px-5 py-10 text-center text-white sm:px-10 sm:py-14 lg:px-16">
            <Reveal>
              <h2 className="text-3xl font-bold sm:text-4xl">Get started</h2>
              <div className="mt-10 grid gap-6 text-left md:grid-cols-3">
                {getStartedCards.map((g) => (
                  <div
                    key={g.label}
                    className="flex flex-col justify-between rounded-2xl bg-white/10 p-6 ring-1 ring-white/15"
                  >
                    <p className="text-sm text-white/70">{g.label}</p>
                    {g.label === 'Buyers' ? (
                      <div className="relative mt-6 inline-block">
                        <button
                          onClick={handleBuyerClick}
                          className="cursor-pointer rounded-full bg-accent-green px-5 py-2.5 font-medium text-navy transition hover:brightness-110 outline-none focus:outline-none border-0"
                        >
                          {g.action} →
                        </button>
                        {showTooltip && (
                          <span className="absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-black shadow-lg ring-1 ring-white/15">
                            Coming soon!
                          </span>
                        )}
                      </div>
                    ) : (
                      <a
                        href={g.href}
                        className="mt-6 inline-block rounded-full bg-accent-green px-5 py-2.5 font-medium text-navy transition hover:brightness-110"
                      >
                        {g.action} →
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
          <p className="mt-10 text-center text-sm text-muted-foreground">
            World TradeX Payment App — payments infrastructure for global food
            chain.
          </p>
        </div>
      </section>
    </>
  );
}
