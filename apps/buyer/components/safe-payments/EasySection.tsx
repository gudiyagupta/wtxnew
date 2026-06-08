'use client';
import { Wallet, Lock, Split, Landmark } from 'lucide-react';
import { Reveal } from './Reveal';

const corridors = [
  { country: 'Brazil', rail: 'PIX', flag: '🇧🇷' },
  { country: 'India', rail: 'UPI / IMPS', flag: '🇮🇳' },
  { country: 'Mexico', rail: 'SPEI', flag: '🇲🇽' },
  { country: 'Philippines', rail: 'InstaPay', flag: '🇵🇭' },
  { country: 'Kenya', rail: 'PESALINK', flag: '🇰🇪' },
  { country: 'European Union', rail: 'SEPA', flag: '🇪🇺' },
];

const features = [
  {
    icon: Wallet,
    title: 'Fund your wallet however you fund anything else',
    body: 'ACH. Wire. Card. Move funds in, move them out, transfer wallet-to-wallet, withdraw to your bank.',
  },
  {
    icon: Lock,
    title: 'FX rates locked in. Up front.',
    body: 'You see the rate before you confirm the trade. No correspondent banks dipping in. No spread surprises three days later.',
  },
  {
    icon: Split,
    title: 'Split payouts in one transaction',
    body: 'One escrow. Multiple recipients. Farmer, freight provider, and processor each paid out of a single trade with separate ledger entries.',
  },
  {
    icon: Landmark,
    title: 'Bank accounts verified without third-party login screens',
    body: 'Add a U.S. bank account by micro-deposit. International accounts by IBAN or SWIFT validation. No surrendered banking credentials to a fourth party.',
  },
];

export function EasySection() {
  return (
    <section className="bg-secondary py-14 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="max-w-2xl">
          <span className="text-sm font-semibold uppercase tracking-widest text-accent-orange">
            Easy
          </span>
          <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
            Get paid in your own currency, on local rails.
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            No more &ldquo;wait for the wire to clear and pray about the
            FX.&rdquo; Local-currency payouts on local rails across major
            corridors, and growing.
          </p>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:mt-12">
            {corridors.map((c) => (
              <div
                key={c.country}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 sm:px-5 sm:py-4 shadow-card"
              >
                <span className="flex items-center gap-3 font-medium">
                  <span className="text-2xl">{c.flag}</span>
                  {c.country}
                </span>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  {c.rail}
                </span>
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 sm:px-5 sm:py-4 shadow-card">
              <span className="flex items-center gap-3 font-medium">
                <span className="text-2xl">🌍</span>
                More corridors
              </span>
              <span className="rounded-full bg-accent-green/15 px-3 py-1 text-sm font-semibold text-accent-green">
                Coming soon
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:mt-12">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <article className="flex h-full gap-4 rounded-2xl border border-border bg-card p-5 sm:gap-5 sm:p-7 shadow-card">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent-orange/15 text-accent-orange">
                  <f.icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{f.title}</h3>
                  <p className="mt-2 text-muted-foreground">{f.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
