'use client';
import { ShoppingCart, Store, Factory, Truck, Users } from 'lucide-react';
import { Reveal } from './Reveal';

const roles = [
  {
    icon: ShoppingCart,
    role: 'Buyers',
    body: 'Fund once. Track everything. Funds return automatically if anything fails to clear.',
    color: '#034189',
  },
  {
    icon: Store,
    role: 'Sellers',
    body: 'Get paid in your own currency, on your own rails, the moment milestones clear. No 90-day wait. No bounced wires. No chasing payment across time zones.',
    color: '#00C461',
  },
  {
    icon: Factory,
    role: 'Processors and packers',
    body: 'Buyers funded the order before production started. Raw materials, finished goods, freight — all paid out of one escrow on completion.',
    color: '#643AFF',
  },
  {
    icon: Truck,
    role: 'Logistics providers',
    body: 'Loads are pre-funded. Driver QR confirmation triggers payment. You move the freight; the platform releases the money.',
    color: '#FF6E4D',
  },
  {
    icon: Users,
    role: 'Migrant workers (via LaborX)',
    body: 'Every payment from your employer logged. Money received. Money in processing. Recent transactions. One transparent ledger you control.',
    color: '#FF5561',
  },
];

export function RolesSection() {
  return (
    <section className="py-14 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal className="max-w-2xl">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Built for every role in the chain.
          </h2>
        </Reveal>

        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {roles.map((r, i) => (
            <Reveal key={r.role} delay={i * 0.07}>
              <article className="h-full rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-card transition hover:-translate-y-1">
                <span
                  className="grid h-12 w-12 place-items-center rounded-xl text-white"
                  style={{ backgroundColor: r.color }}
                >
                  <r.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{r.role}</h3>
                <p className="mt-3 text-muted-foreground">{r.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
