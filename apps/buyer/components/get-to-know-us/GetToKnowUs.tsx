'use client';
import { motion, useScroll, useTransform, type Variants } from 'framer-motion';
import { useRef, useState } from 'react';
import {
  ShoppingCart,
  Globe2,
  Factory,
  Truck,
  IdCard,
  Banknote,
  ShieldCheck,
  Landmark,
  Building2,
  Link2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Sprout,
  Package,
  Store,
  User,
  BadgeCheck,
  Handshake,
  Zap,
  Coins,
  Users,
  TrendingUp,
} from 'lucide-react';
// Real stock photography (Unsplash) replacing prior AI-generated imagery.
const logisticsImg =
  'https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1600&q=80';
const farmersImg =
  'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=1600&q=80';
const processingImg =
  'https://images.unsplash.com/photo-1581094288338-2314dddb7ece?auto=format&fit=crop&w=1600&q=80';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const trust = [
  {
    icon: ShieldCheck,
    title: 'Verified Participants',
    desc: 'Every buyer, seller, processor, and logistics provider runs through KYC and KYB before transacting, entity verification, ultimate beneficial owner identification, continuous AML and sanctions monitoring.',
  },
  {
    icon: Landmark,
    title: 'U.S.-Regulated Banking Rails',
    desc: 'Escrow held at a regulated banking partner. A Conditional Release Engine holds payment until verified milestones clear: inspection certificate, customs clearance, delivery confirmation.',
  },
  {
    icon: Building2,
    title: 'Agency-Grade Compliance',
    desc: 'Designed to interface with the agencies that govern food and labor, USDA for farmer verification, the U.S. Department of Labor for workforce compliance.',
  },
  {
    icon: Link2,
    title: 'Blockchain-Anchored Audit Trails',
    desc: 'Tamper-evident. Trade records and worker credentials protected by cryptography, not promises.',
  },
];

const rails = ['PIX', 'UPI', 'SPEI', 'SEPA', 'InstaPay', 'PESALINK'];

const journey = [
  {
    label: 'Farmer',
    valueKept: 100,
    marginTaken: 0,
    delayDays: 0,
    traceability: 100,
    role: 'Producer',
  },
  {
    label: 'Local Broker',
    valueKept: 72,
    marginTaken: 28,
    delayDays: 4,
    traceability: 85,
    role: 'Aggregation',
  },
  {
    label: 'Export Agent',
    valueKept: 55,
    marginTaken: 17,
    delayDays: 9,
    traceability: 65,
    role: 'Export',
  },
  {
    label: 'Consolidator',
    valueKept: 42,
    marginTaken: 13,
    delayDays: 14,
    traceability: 48,
    role: 'Freight',
  },
  {
    label: 'Processor',
    valueKept: 30,
    marginTaken: 12,
    delayDays: 22,
    traceability: 32,
    role: 'Roasting',
  },
  {
    label: 'Distributor',
    valueKept: 18,
    marginTaken: 12,
    delayDays: 28,
    traceability: 18,
    role: 'Wholesale',
  },
  {
    label: 'Retailer',
    valueKept: 8,
    marginTaken: 10,
    delayDays: 34,
    traceability: 6,
    role: 'Shelf',
  },
];

export function WorldTradeXPage() {
  return (
    <div className="wtx-page min-h-screen bg-background text-foreground antialiased">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#04122B]">
        <SupplyChainHeroVisual />
        <div className="relative mx-auto max-w-7xl px-6 py-28 md:py-40 text-primary-foreground">
          <motion.div
            initial="hidden"
            animate="show"
            variants={stagger}
            className="max-w-3xl"
          >
            <motion.span
              variants={fadeUp}
              className="inline-block text-xs uppercase tracking-[0.2em] bg-white/15 backdrop-blur px-3 py-1 rounded-full"
            >
              About World TradeX
            </motion.span>
            <motion.h1
              variants={fadeUp}
              className="mt-6 text-5xl md:text-7xl font-bold tracking-tight leading-[1.05]"
            >
              The global food system is broken.{' '}
              <span className="text-accent-green">We're rebuilding it.</span>
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-8 text-lg md:text-xl text-white/85 max-w-2xl"
            >
              A pound of coffee passes through eleven hands before it reaches a
              cup. The farmer captures pennies. Eight intermediaries capture the
              rest. Somewhere in the middle, the chain loses traceability, food
              gets wasted, and the buyer pays more for less.
            </motion.p>
            <motion.div
              variants={fadeUp}
              className="mt-10 flex flex-wrap gap-3"
            >
              <a
                href="#system"
                className="rounded-full bg-white text-primary px-6 py-3 font-medium hover:scale-105 transition-transform"
              >
                See the system
              </a>
              <a
                href="#cta"
                className="rounded-full border border-white/40 text-white px-6 py-3 font-medium hover:bg-white/10 transition"
              >
                Join the network
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* PROBLEM + CHART */}
      <section id="problem" className="py-24 bg-surface">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-accent-coral font-semibold">
              A structural failure
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-ink">
              This isn't a tooling problem. It's fragmentation at every level.
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Eleven handoffs between a farmer's harvest and a buyer's cup. Each
              one adds cost, loses traceability, and strips value from the
              people who actually grow the food.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-4 max-w-full lg:max-w-xs">
              {[
                { v: '11', l: 'Hands per pound' },
                { v: '8', l: 'Intermediaries' },
                { v: 'Pennies', l: 'To the farmer' },
              ].map((s) => (
                <div
                  key={s.l}
                  className="rounded-2xl bg-white p-5 border border-border"
                >
                  <div className="text-3xl font-bold text-primary">{s.v}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {s.l}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <ValueLossJourney />
        </div>
      </section>

      {/* OPERATING SYSTEM */}
      <section id="system" className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">
              Not a marketplace
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-ink">
              An operating system.
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              Most platforms in food trade serve one slice, sourcing, or
              payments, or logistics, or compliance. They sit on top of the
              chaos and charge for the view. WTX rebuilt the chain from the
              ground up.{' '}
              <strong className="text-ink">
                Six integrated apps. One shared infrastructure layer.
              </strong>{' '}
              Verified identity, escrow-protected payments, multi-modal
              logistics, digital custody, blockchain-anchored audit trails, and
              AI-powered matching, running underneath every transaction.
            </p>
          </motion.div>

          <EcosystemMap />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-14 rounded-3xl overflow-hidden grid lg:grid-cols-2"
          >
            <div className="bg-primary text-primary-foreground p-10 md:p-12 flex flex-col justify-center">
              <h3 className="text-3xl font-bold tracking-tight">
                Source to settlement.
              </h3>
              <p className="mt-4 text-white/80">
                A single trade, a coffee shipment, a citrus order, a sauce
                production run, moves through buyer, seller, processor, freight
                provider, and settlement on the same platform. No re-keying. No
                lost custody. No middlemen extracting value the chain never
                agreed to pay.
              </p>
              <div className="mt-8 flex flex-wrap gap-2">
                {['Six apps', 'One ecosystem', 'One mission'].map((t) => (
                  <span
                    key={t}
                    className="text-xs uppercase tracking-wider bg-white/15 px-3 py-1.5 rounded-full"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <img
              src={logisticsImg}
              alt="Container ships at port"
              loading="lazy"
              width={1280}
              height={800}
              className="w-full h-full object-cover min-h-[320px]"
            />
          </motion.div>
        </div>
      </section>

      {/* TRUST LAYER */}
      <section id="trust" className="py-24 bg-ink text-white">
        <div className="mx-auto max-w-7xl px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl"
          >
            <span className="text-xs uppercase tracking-[0.2em] text-accent-green font-semibold">
              The trust layer
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight">
              That makes it real.
            </h2>
          </motion.div>

          <TrustArchitectureStack />
        </div>
      </section>

      {/* WHO WE WORK WITH */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4"
          >
            <img
              src={farmersImg}
              alt="Farmers in citrus orchard"
              loading="lazy"
              width={1280}
              height={800}
              className="rounded-2xl object-cover h-64 w-full"
            />
            <img
              src={processingImg}
              alt="Food processing facility"
              loading="lazy"
              width={1280}
              height={800}
              className="rounded-2xl object-cover h-64 w-full mt-8"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs uppercase tracking-[0.2em] text-accent-violet font-semibold">
              Who we work with
            </span>
            <h2 className="mt-4 text-4xl md:text-5xl font-bold tracking-tight text-ink">
              WTX isn't built for everyone.
            </h2>
            <p className="mt-6 text-lg text-muted-foreground">
              We work with operators who treat food as infrastructure, not
              arbitrage.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                'Buyers committed to traceable sourcing.',
                'Sellers ready to compete on the world stage.',
                'Processors and logistics partners running real capacity.',
                'Government and NGO partners who care about a global food system that actually feeds people.',
              ].map((p) => (
                <li key={p} className="flex gap-3 items-start">
                  <CheckCircle2 className="w-5 h-5 text-accent-green mt-0.5 shrink-0" />
                  <span className="text-ink">{p}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-medium text-primary">
              If that's how you operate, you're who we built this for.
            </p>
          </motion.div>
        </div>
      </section>

      {/* MISSION */}
      <section id="mission" className="pt-24 bg-surface">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">
              The mission, plainly stated
            </span>
            <h2 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight text-ink leading-[1.05]">
              Connect the global food supply chain into a single, integrated
              ecosystem.
            </h2>
            <p className="mt-8 text-lg text-muted-foreground max-w-3xl mx-auto">
              Capture more value for the people who produce food. Move it
              faster, cleaner, and with proof of origin from farm to table.
              Protect the workers who pick it. Pay everyone in the chain fairly,
              in their own currency, on rails built for the job.
            </p>
            <div className="mt-12 inline-flex flex-col items-center gap-3">
              <p className="text-2xl md:text-3xl font-bold text-ink">
                Not a marketplace. An operating system for global food trade.
              </p>
              <p className="text-xl text-primary font-semibold tracking-wide">
                Source to settlement.
              </p>
            </div>
          </motion.div>
        </div>

        <WTXFlywheel />
      </section>

      {/* CTA */}
      <section id="cta" className="py-24 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-6">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold tracking-tight"
          >
            Get involved.
          </motion.h2>
          <div className="mt-12 grid md:grid-cols-3 gap-6">
            {[
              {
                tag: 'Buyers',
                title: 'Post your first RFQ',
                tint: 'var(--accent-green)',
                link: '/app/new-rfq',
              },
              {
                tag: 'Sellers, Processors, Logistics',
                title: 'Apply to join the network',
                tint: 'var(--accent-orange)',
                link: '/user-selection',
              },
              {
                tag: 'Investors, partners, governments',
                title: 'Contact us',
                tint: 'var(--accent-coral)',
                link: '#',
              },
            ].map((c) => (
              <motion.a
                key={c.tag}
                href={c.link}
                whileHover={{ y: -6 }}
                className="group rounded-3xl bg-white/[0.06] border border-white/15 p-7 hover:bg-white/[0.12] transition block"
                style={{ color: 'inherit' }}
              >
                <span
                  className="text-xs uppercase tracking-[0.18em] font-semibold"
                  style={{ color: c.tint }}
                >
                  {c.tag}
                </span>
                <h3 className="mt-3 text-2xl font-semibold flex items-center justify-between">
                  {c.title}
                  <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </h3>
              </motion.a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ============================================================
   Hero Visual: Global Food Supply Chain Network
   Cinematic systems-level visualization. Deep blues + greens.
   ============================================================ */
function SupplyChainHeroVisual() {
  const nodes = [
    { id: 'farm', label: 'Farm', Icon: Sprout, x: 8, y: 62, color: '#00C461' },
    {
      id: 'processing',
      label: 'Processing',
      Icon: Factory,
      x: 26,
      y: 38,
      color: '#26D67E',
    },
    {
      id: 'logistics',
      label: 'Logistics',
      Icon: Truck,
      x: 46,
      y: 58,
      color: '#3FB6FF',
    },
    {
      id: 'distribution',
      label: 'Distribution',
      Icon: Package,
      x: 64,
      y: 32,
      color: '#5A8DFF',
    },
    {
      id: 'retail',
      label: 'Retail',
      Icon: Store,
      x: 82,
      y: 54,
      color: '#8B7BFF',
    },
    {
      id: 'consumer',
      label: 'Consumer',
      Icon: User,
      x: 95,
      y: 30,
      color: '#FFFFFF',
    },
  ] as const;

  const edges = [
    ['farm', 'processing'],
    ['processing', 'logistics'],
    ['logistics', 'distribution'],
    ['distribution', 'retail'],
    ['retail', 'consumer'],
    // ambient cross links to suggest network effects
    ['farm', 'logistics'],
    ['processing', 'distribution'],
    ['logistics', 'retail'],
  ] as const;

  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base atmospheric gradient, deep ocean to abyssal night */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 20% 30%, #0A2E5C 0%, #04122B 55%, #020814 100%)',
        }}
      />
      {/* Green aurora glow on the left (origin / farm side) */}
      <div
        className="absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(45% 55% at 5% 75%, rgba(0,196,97,0.35) 0%, transparent 70%)',
        }}
      />
      {/* Cyan glow on the right (consumer side) */}
      <div
        className="absolute inset-0 opacity-50"
        style={{
          background:
            'radial-gradient(40% 50% at 95% 25%, rgba(63,182,255,0.30) 0%, transparent 70%)',
        }}
      />

      {/* Grid / infrastructure lattice */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.18]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="wtx-grid"
            width="56"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 56 0 L 0 0 0 56"
              fill="none"
              stroke="#5FB8FF"
              strokeWidth="0.5"
            />
          </pattern>
          <radialGradient id="wtx-grid-fade" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="wtx-grid-mask">
            <rect width="100%" height="100%" fill="url(#wtx-grid-fade)" />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#wtx-grid)"
          mask="url(#wtx-grid-mask)"
        />
      </svg>

      {/* World map silhouette, abstract continents as soft dotted shape */}
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-[0.10]"
      >
        <defs>
          <pattern
            id="wtx-dots"
            width="1.2"
            height="1.2"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="0.4" cy="0.4" r="0.25" fill="#9CCBFF" />
          </pattern>
        </defs>
        {/* loose continent-like blobs */}
        <path
          d="M5,30 Q15,18 28,22 T48,28 Q58,18 70,24 T92,30 Q88,42 72,44 T48,40 Q34,50 20,46 T5,30 Z"
          fill="url(#wtx-dots)"
        />
      </svg>

      {/* Network of connections, animated data flow */}
      <svg
        viewBox="0 0 100 80"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="wtx-edge" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00C461" stopOpacity="0.0" />
            <stop offset="20%" stopColor="#00C461" stopOpacity="0.8" />
            <stop offset="80%" stopColor="#3FB6FF" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#3FB6FF" stopOpacity="0.0" />
          </linearGradient>
          <filter id="wtx-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {edges.map(([a, b], i) => {
          const A = nodeMap[a];
          const B = nodeMap[b];
          return (
            <g key={`${a}-${b}`}>
              <line
                x1={A.x}
                y1={A.y}
                x2={B.x}
                y2={B.y}
                stroke="url(#wtx-edge)"
                strokeWidth="0.25"
                opacity={0.55}
              />
              {/* Traveling data packet */}
              <motion.circle
                r="0.55"
                fill="#7CFFB0"
                filter="url(#wtx-glow)"
                initial={{ opacity: 0 }}
                animate={{
                  cx: [A.x, B.x],
                  cy: [A.y, B.y],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 3.2,
                  delay: i * 0.45,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </g>
          );
        })}
      </svg>

      {/* Nodes with labels */}
      <div className="absolute inset-0">
        {nodes.map((n, i) => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.3 + i * 0.12,
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute hidden md:flex flex-col items-center -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${n.x}%`, top: `${n.y}%` }}
          >
            <div className="relative">
              {/* Pulse ring */}
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ boxShadow: `0 0 0 0 ${n.color}` }}
                animate={{
                  boxShadow: [
                    `0 0 0 0 ${n.color}66`,
                    `0 0 0 14px ${n.color}00`,
                  ],
                }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }}
              />
              <div
                className="relative w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border"
                style={{
                  background: `linear-gradient(135deg, ${n.color}33, ${n.color}10)`,
                  borderColor: `${n.color}80`,
                  boxShadow: `0 0 24px ${n.color}55`,
                }}
              >
                <n.Icon
                  size={20}
                  className="shrink-0"
                  style={{
                    color: n.color,
                    width: '1.25rem',
                    height: '1.25rem',
                  }}
                />
              </div>
            </div>
            <span
              className="mt-2 text-[10px] uppercase tracking-[0.18em] font-medium"
              style={{ color: '#CFE4FF' }}
            >
              {n.label}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Foreground gradient so text on the left stays legible */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, #020814 0%, #020814 28%, rgba(2,8,20,0.55) 48%, transparent 66%)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#020814] to-transparent" />
    </div>
  );
}

/* ============================================================
   Value-Loss Journey
   Horizontal flow diagram: farmer → retailer.
   Shows value extraction, traceability decay, delays, margin leakage.
   ============================================================ */
function ValueLossJourney() {
  const max = journey[0].valueKept;
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8 }}
      className="mt-16 rounded-3xl bg-ink text-white overflow-hidden border border-white/5 shadow-2xl shadow-primary/10"
    >
      {/* Header */}
      <div className="px-8 md:px-10 pt-8 md:pt-10 pb-6 border-b border-white/5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-accent-green/90 font-semibold">
            Value-loss journey
          </span>
          <h3 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight">
            Value leaves the farm.{' '}
            <span className="text-white/50">Pennies reach the producer.</span>
          </h3>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-white/60">
          <Legend swatch="bg-accent-green" label="Value retained" />
          <Legend swatch="bg-accent-coral" label="Margin extracted" />
          <Legend swatch="bg-white/25" label="Traceability lost" />
        </div>
      </div>

      {/* Journey rail */}
      <div className="px-4 md:px-8 py-10 overflow-x-auto">
        <div className="min-w-[860px] grid grid-cols-7 gap-3 relative">
          {/* Connecting baseline */}
          <div className="absolute left-4 right-4 top-[88px] h-px bg-gradient-to-r from-accent-green via-accent-orange to-accent-coral opacity-30" />

          {journey.map((s, i) => {
            const heightPct = (s.valueKept / max) * 100;
            const isFirst = i === 0;
            const isLast = i === journey.length - 1;
            return (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative flex flex-col items-center"
              >
                {/* Step index */}
                <div className="text-[10px] tracking-[0.2em] text-white/40 mb-2">
                  STEP {String(i + 1).padStart(2, '0')}
                </div>

                {/* Value bar, shrinks across the journey */}
                <div className="relative w-full h-[140px] flex items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    whileInView={{ height: `${heightPct}%` }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.9,
                      delay: 0.2 + i * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative w-14 rounded-t-lg overflow-hidden"
                    style={{
                      background: isFirst
                        ? 'linear-gradient(180deg, #00C461, #00C46155)'
                        : isLast
                        ? 'linear-gradient(180deg, #FF5561, #FF556155)'
                        : `linear-gradient(180deg, color-mix(in oklab, #00C461 ${s.valueKept}%, #FF5561), color-mix(in oklab, #00C461 ${s.valueKept}%, #FF5561) 60%, transparent)`,
                      boxShadow: `0 0 20px ${
                        isFirst
                          ? '#00C46155'
                          : isLast
                          ? '#FF556155'
                          : '#FF6E4D33'
                      }`,
                    }}
                  >
                    {/* Subtle scanning shimmer */}
                    <motion.div
                      className="absolute inset-x-0 h-6 bg-white/15 blur-sm"
                      initial={{ y: '-100%' }}
                      animate={{ y: ['-100%', '200%'] }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        delay: i * 0.4,
                        ease: 'linear',
                      }}
                    />
                  </motion.div>
                </div>

                {/* Node dot on baseline */}
                <div className="relative -mt-2 mb-3 w-3 h-3 rounded-full bg-white ring-4 ring-ink z-10" />

                {/* Label */}
                <div className="text-center">
                  <div className="text-sm font-semibold text-white">
                    {s.label}
                  </div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-white/40 mt-0.5">
                    {s.role}
                  </div>
                </div>

                {/* Arrow between steps */}
                {!isLast && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + i * 0.12 }}
                    className="absolute right-[-10px] top-[96px] text-white/30"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-sm ${swatch}`} />
      {label}
    </span>
  );
}

/* ============================================================
   Trust Architecture Stack
   5-layer infrastructure diagram: Application → Logistics →
   Settlement → Trust → Foundation. Every trade passes through.
   ============================================================ */
function TrustArchitectureStack() {
  const trustMap = Object.fromEntries(trust.map((t) => [t.title, t]));

  const layers = [
    {
      id: 'application',
      name: 'Application Layer',
      tag: 'L05',
      caption: 'Where every trade enters the system',
      accent: '#3FB6FF',
      chips: [
        { icon: ShoppingCart, label: 'Buyer App' },
        { icon: Globe2, label: 'Seller Portal' },
        { icon: Factory, label: 'Processor Console' },
        { icon: Truck, label: 'Logistics Dashboard' },
        { icon: IdCard, label: 'Worker Wallet' },
        { icon: Banknote, label: 'Payments UI' },
      ],
    },
    {
      id: 'logistics',
      name: 'Logistics Layer',
      tag: 'L04',
      caption: 'Custody, milestones, multi-modal movement',
      accent: '#FF6E4D',
      chips: [
        { icon: Package, label: 'Custody chain' },
        { icon: Truck, label: 'Multi-modal freight' },
        { icon: Store, label: 'Inspection · Customs · Delivery' },
      ],
    },
    {
      id: 'settlement',
      name: 'Settlement Layer',
      tag: 'L03',
      caption: 'Money moves only when milestones clear',
      accent: '#00C461',
      cards: [trustMap['U.S.-Regulated Banking Rails']!],
      rails: rails,
    },
    {
      id: 'trust',
      name: 'Trust Layer',
      tag: 'L02',
      caption: 'Identity, regulation, and continuous monitoring',
      accent: '#643AFF',
      cards: [
        trustMap['Verified Participants']!,
        trustMap['Agency-Grade Compliance']!,
      ],
    },
    {
      id: 'foundation',
      name: 'Foundation Layer',
      tag: 'L01',
      caption: 'Cryptographic truth, tamper-evident by default',
      accent: '#8B7BFF',
      cards: [trustMap['Blockchain-Anchored Audit Trails']!],
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8 }}
      className="mt-14 relative rounded-3xl overflow-hidden border border-white/10"
      style={{
        backgroundImage:
          'radial-gradient(80% 60% at 50% 0%, rgba(3,65,137,0.45) 0%, transparent 70%), linear-gradient(180deg, #04122B 0%, #020814 100%)',
      }}
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 px-8 md:px-10 pt-8 md:pt-10 pb-6 border-b border-white/5">
        <div>
          <span className="text-[11px] uppercase tracking-[0.22em] text-accent-green/90 font-semibold">
            Global trade infrastructure
          </span>
          <h3 className="mt-2 text-2xl md:text-3xl font-bold tracking-tight">
            Every trade passes through the stack.
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-white/55">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
            Live trade in flight
          </span>
        </div>
      </div>

      {/* Stack body */}
      <div className="relative grid grid-cols-[40px_1fr] md:grid-cols-[80px_1fr]">
        {/* Left rail: data packet pulses down the stack */}
        <div className="relative border-r border-white/5">
          <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-accent-green/0 via-accent-green/40 to-accent-violet/40" />
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, #7CFFB0 0%, rgba(124,255,176,0) 70%)',
                boxShadow: '0 0 14px #00C461',
              }}
              initial={{ top: '0%', opacity: 0 }}
              animate={{ top: ['0%', '100%'], opacity: [0, 1, 1, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                delay: i * 1.3,
                ease: 'linear',
              }}
            />
          ))}
        </div>

        {/* Layers */}
        <div className="divide-y divide-white/5">
          {layers.map((layer, i) => (
            <motion.div
              key={layer.id}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 + i * 0.1 }}
              className="relative px-3 md:px-10 py-5 md:py-9 group"
            >
              {/* Faint accent band on the left of each layer */}
              <div
                className="absolute left-0 top-6 bottom-6 w-[3px] rounded-r"
                style={{
                  background: `linear-gradient(180deg, ${layer.accent}, ${layer.accent}00)`,
                  boxShadow: `0 0 18px ${layer.accent}80`,
                }}
              />

              {/* Layer header */}
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4 mb-5">
                <div className="flex items-baseline gap-3">
                  <span
                    className="text-[10px] font-mono tracking-[0.22em] px-1.5 py-0.5 rounded border"
                    style={{
                      color: layer.accent,
                      borderColor: `${layer.accent}55`,
                      background: `${layer.accent}12`,
                    }}
                  >
                    {layer.tag}
                  </span>
                  <h4 className="text-base md:text-lg font-semibold tracking-tight">
                    {layer.name}
                  </h4>
                </div>
                <p className="text-[11px] md:text-xs text-white/50 sm:text-right max-w-[260px]">
                  {layer.caption}
                </p>
              </div>

              {/* Layer body */}
              {layer.cards && (
                <div
                  className={`grid gap-4 ${
                    layer.cards.length > 1 ? 'md:grid-cols-2' : ''
                  }`}
                >
                  {layer.cards.map((c) => (
                    <div
                      key={c.title}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6 backdrop-blur-sm hover:bg-white/[0.06] transition"
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                          style={{
                            background: `linear-gradient(135deg, ${layer.accent}35, ${layer.accent}10)`,
                            borderColor: `${layer.accent}80`,
                            boxShadow: `0 0 18px ${layer.accent}50`,
                            color: layer.accent,
                          }}
                        >
                          <c.icon
                            size={20}
                            style={{ width: '1.25rem', height: '1.25rem' }}
                          />
                        </div>
                        <div className="min-w-0">
                          <h5 className="font-semibold text-white">
                            {c.title}
                          </h5>
                          <p className="mt-1.5 text-white/65 text-sm leading-relaxed">
                            {c.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Settlement rails strip */}
              {layer.rails && (
                <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 md:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-sm">
                        Local-currency payouts on local rails
                      </div>
                      <div className="text-white/55 text-xs mt-0.5">
                        Settled in local currency, where producers actually
                        live.
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {layer.rails.map((r) => (
                        <span
                          key={r}
                          className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium font-mono tracking-wider"
                          style={{ color: layer.accent }}
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Application / Logistics chip rows */}
              {layer.chips && (
                <div className="flex flex-wrap gap-2">
                  {layer.chips.map((chip) => (
                    <div
                      key={chip.label}
                      className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 hover:bg-white/[0.07] transition"
                    >
                      <chip.icon
                        size={16}
                        style={{
                          width: '1rem',
                          height: '1rem',
                          color: layer.accent,
                        }}
                      />
                      <span className="text-xs text-white/80">
                        {chip.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-8 md:px-10 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/55">
        <span className="uppercase tracking-[0.22em]">
          WTX · global trade infrastructure
        </span>
        <span className="font-mono">
          L01 Foundation → L05 Application · v1.0
        </span>
      </div>
    </motion.div>
  );
}

/* ============================================================
   Ecosystem Map, WTX as the central operating environment
   Central hub + 8 orbital participants with animated dataflow
   ============================================================ */
type EcoNode = {
  id: string;
  label: string;
  Icon: typeof ShoppingCart;
  color: string;
  angle: number; // degrees, 0 = right, clockwise
  blurb: string;
  tags: string[];
};

const ECO_NODES: EcoNode[] = [
  {
    id: 'buyers',
    label: 'Buyers',
    Icon: ShoppingCart,
    color: '#3FB6FF',
    angle: -90,
    blurb:
      'Source directly from verified producers. Pay through escrow. Track every mile from origin to dock.',
    tags: ['Escrow', 'Direct sourcing', 'Live tracking'],
  },
  {
    id: 'sellers',
    label: 'Sellers',
    Icon: Globe2,
    color: '#00C461',
    angle: -45,
    blurb:
      'Reach global buyers without exporters or commission cartels in the middle. Keep more of the value you create.',
    tags: ['Global reach', 'No brokers', 'Fair pricing'],
  },
  {
    id: 'processors',
    label: 'Processors',
    Icon: Factory,
    color: '#643AFF',
    angle: 0,
    blurb:
      'Fill your capacity. Get matched to the buyers that need exactly what your line produces.',
    tags: ['Capacity match', 'Quality specs', 'Throughput'],
  },
  {
    id: 'logistics',
    label: 'Logistics',
    Icon: Truck,
    color: '#FF6E4D',
    angle: 45,
    blurb:
      'Move more freight with verified shippers. Track every container, even when the signal drops.',
    tags: ['Multi-modal', 'Offline-safe', 'Custody chain'],
  },
  {
    id: 'payments',
    label: 'Payments',
    Icon: Banknote,
    color: '#26D67E',
    angle: 90,
    blurb:
      'Settle in local currency on local rails. Funds release only when inspection, customs, and delivery clear.',
    tags: ['PIX · UPI · SEPA', 'Milestone release', 'FX neutral'],
  },
  {
    id: 'government',
    label: 'Government',
    Icon: Landmark,
    color: '#5A8DFF',
    angle: 135,
    blurb:
      'Designed to interface with the agencies that govern food, USDA, customs authorities, food safety regulators.',
    tags: ['USDA', 'Customs', 'Food safety'],
  },
  {
    id: 'compliance',
    label: 'Compliance',
    Icon: ShieldCheck,
    color: '#8B7BFF',
    angle: 180,
    blurb:
      'KYC, KYB, AML, sanctions screening, and audit trails, built into every transaction, not bolted on.',
    tags: ['KYC / KYB', 'AML monitoring', 'Audit trail'],
  },
  {
    id: 'workers',
    label: 'Workers',
    Icon: IdCard,
    color: '#FF5561',
    angle: 225,
    blurb:
      'Migrant and seasonal workers carry their credentials in their pocket. Verifiable. Portable. Theirs.',
    tags: ['Portable ID', 'Verifiable', 'DOL aligned'],
  },
];

function EcosystemMap() {
  const [active, setActive] = useState<string>('payments');
  const activeNode = ECO_NODES.find((n) => n.id === active)!;

  // Geometry, orbit radius in % of container size
  const RX = 38; // horizontal radius %
  const RY = 36; // vertical radius %

  const pos = (angle: number) => {
    const r = (angle * Math.PI) / 180;
    return { x: 50 + RX * Math.cos(r), y: 50 + RY * Math.sin(r) };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8 }}
      className="mt-14 relative rounded-3xl overflow-hidden border border-border bg-[#04122B] text-white"
      style={{
        backgroundImage:
          'radial-gradient(60% 60% at 50% 50%, #0A2E5C 0%, #04122B 60%, #020814 100%)',
      }}
    >
      {/* Subtle infrastructure grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.10]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="eco-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="#5FB8FF"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#eco-grid)" />
      </svg>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-0">
        {/* MAP */}
        <div className="relative aspect-[5/4] md:aspect-[16/11]">
          {/* Orbit rings */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id="eco-link" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3FB6FF" stopOpacity="0.0" />
                <stop offset="50%" stopColor="#3FB6FF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#00C461" stopOpacity="0.0" />
              </linearGradient>
              <filter
                id="eco-glow"
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation="0.7" />
              </filter>
            </defs>

            {/* Orbit ellipses */}
            <ellipse
              cx="50"
              cy="50"
              rx={RX}
              ry={RY}
              fill="none"
              stroke="#5FB8FF"
              strokeOpacity="0.12"
              strokeDasharray="0.6 1.2"
            />
            <ellipse
              cx="50"
              cy="50"
              rx={RX * 0.62}
              ry={RY * 0.62}
              fill="none"
              stroke="#5FB8FF"
              strokeOpacity="0.08"
              strokeDasharray="0.6 1.2"
            />

            {/* Spokes from center to each node */}
            {ECO_NODES.map((n, i) => {
              const p = pos(n.angle);
              const isActive = n.id === active;
              return (
                <g key={n.id}>
                  <line
                    x1="50"
                    y1="50"
                    x2={p.x}
                    y2={p.y}
                    stroke={isActive ? n.color : 'url(#eco-link)'}
                    strokeWidth={isActive ? 0.35 : 0.18}
                    opacity={isActive ? 0.9 : 0.5}
                  />
                  {/* Data packet flowing center -> node */}
                  <motion.circle
                    r={isActive ? 0.7 : 0.45}
                    fill={n.color}
                    filter="url(#eco-glow)"
                    initial={{ opacity: 0 }}
                    animate={{
                      cx: [50, p.x],
                      cy: [50, p.y],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 2.4,
                      delay: i * 0.28,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                  {/* Return packet node -> center */}
                  <motion.circle
                    r={0.4}
                    fill="#7CFFB0"
                    filter="url(#eco-glow)"
                    initial={{ opacity: 0 }}
                    animate={{
                      cx: [p.x, 50],
                      cy: [p.y, 50],
                      opacity: [0, 0.9, 0.9, 0],
                    }}
                    transition={{
                      duration: 2.4,
                      delay: 1.2 + i * 0.28,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Central hub */}
          <div
            className="absolute"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          >
            <motion.div
              animate={{
                boxShadow: [
                  '0 0 0 0 rgba(63,182,255,0.4)',
                  '0 0 0 26px rgba(63,182,255,0)',
                ],
              }}
              transition={{ duration: 2.6, repeat: Infinity }}
              className="rounded-full"
            >
              <div
                className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-36 lg:h-36 rounded-full flex flex-col items-center justify-center text-center backdrop-blur-md border"
                style={{
                  background:
                    'radial-gradient(circle at 30% 30%, rgba(63,182,255,0.45), rgba(3,65,137,0.85))',
                  borderColor: 'rgba(124, 197, 255, 0.55)',
                  boxShadow:
                    '0 0 60px rgba(63,182,255,0.45), inset 0 0 30px rgba(255,255,255,0.08)',
                }}
              >
                <Sparkles className="shrink-0 text-white/90 w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5" />
                <div className="mt-0.5 text-[7px] sm:text-[8px] md:text-[10px] uppercase tracking-[0.18em] text-white/70">
                  WTX
                </div>ś
                <div className="text-[11px] md:text-xs font-semibold leading-tight px-2">
                  Operating System
                </div>
              </div>
            </motion.div>
          </div>

          {/* Orbital nodes */}
          {ECO_NODES.map((n, i) => {
            const p = pos(n.angle);
            const isActive = n.id === active;
            return (
              <div
                key={n.id}
                className="absolute"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <motion.button
                  type="button"
                  onMouseEnter={() => setActive(n.id)}
                  onFocus={() => setActive(n.id)}
                  onClick={() => setActive(n.id)}
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{
                    delay: 0.25 + i * 0.08,
                    duration: 0.5,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={{ scale: 1.08 }}
                  className="flex flex-col items-center group focus:outline-none"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                  }}
                  aria-label={n.label}
                >
                  <div className="relative">
                    {isActive && (
                      <motion.span
                        layoutId="eco-active-ring"
                        className="absolute -inset-2 rounded-full"
                        style={{ boxShadow: `0 0 0 2px ${n.color}` }}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 24,
                        }}
                      />
                    )}
                    <div
                      className="relative backdrop-blur-md border transition-transform rounded-full flex items-center justify-center shrink-0 w-7 h-7 xs:w-8 xs:h-8 sm:w-10 sm:h-10 md:w-12 md:h-12"
                      style={{
                        background: `linear-gradient(135deg, ${n.color}55, ${n.color}28), #04122B`,
                        borderColor: `${n.color}90`,
                        boxShadow: `0 0 24px ${n.color}55`,
                      }}
                    >
                      <n.Icon
                        className="shrink-0 w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5"
                        style={{ color: n.color }}
                      />
                    </div>
                  </div>
                  <span
                    className="mt-2 text-[7px] xs:text-[8px] sm:text-[9px] md:text-[10px] lg:text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] md:tracking-[0.16em] font-medium text-white/85 whitespace-nowrap"
                    style={isActive ? { color: n.color } : undefined}
                  >
                    {n.label}
                  </span>
                </motion.button>
              </div>
            );
          })}
        </div>

        {/* SIDE PANEL, expanded node info */}
        <div className="relative border-t lg:border-t-0 lg:border-l border-white/10 p-7 md:p-9 flex flex-col">
          <div className="text-[11px] uppercase tracking-[0.22em] text-white/50">
            Ecosystem participant
          </div>

          <motion.div
            key={activeNode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-3 flex items-center gap-3"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center border"
              style={{
                background: `linear-gradient(135deg, ${activeNode.color}40, ${activeNode.color}10)`,
                borderColor: `${activeNode.color}90`,
                boxShadow: `0 0 18px ${activeNode.color}55`,
              }}
            >
              <activeNode.Icon
                size={20}
                className="shrink-0"
                style={{
                  color: activeNode.color,
                  width: '1.25rem',
                  height: '1.25rem',
                }}
              />
            </div>
            <h3 className="text-2xl font-bold tracking-tight">
              {activeNode.label}
            </h3>
          </motion.div>

          <motion.p
            key={`${activeNode.id}-desc`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="mt-4 text-white/75 text-sm leading-relaxed"
          >
            {activeNode.blurb}
          </motion.p>

          <motion.div
            key={`${activeNode.id}-tags`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="mt-5 flex flex-wrap gap-2"
          >
            {activeNode.tags.map((t) => (
              <span
                key={t}
                className="text-[11px] px-2.5 py-1 rounded-full border border-white/15 bg-white/[0.04] text-white/75"
              >
                {t}
              </span>
            ))}
          </motion.div>

          <div className="mt-auto pt-8">
            <div className="text-[11px] uppercase tracking-[0.22em] text-white/40 mb-3">
              Jump to participant
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ECO_NODES.map((n) => {
                const isActive = n.id === active;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActive(n.id)}
                    className="text-[11px] px-2.5 py-1 rounded-full border transition"
                    style={{
                      borderColor: isActive
                        ? n.color
                        : 'rgba(255,255,255,0.12)',
                      background: isActive ? `${n.color}22` : 'transparent',
                      color: isActive ? n.color : 'rgba(255,255,255,0.7)',
                    }}
                  >
                    {n.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Footer caption */}
      <div className="px-7 md:px-9 py-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/55">
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-green animate-pulse" />
          Live network · data flowing through the operating layer
        </span>
        <span className="uppercase tracking-[0.22em]">
          Hover · tap a node to expand
        </span>
      </div>
    </motion.div>
  );
}

/* ============================================================
   WTX Flywheel, the signature graphic of the brand
   6 stages on a rotating ring, scroll-driven, with traveling
   energy that proves the loop compounds.
   ============================================================ */
/* ============================================================
   WTX Flywheel, the signature strategic framework
   Five causal stages on a turning pentagon, with explicit
   verbs on the arcs so the loop reads at a glance.
   ============================================================ */
type FlywheelStep = {
  label: string;
  cause: string;
  Icon: typeof BadgeCheck;
  color: string;
  verb: string; // appears on the arc to the NEXT step
};

const FLYWHEEL_STEPS: FlywheelStep[] = [
  {
    label: 'Verified Participants',
    cause: 'Identity, KYC, and KYB at the edge of every transaction.',
    Icon: BadgeCheck,
    color: '#3FB6FF',
    verb: 'creates',
  },
  {
    label: 'Trusted Trade',
    cause: 'Every promise enforceable. Every milestone provable.',
    Icon: Handshake,
    color: '#00C461',
    verb: 'drives',
  },
  {
    label: 'Faster Settlement',
    cause: 'Funds release the moment inspection, customs, and delivery clear.',
    Icon: Banknote,
    color: '#FF6E4D',
    verb: 'lifts',
  },
  {
    label: 'Higher Producer Earnings',
    cause: 'More of every dollar reaches the farm, not the middlemen.',
    Icon: Coins,
    color: '#FFB547',
    verb: 'attracts',
  },
  {
    label: 'More Network Participation',
    cause: 'Buyers, sellers, and processors compound onto the same rail.',
    Icon: Users,
    color: '#8B7BFF',
    verb: 'strengthens',
  },
];

function WTXFlywheel() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  // Subtle scroll-driven rotation, the wheel breathes with the page
  const rotate = useTransform(scrollYProgress, [0, 1], [-18, 18]);
  const counterRotate = useTransform(rotate, (v) => -v);

  // Geometry, viewBox is 100×100
  const N = FLYWHEEL_STEPS.length;
  const R = 36; // ring radius
  const cx = 50;
  const cy = 50;
  const startAngle = -90; // first node at top
  const GAP = 18; // degrees of arc reserved around each node (no arrow under node)

  const nodeAngle = (i: number) => startAngle + (i * 360) / N;
  const pointAt = (angle: number, r: number = R) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  // Build arc paths between consecutive nodes (i -> i+1) with gaps
  const arcs = FLYWHEEL_STEPS.map((step, i) => {
    const a1 = nodeAngle(i) + GAP / 2;
    const a2 = nodeAngle(i + 1) - GAP / 2;
    const p1 = pointAt(a1);
    const p2 = pointAt(a2);
    // mid for verb label
    const midAngle = (a1 + a2) / 2;
    const labelPos = pointAt(midAngle, R + 7.5);
    return {
      d: `M ${p1.x} ${p1.y} A ${R} ${R} 0 0 1 ${p2.x} ${p2.y}`,
      label: step.verb,
      labelPos,
      color: step.color,
    };
  });

  return (
    <div
      ref={sectionRef}
      className="relative mt-24 overflow-hidden bg-[#04122B] text-white"
      style={{
        backgroundImage:
          'radial-gradient(80% 60% at 50% 50%, rgba(3,65,137,0.6) 0%, #04122B 60%, #020814 100%)',
      }}
    >
      {/* Backdrop: grid + soft green core */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.10]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="fw-grid"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 48 0 L 0 0 0 48"
              fill="none"
              stroke="#5FB8FF"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#fw-grid)" />
      </svg>
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(35% 45% at 50% 50%, rgba(0,196,97,0.22) 0%, transparent 70%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
        {/* Section header, editorial */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl"
        >
          <span className="text-[11px] uppercase tracking-[0.32em] text-accent-green font-semibold">
            The signature framework
          </span>
          <h3 className="mt-3 text-5xl md:text-7xl font-bold tracking-tight leading-[0.98]">
            The World TradeX
            <br />
            <span className="text-accent-green">Flywheel.</span>
          </h3>
          <p className="mt-6 text-white/65 text-lg max-w-2xl leading-relaxed">
            Five forces. One self-reinforcing loop. Each turn of the wheel makes
            the next turn inevitable, and the chain rebuilds itself.
          </p>
        </motion.div>

        {/* Flywheel + narrative, two columns on desktop, stacked on mobile */}
        <div className="mt-14 grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-center">
          {/* WHEEL */}
          <div className="relative mx-auto aspect-square w-full max-w-[680px]">
            {/* Rotating ring (scroll-driven) */}
            <motion.div style={{ rotate }} className="absolute inset-0">
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    id="fw-ring-grad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#00C461" />
                    <stop offset="50%" stopColor="#3FB6FF" />
                    <stop offset="100%" stopColor="#8B7BFF" />
                  </linearGradient>
                  <filter
                    id="fw-soft-glow"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="0.7" />
                  </filter>
                  {/* Arrowhead shared by all arcs */}
                  <marker
                    id="fw-arrow"
                    viewBox="0 0 10 10"
                    refX="5"
                    refY="5"
                    markerWidth="3.2"
                    markerHeight="3.2"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 0 L 10 5 L 0 10 Z" fill="#7CC9FF" />
                  </marker>
                </defs>

                {/* Faint outer track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={R}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.08"
                  strokeWidth="0.5"
                />
                {/* Outer halo */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={R + 4}
                  fill="none"
                  stroke="url(#fw-ring-grad)"
                  strokeOpacity="0.15"
                  strokeWidth="0.3"
                />

                {/* Causal arcs with verb labels */}
                {arcs.map((arc, i) => (
                  <g key={i}>
                    <path
                      d={arc.d}
                      fill="none"
                      stroke={arc.color}
                      strokeOpacity="0.7"
                      strokeWidth="0.7"
                      strokeLinecap="round"
                      markerEnd="url(#fw-arrow)"
                    />
                    {/* traveling energy along arc */}
                    <motion.circle
                      r="0.7"
                      fill="#E8FFF1"
                      filter="url(#fw-soft-glow)"
                      initial={{ opacity: 0 }}
                      animate={{
                        offsetDistance: ['0%', '100%'],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 3.6,
                        repeat: Infinity,
                        delay: i * 0.7,
                        ease: 'linear',
                      }}
                      style={{ offsetPath: `path('${arc.d}')` }}
                    />
                  </g>
                ))}

                {/* Verb labels, counter-rotate so they read upright */}
                {arcs.map((arc, i) => (
                  <motion.g
                    key={`v-${i}`}
                    style={{
                      rotate: counterRotate,
                      transformOrigin: `${arc.labelPos.x}px ${arc.labelPos.y}px`,
                      transformBox: 'fill-box',
                    }}
                  >
                    <text
                      x={arc.labelPos.x}
                      y={arc.labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="2"
                      fontWeight="600"
                      letterSpacing="0.5"
                      fill="#CFE4FF"
                      style={{ textTransform: 'uppercase' }}
                    >
                      {arc.label}
                    </text>
                  </motion.g>
                ))}
              </svg>

              {/* Step nodes */}
              {FLYWHEEL_STEPS.map((step, i) => {
                const a = nodeAngle(i);
                const p = pointAt(a);
                return (
                  <div
                    key={step.label}
                    className="absolute"
                    style={{
                      left: `${p.x}%`,
                      top: `${p.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  >
                    <motion.div
                      style={{ rotate: counterRotate }}
                      className="flex flex-col items-center text-center"
                    >
                      <div
                        style={{
                          position: 'relative',
                          width: '5.5rem',
                          height: '5.5rem',
                        }}
                      >
                        {/* Pulse ring — explicit size, no inset-0 so Bootstrap can't interfere */}
                        <motion.span
                          style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            width: '100%',
                            height: '100%',
                            transform: 'translate(-50%, -50%)',
                            borderRadius: '9999px',
                            pointerEvents: 'none',
                          }}
                          animate={{
                            boxShadow: [
                              `0 0 24px 4px ${step.color}88`,
                              `0 0 24px 36px ${step.color}00`,
                            ],
                          }}
                          transition={{
                            duration: 2.8,
                            repeat: Infinity,
                            delay: i * 0.35,
                          }}
                        />
                        <div
                          style={{
                            width: '5.5rem',
                            height: '5.5rem',
                            borderRadius: '9999px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            backdropFilter: 'blur(12px)',
                            border: `2px solid ${step.color}BB`,
                            background: `linear-gradient(135deg, ${step.color}55, ${step.color}22), #04122B`,
                            boxShadow: `0 0 60px ${step.color}99, 0 0 100px ${step.color}44, inset 0 0 20px rgba(255,255,255,0.08)`,
                          }}
                        >
                          <step.Icon
                            size={40}
                            style={{
                              color: step.color,
                              width: '2.5rem',
                              height: '2.5rem',
                              flexShrink: 0,
                            }}
                          />
                        </div>
                        <span
                          className="absolute -top-2 -right-2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: '#020814',
                            color: step.color,
                            borderColor: `${step.color}AA`,
                          }}
                        >
                          0{i + 1}
                        </span>
                      </div>
                      <div
                        className="mt-3 text-[12px] md:text-[13px] font-semibold tracking-tight max-w-[150px] leading-tight"
                        style={{ color: '#EAF3FF' }}
                      >
                        {step.label}
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </motion.div>

            {/* Static hub, does NOT rotate */}
            <div
              className="absolute text-center pointer-events-none"
              style={{
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            >
              <motion.div
                animate={{
                  boxShadow: [
                    '0 0 0 0 rgba(63,182,255,0.4)',
                    '0 0 0 38px rgba(63,182,255,0)',
                  ],
                }}
                transition={{ duration: 2.8, repeat: Infinity }}
                className="rounded-full inline-block"
              >
                <div
                  className="w-36 h-36 md:w-44 md:h-44 rounded-full flex flex-col items-center justify-center backdrop-blur-md border"
                  style={{
                    background:
                      'radial-gradient(circle at 30% 30%, rgba(63,182,255,0.55), rgba(3,65,137,0.95))',
                    borderColor: 'rgba(124, 197, 255, 0.65)',
                    boxShadow:
                      '0 0 80px rgba(63,182,255,0.5), inset 0 0 40px rgba(255,255,255,0.08)',
                  }}
                >
                  <Sparkles
                    size={24}
                    style={{
                      width: '1.5rem',
                      height: '1.5rem',
                      color: 'rgba(255,255,255,0.9)',
                    }}
                  />
                  <div className="mt-1 text-[10px] uppercase tracking-[0.32em] text-white/70">
                    WTX
                  </div>
                  <div className="text-lg md:text-xl font-bold tracking-tight">
                    Flywheel
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-accent-green/90">
                    <TrendingUp
                      size={12}
                      style={{ width: '0.75rem', height: '0.75rem' }}
                    />
                    Compounding
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* NARRATIVE LIST, the same five steps as readable cause/effect */}
          <div className="space-y-3 lg:space-y-4">
            {FLYWHEEL_STEPS.map((step, i) => {
              const next = FLYWHEEL_STEPS[(i + 1) % FLYWHEEL_STEPS.length];
              return (
                <motion.div
                  key={step.label}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.08 * i }}
                  className="group relative flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition p-4 md:p-5 backdrop-blur-sm"
                >
                  <div
                    className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border"
                    style={{
                      background: `linear-gradient(135deg, ${step.color}40, ${step.color}10)`,
                      borderColor: `${step.color}90`,
                      boxShadow: `0 0 20px ${step.color}55`,
                      color: step.color,
                    }}
                  >
                    <step.Icon
                      size={20}
                      style={{
                        width: '1.25rem',
                        height: '1.25rem',
                        color: step.color,
                      }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-white/40">
                        0{i + 1}
                      </span>
                      <h4 className="font-semibold text-white tracking-tight">
                        {step.label}
                      </h4>
                    </div>
                    <p className="mt-1 text-white/65 text-sm leading-relaxed">
                      {step.cause}
                    </p>
                    <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-white/45">
                      <span style={{ color: step.color }}>{step.verb}</span>
                      <span className="mx-1.5 text-white/30">→</span>
                      {next.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Closing principle bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mt-16 rounded-3xl border border-white/10 bg-gradient-to-br from-primary/30 via-transparent to-accent-green/10 p-5 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
        >
          <div className="max-w-2xl">
            <div className="text-[11px] uppercase tracking-[0.28em] text-accent-green font-semibold">
              The principle
            </div>
            <p className="mt-2 text-xl md:text-3xl font-bold tracking-tight leading-tight">
              The chain rebuilds itself, one verified trade at a time.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 text-center w-full">
            {[
              { k: '5', l: 'Forces' },
              { k: '1', l: 'Loop' },
              { k: '∞', l: 'Compounding' },
            ].map((m) => (
              <div
                key={m.l}
                className="rounded-2xl border border-white/10 bg-white/[0.04] px-2 py-3"
              >
                <div className="text-2xl font-bold text-accent-green tabular-nums">
                  {m.k}
                </div>
                <div className="text-[9px] uppercase tracking-[0.05em] text-white/55 mt-0.5 break-words">
                  {m.l}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <p className="mt-8 text-center text-[11px] uppercase tracking-[0.32em] text-white/40">
          Scroll · the wheel turns with you
        </p>
      </div>
    </div>
  );
}
