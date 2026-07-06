'use client';
import { motion } from "motion/react";
import { ShieldCheck, ArrowRight } from "lucide-react";

// External hero image — global shipping port visual (Unsplash, free to use)
const heroPort = "https://images.unsplash.com/photo-1577416412292-747c6607f055?auto=format&fit=crop&w=1920&q=80";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">

      {/* ── Background layers ── */}
      <div className="absolute inset-0">
        {/* Layer 1: hero image — low opacity so it acts as a subtle texture, not a distraction */}
        <img src={heroPort} alt="Global shipping port" className="h-full w-full object-cover opacity-25" width={1920} height={1080} />

        {/* Layer 2: solid black overlay — strengthens contrast so white text is always readable */}
        <div className="absolute inset-0 bg-black/60" />

        {/* Layer 3: gradient — blends bottom of hero smoothly into the ink-colored page below */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/85 to-ink" />

        {/* Layer 4: grid texture — decorative pattern, defined in tailwind.config as bg-grid */}
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      {/* ── Foreground content ── */}
      <div className="relative mx-auto max-w-7xl px-6 pt-32 pb-24 md:pt-40 md:pb-32">

        {/* Badge / pill label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white/80"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
          WTX Buyer Protection
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-6 max-w-4xl text-balance text-5xl font-semibold leading-[1.05] md:text-7xl"
        >
          Every global trade is a <span className="text-emerald">leap of faith.</span>
          <br />
          WTX is the rail beneath the leap.
        </motion.h1>

        {/* Supporting paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-8 max-w-2xl text-lg text-white/70"
        >
          Verification, payments, custody and audit infrastructure engineered so that funds, goods,
          and accountability move in lockstep, with proof at every step.
        </motion.p>

        {/* CTA buttons — primary scrolls to #layers section, secondary scrolls to #story section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <a href="#layers" className="group inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-semibold text-ink transition hover:bg-emerald/90">
            Explore the 6 layers <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </a>
          <a href="#story" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white/90 hover:bg-white/5">
            Read the story
          </a>
        </motion.div>

        {/* Stat cards — add/remove objects in this array to update the displayed stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-20 grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {[
            { k: "6",     v: "Protection layers" },
            { k: "100%",  v: "KYC / KYB verified" },
            { k: "0",     v: "PII on chain" },
            { k: "24/7",  v: "Integrity tracking" },
          ].map((s, i) => (
            <motion.div
              key={s.v}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
            >
              <div className="font-display text-3xl text-emerald">{s.k}</div>
              <div className="mt-1 text-sm text-white/60">{s.v}</div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
