'use client';
import { motion } from "motion/react";
import { Network, Users2 } from "lucide-react";

export function WhyWho() {
  return (
    <section className="relative overflow-hidden bg-surface py-24 md:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, color-mix(in oklab, var(--navy) 10%, transparent) 0, transparent 45%), radial-gradient(circle at 85% 80%, color-mix(in oklab, var(--violet) 10%, transparent) 0, transparent 45%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Why this works */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-3xl border border-border bg-white p-8 md:p-12"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-primary">
              <Network className="h-3.5 w-3.5" />
              Why this works
            </div>
            <h2 className="mt-5 text-balance font-display text-3xl font-semibold text-ink md:text-4xl">
              Trust isn't built between buyer and seller. It's built into the rails underneath them.
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/70 md:text-base">
              <p>
                Conventional global trade asks the parties to trust each other. WTX asks the system to enforce the trade.
              </p>
              <p className="font-medium text-ink">
                That's the difference between a marketplace and an operating system.
              </p>
            </div>

            <span
              aria-hidden
              className="absolute inset-x-8 bottom-0 h-px"
              style={{
                background:
                  "linear-gradient(to right, transparent, color-mix(in oklab, var(--navy) 35%, transparent), transparent)",
              }}
            />
          </motion.article>

          {/* Who transacts */}
          <motion.article
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[0.06] via-white to-white p-8 md:p-12"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-emerald">
              <Users2 className="h-3.5 w-3.5" />
              Who transacts with Trade Assurance
            </div>
            <h2 className="mt-5 text-balance font-display text-3xl font-semibold text-ink md:text-4xl">
              Every transaction on WTX, between verified participants.
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/70 md:text-base">
              <p>
                Trade Assurance covers every transaction on WTX between verified participants. That's not most platforms, it's all of them on ours.
              </p>
              <p>
                If you operate at the level WTX was built for, traceable sourcing, real capacity, regulated payments, verifiable identity, Trade Assurance is the default state of every trade you make here.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-2">
              {[
                "Traceable sourcing",
                "Real capacity",
                "Regulated payments",
                "Verifiable identity",
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-primary/20 bg-white px-3 py-1 text-xs font-medium text-primary"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
