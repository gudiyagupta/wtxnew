'use client';
import { motion } from 'framer-motion';
import { SettlementNetwork } from './SettlementNetwork';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-48 sm:pt-36 bg-navy text-white">
      {/* ambient glow grid */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage:
              'radial-gradient(ellipse at 70% 40%, black, transparent 75%)',
          }}
        />
        <div className="absolute -left-40 top-0 h-[480px] w-[480px] rounded-full bg-primary opacity-40 blur-[120px]" />
        <div className="absolute right-0 top-20 h-[420px] w-[420px] rounded-full bg-accent-violet opacity-25 blur-[130px]" />
        <div className="absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full bg-accent-green opacity-20 blur-[120px]" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-14 sm:px-6 lg:gap-12 lg:pb-24 lg:grid-cols-[1fr_1.05fr]">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-accent-green ring-1 ring-white/15"
          >
            Safe and Easy Payments
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 text-3xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl lg:leading-[1.05]"
          >
            Payments that move at the speed of the deal.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-xl text-lg text-white/75"
          >
            Payments infrastructure for the global food supply chain. Funds in. Funds out.
            Across borders. Across currencies. On rails built for the job, not
            bolted onto consumer-grade payment apps and hoped to scale.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <a
              href="#get-started"
              className="rounded-full bg-accent-green px-6 py-3 font-medium text-navy transition hover:brightness-110"
            >
              Fund your first order
            </a>
            <a
              href="#safe"
              className="rounded-full border border-white/25 px-6 py-3 font-medium text-white transition hover:bg-white/10"
            >
              How it works
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.25 }}
        >
          <SettlementNetwork />
        </motion.div>
      </div>
    </section>
  );
}
