'use client';
import { ShieldCheck, GitMerge, BadgeCheck, FileText } from 'lucide-react';
import { Reveal } from './Reveal';

const cards = [
  {
    icon: ShieldCheck,
    title: 'Escrow on U.S.-regulated rails',
    body: 'Funds move into escrow held at a U.S.-regulated banking partner. They sit against your specific order, with a virtual account reference tying every dollar to the trade it belongs to.',
    note: "WTX doesn't hold your money. A regulated bank does.",
  },
  {
    icon: GitMerge,
    title: 'Milestone-gated release',
    body: "Funds don't release because anyone asks. They release because the Conditional Release Engine confirms inspection, customs, and delivery have cleared.",
    note: 'If a milestone fails, funds return. Automatically.',
  },
  {
    icon: BadgeCheck,
    title: 'Verified participants only',
    body: 'Every buyer, seller, processor, and logistics provider clears KYC or KYB before funds move. Entity verification, UBO identification, continuous AML, sanctions, and PEP screening.',
    note: 'You pay a business whose identity and ownership are authenticated.',
  },
  {
    icon: FileText,
    title: 'A documented audit trail',
    body: 'Every payment carries a virtual account reference back to its specific purchase order. Every release is logged.',
    note: 'Every dispute starts with a defensible record.',
  },
];

const trustImg =
  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1400&q=80';

export function SafeSection() {
  return (
    <section id="safe" className="py-14 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-8 lg:gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="text-sm font-semibold uppercase tracking-widest text-accent-green">
              Safe
            </span>
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Every dollar tied to a trade, held by a regulated bank.
            </h2>
            <p className="mt-5 text-lg text-muted-foreground">
              The World TradeX Payment App is the payments layer underneath
              every WTX transaction, built so funds are safe at every step, from
              deposit to milestone-gated release.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="overflow-hidden rounded-2xl shadow-card">
              <img
                src={trustImg}
                alt="Secure global trade payments"
                width={1400}
                height={933}
                loading="lazy"
                className="w-full object-cover"
              />
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-16">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <article className="h-full rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-card transition hover:-translate-y-1">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary">
                  <c.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{c.title}</h3>
                <p className="mt-3 text-muted-foreground">{c.body}</p>
                <p className="mt-4 border-l-2 border-accent-green pl-3 font-medium text-foreground">
                  {c.note}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
