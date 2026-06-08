'use client';
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1600&q=80';

export function HeroSection() {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleScheduleClick(e: React.MouseEvent) {
    e.preventDefault();
    setShowTooltip(true);
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2000);
  }

  return (
    <section className="relative overflow-hidden gradient-primary text-white">
      <div className="absolute inset-0 bg-grid opacity-40" />
      {/* <div className="absolute -left-32 top-20 h-72 w-72 rounded-full bg-accent-violet opacity-30 blur-3xl" />
      <div className="absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-accent-green opacity-25 blur-3xl" /> */}

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 py-20 md:grid-cols-[1.1fr_1fr] md:py-28">
        {/* Left: copy */}
        <div>
          <motion.span
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-widest"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent-green" />
            Get Started · Buyers &amp; Traders
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-6 text-4xl font-bold leading-[1.05] md:text-6xl"
          >
            Your first verified trade is closer than your{' '}
            <span className="text-accent-green">last broker call.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12 }}
            className="mt-6 max-w-xl text-base text-white/85 md:text-lg"
          >
            A typical first-time buyer on WTX sources the same goods they've sourced for years,
            but is tired of brokers extracting silent margin, wires vanishing into correspondent
            banks, and sellers ghosting after a quality complaint.
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-4 max-w-xl text-sm text-white/70"
          >
            WTX wasn't built to incrementally improve any of that. It was built to remove the
            conditions that make all of it possible. Here's what your first end-to-end trade
            looks like.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <a
              href="/user-selection"
              className="inline-flex items-center gap-2 rounded-full bg-accent-green px-5 py-3 text-sm font-semibold text-navy shadow-elevated transition-transform hover:scale-[1.02]"
            >
              Create your buyer account <ArrowRight className="h-4 w-4" />
            </a>
            <div className="relative inline-block">
              <button
                onClick={handleScheduleClick}
                className="glass inline-flex items-center gap-2 rounded-full text-white px-5 py-3 text-sm font-medium hover:bg-white/10 cursor-pointer border-0 outline-none focus:outline-none"
              >
                Schedule onboarding
              </button>
              {showTooltip && (
                <span className="coming-soon-tooltip">Coming soon!</span>
              )}
            </div>
            <a
              href="#flow"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white/80 hover:text-white"
            >
              Visit the Training Center →
            </a>
          </motion.div>

          {/* Stats */}
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {(
              [
                ['2 min', 'Account'],
                ['24–48h', 'Verified'],
                ['8 steps', 'To first trade'],
              ] as [string, string][]
            ).map(([n, l]) => (
              <div key={l} className="glass rounded-2xl px-4 py-3">
                <p className="font-display text-2xl font-bold text-accent-green">{n}</p>
                <p className="text-xs uppercase tracking-widest text-white/70">{l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-elevated">
            <img
              src={HERO_IMAGE}
              alt="Global verified trade network"
              className="h-full w-full object-cover"
              width={1600}
              height={1024}
            />
          </div>

          {/* Floating badge */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-border bg-white p-4 shadow-elevated md:block"
          >
            <div className="flex items-center gap-3">
              <span
                className="grid h-10 w-10 place-items-center rounded-full text-accent-green"
                style={{ backgroundColor: 'rgba(0, 196, 97, 0.15)' }}
              >
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">Conditional Release Engine</p>
                <p className="text-sm font-semibold text-navy">Escrow → cleared</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
