'use client';

import { motion } from "motion/react";
import { X, Check } from "lucide-react";

export function WhySection() {
  return (
    <section className="bg-mist py-24" id="why">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-primary shadow-card">
            Why this works
          </span>
          <h2 className="mt-6 text-3xl font-bold text-ink sm:text-4xl text-balance">
            Every other system asks the parties to trust each other. WTX asks the
            system to enforce the trade.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            The trust isn't built between buyer and seller. It's built into the
            rails underneath them. That's why sourcing through WTX doesn't feel
            like a better version of the old system,{" "}
            <span className="font-semibold text-primary">
              it feels like a different system entirely.
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export function NotForEveryoneSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <div className="grid gap-6 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl border border-border bg-card p-9 shadow-card"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose/10 text-rose">
            <X className="h-6 w-6" />
          </div>
          <h3 className="mt-5 text-2xl font-bold text-ink">
            WTX isn't for every buyer.
          </h3>
          <p className="mt-4 text-muted-foreground">
            If "cheapest unit price, no questions asked, no documentation, no
            compliance" is your sourcing strategy, WTX is not your platform. You
            can find that elsewhere.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-3xl bg-gradient-navy p-9 text-white shadow-glow"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald/20 text-emerald">
            <Check className="h-6 w-6" />
          </div>
          <h3 className="mt-5 text-2xl font-bold">WTX was built for you.</h3>
          <p className="mt-4 text-white/80">
            If you operate a business that values verifiable origin, traceable
            custody, regulated payments, defensible audit trails, and producers
            who get paid fairly enough to stay in business long-term, WTX was
            built for you.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
