'use client';
import { motion } from "motion/react";
import { Users, Truck, Factory, Wallet, FileCheck2 } from "lucide-react";

const groups = [
  { icon: Wallet, accent: "var(--emerald)", who: "Buyers", body: "Funds never leave escrow until inspection, customs, and delivery clear. If goods don't match spec, funds return." },
  { icon: Users, accent: "var(--navy)", who: "Sellers", body: "Pre-verified buyers, locked-in pricing, automatic release on milestone clearance. No chasing payment across borders. No 90-day wait. No bounced wires." },
  { icon: Factory, accent: "var(--violet)", who: "Processors & Packers", body: "Raw materials arrive verified. The buyer funded the order before production started. No more 'the buyer ghosted us' on finished goods." },
  { icon: Truck, accent: "var(--coral)", who: "Logistics Providers", body: "Loads are pre-funded. Driver QR confirmation triggers payment. Tracking doesn't drop, so disputes don't happen." },
  { icon: FileCheck2, accent: "var(--rose)", who: "Everyone", body: "A documented, cryptographically anchored record of every step. Disputes get resolved on facts, not arguments." },
];

export default function Protections() {
  return (
    <section className="bg-surface py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="text-xs uppercase tracking-[0.2em] text-primary">What's protected</div>
          <h2 className="mt-3 text-balance text-4xl font-semibold text-ink md:text-5xl">
            For each side of the trade.
          </h2>
        </motion.div>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {groups.map((g, i) => {
            const Icon = g.icon;
            return (
              <motion.div
                key={g.who}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="group relative overflow-hidden rounded-3xl border border-border bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1"
                  style={{ background: g.accent }}
                />
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                  style={{ background: g.accent }}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-2xl text-ink">For {g.who}</h3>
                <p className="mt-3 text-base text-ink/65">{g.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
