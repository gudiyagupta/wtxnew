import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import {
  Sprout,
  Factory,
  ShieldCheck,
  Globe2,
  Handshake,
  Banknote,
  ArrowRight,
  TrendingUp,
  Building2,
  MapPin,
  Map,
  Plane,
} from 'lucide-react';
import { Reveal, Eyebrow } from './reveal';

const ease = [0.22, 1, 0.36, 1] as const;

/* ---- Flow stages: Producer → … → Settlement ---- */
const stages = [
  {
    icon: Sprout,
    label: 'Producer',
    sub: 'You grow it',
    color: 'var(--emerald)',
  },
  {
    icon: Factory,
    label: 'Processor',
    sub: 'Prepared & graded',
    color: 'var(--brand)',
  },
  {
    icon: ShieldCheck,
    label: 'Verified Network',
    sub: 'KYC/KYB cleared',
    color: 'var(--violet)',
  },
  {
    icon: Globe2,
    label: 'Global Buyers',
    sub: 'Demand worldwide',
    color: 'var(--brand)',
  },
  {
    icon: Handshake,
    label: 'Trade Execution',
    sub: 'Quote to contract',
    color: 'var(--ember)',
  },
  {
    icon: Banknote,
    label: 'Settlement',
    sub: 'Paid, your currency',
    color: 'var(--emerald)',
  },
];

/* ---- Market access expansion tiers ---- */
const markets = [
  {
    icon: MapPin,
    label: 'Local Market',
    reach: 'Your county line',
    color: 'var(--brand)',
  },
  {
    icon: Map,
    label: 'Regional Market',
    reach: 'State & neighboring buyers',
    color: 'var(--violet)',
  },
  {
    icon: Plane,
    label: 'International Market',
    reach: 'Cross-border buyers',
    color: 'var(--ember)',
  },
  {
    icon: Building2,
    label: 'Enterprise Buyers',
    reach: 'Verified at scale',
    color: 'var(--emerald)',
  },
];

/* ---- A single particle traveling the chain ---- */
function FlowParticle({ delay }: { delay: number }) {
  return (
    <motion.span
      aria-hidden
      className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-emerald shadow-[0_0_12px_2px_color-mix(in_oklab,var(--emerald)_70%,transparent)]"
      initial={{ left: '0%', opacity: 0 }}
      animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
      transition={{
        duration: 2.4,
        delay,
        repeat: Infinity,
        repeatDelay: 0.6,
        ease: 'linear',
      }}
    />
  );
}

export function MarketAccessEngine() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 80%', 'end 40%'],
  });
  const fill = useSpring(
    useTransform(scrollYProgress, [0, 1], ['0%', '100%']),
    { stiffness: 60, damping: 20 }
  );

  return (
    <section
      id="market-access"
      className="relative overflow-hidden bg-ink py-20 text-ink-foreground md:py-28"
    >
      {/* ambient glows */}
      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-emerald/20 blur-3xl" />
      {/* grid texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(var(--ink-foreground) 1px, transparent 1px), linear-gradient(90deg, var(--ink-foreground) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-brand-bright">
            The market access engine
          </span>
          <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl text-white">
            One verified storefront. Every layer of the global market, opened.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            Watch your goods move from the field to global settlement, and watch
            the market you can reach expand at every step.
          </p>
        </Reveal>

        {/* ============ FLOW CHAIN ============ */}
        <div ref={trackRef} className="relative mt-16">
          {/* connecting rail (desktop) */}
          <div className="absolute left-0 right-0 top-[44px] hidden h-1 overflow-hidden rounded-full bg-white/10 lg:block">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-brand via-emerald to-emerald"
              style={{ width: fill }}
            />
            <FlowParticle delay={0} />
            <FlowParticle delay={0.8} />
            <FlowParticle delay={1.6} />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6 lg:gap-3">
            {stages.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease, delay: i * 0.12 }}
                className="relative flex flex-col items-center text-center"
              >
                <span
                  className="relative z-10 flex h-[88px] w-[88px] items-center justify-center rounded-2xl border border-white/10 bg-ink"
                  style={{
                    boxShadow: `0 0 0 1px color-mix(in oklab, ${s.color} 35%, transparent), 0 18px 40px -18px ${s.color}`,
                  }}
                >
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-2xl"
                    style={{ background: s.color, opacity: 0.12 }}
                    animate={{ opacity: [0.08, 0.2, 0.08] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      delay: i * 0.3,
                    }}
                  />
                  <s.icon className="h-8 w-8" style={{ color: s.color }} />
                </span>

                <div className="mt-4 font-display text-base font-bold">
                  {s.label}
                </div>
                <div className="mt-1 text-xs text-white/55">{s.sub}</div>

                {/* mobile/tablet connector arrow */}
                {i < stages.length - 1 && (
                  <ArrowRight className="mx-auto mt-4 h-5 w-5 rotate-90 text-white/30 sm:hidden" />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* ============ MARKET EXPANSION ============ */}
        <Reveal className="mt-24 max-w-2xl">
          <Eyebrow>Market access expansion</Eyebrow>
          <h3 className="mt-5 text-2xl font-extrabold leading-tight md:text-4xl text-white">
            From one buyer down the road to the world’s biggest tables.
          </h3>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          {/* Expanding tiers list */}
          <div className="space-y-4">
            {markets.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6, ease, delay: i * 0.12 }}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <div className="flex items-center gap-4">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      background: `color-mix(in oklab, ${m.color} 18%, transparent)`,
                      color: m.color,
                    }}
                  >
                    <m.icon className="h-6 w-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-base font-bold">
                      {m.label}
                    </span>
                    <div className="mt-1 text-xs text-white/55">{m.reach}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Concentric reach visualization */}
          <Reveal delay={0.1}>
            <div className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center">
              {markets
                .slice()
                .reverse()
                .map((m, idx) => {
                  const ring = markets.length - idx; // 4..1
                  const size = ring * 25; // % of container
                  return (
                    <motion.span
                      key={m.label}
                      aria-hidden
                      className="absolute rounded-full border"
                      style={{
                        width: `${size}%`,
                        height: `${size}%`,
                        borderColor: `color-mix(in oklab, ${m.color} 55%, transparent)`,
                        background: `radial-gradient(circle, color-mix(in oklab, ${m.color} 10%, transparent), transparent 70%)`,
                      }}
                      initial={{ scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, ease, delay: idx * 0.15 }}
                    />
                  );
                })}

              {/* pulsing global connection dots */}
              {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                <motion.span
                  key={deg}
                  aria-hidden
                  className="absolute h-2.5 w-2.5 rounded-full bg-emerald shadow-[0_0_10px_2px_color-mix(in_oklab,var(--emerald)_70%,transparent)]"
                  style={{
                    transform: `rotate(${deg}deg) translateY(-180px)`,
                  }}
                  animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.25,
                  }}
                />
              ))}

              {/* center: WTX hub */}
              <div className="relative z-10 flex h-24 w-24 flex-col items-center justify-center rounded-full border border-white/15 bg-ink text-center shadow-glow">
                <Globe2 className="h-7 w-7 text-emerald" />
                <span className="mt-1 font-display text-[11px] font-extrabold leading-tight">
                  World
                  <br />
                  TradeX
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* bottom takeaway */}
        <Reveal delay={0.1}>
          <div className="mt-16 flex flex-col items-start gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-brand/25 to-emerald/15 p-8 md:flex-row md:items-center md:justify-between md:p-10">
            <p className="max-w-2xl text-xl font-semibold leading-relaxed md:text-2xl">
              Every stage you clear widens the market that can find you, and the
              earlier you start, the more demand compounds toward your name.
            </p>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emerald px-5 py-3 text-sm font-semibold text-emerald-foreground">
              <TrendingUp className="h-5 w-5" />
              Access that compounds
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
