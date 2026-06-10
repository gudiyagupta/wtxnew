'use client';
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, GraduationCap, Headphones, PhoneCall } from 'lucide-react';

const supportPaths = [
  {
    icon: GraduationCap,
    title: 'The Training Center',
    eyebrow: 'Most questions, 5-minute answer',
    body: 'Every step has a captioned walkthrough video, recorded by our U.S. customer success team — the same team that picks up the phone when you call.',
    cta: 'Visit the Training Center',
  },
  {
    icon: PhoneCall,
    title: 'A U.S.-based onboarding specialist',
    eyebrow: 'When you want a human',
    body: 'Schedule a 30-minute call. Real expert. Real authority. Real time zone.',
    cta: 'Schedule onboarding',
  },
  {
    icon: Headphones,
    title: 'In-app support',
    eyebrow: "Once you're transacting",
    body: 'Every active order has a Get Help button. Human response. U.S. team. 24/7 coverage for live trades.',
    cta: 'See live coverage',
  },
];

const COMING_SOON_CTAS = new Set(['Schedule onboarding', 'See live coverage']);

export function SupportSection() {
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function showTooltip(cta: string) {
    setActiveTooltip(cta);
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
    tooltipTimer.current = setTimeout(() => setActiveTooltip(null), 2000);
  }

  return (
    <section id="support" className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-widest text-accent-green">
            Stuck anywhere?
          </p>
          <h2 className="mt-3 text-3xl font-bold md:text-5xl">You have three paths.</h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {supportPaths.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm transition-all hover:bg-white/10"
            >
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent-green text-navy">
                <p.icon className="h-5 w-5" />
              </span>
              <p className="mt-5 text-[10px] uppercase tracking-widest text-accent-green">
                {p.eyebrow}
              </p>
              <h3 className="mt-1 text-xl font-semibold">{p.title}</h3>
              <p className="mt-3 text-sm text-white/70">{p.body}</p>

              {COMING_SOON_CTAS.has(p.cta) ? (
                <div className="relative mt-6 inline-block">
                  <button
                    onClick={() => showTooltip(p.cta)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-accent-green cursor-pointer border-0 bg-transparent p-0 outline-none focus:outline-none"
                  >
                    {p.cta}{' '}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  {activeTooltip === p.cta && (
                    <span className="coming-soon-tooltip coming-soon-tooltip--above">Coming soon!</span>
                  )}
                </div>
              ) : (
                <a
                  href="#flow"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent-green"
                >
                  {p.cta}{' '}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              )}
            </motion.div>
          ))}
        </div>

        {/* Stats block */}
        <div className="mt-16 grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-8 md:grid-cols-[1.4fr_1fr] md:p-12">
          <div>
            <h3 className="text-2xl font-bold md:text-3xl">
              Your first trade is also your hardest.{' '}
              <span className="text-accent-green">After that, it's just how you source.</span>
            </h3>
            <p className="mt-4 text-white/75">
              Most buyers post a second RFQ within hours of closing their first trade — and rarely
              call support again until they want to scale. Once you've watched the rails do the
              job, going back to brokers and wire chases feels like working with one hand tied.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 self-center">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-display text-2xl font-bold text-accent-violet">24–48h</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-white/70">
                Verification SLA
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="font-display text-2xl font-bold text-accent-green">24/7</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-white/70">
                U.S. live coverage for active orders
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
