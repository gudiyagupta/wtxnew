'use client';
import 'apps/buyer/app/(static)/get-to-know-us/get-to-know-us.min.css';
import { motion } from 'framer-motion';
import { useState } from 'react';
import {
  ShoppingCart,
  Globe2,
  Factory,
  Truck,
  Banknote,
  ShieldCheck,
  Landmark,
  IdCard,
  Sparkles,
} from 'lucide-react';

type EcoNode = {
  id: string;
  label: string;
  Icon: typeof ShoppingCart;
  color: string;
  angle: number;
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

export function EcosystemMap() {
  const [active, setActive] = useState<string>('payments');
  const activeNode = ECO_NODES.find((n) => n.id === active) ?? ECO_NODES[0];

  const RX = 38;
  const RY = 36;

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
          <div className="absolute" style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}>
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
                </div>
                <div className="text-[8px] sm:text-[9px] md:text-[11px] lg:text-xs font-semibold leading-tight px-1">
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
                style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }}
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
                  style={{ background: 'transparent', border: 'none', padding: 0 }}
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
                style={{ color: activeNode.color, width: '1.25rem', height: '1.25rem' }}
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
