'use client';
import React from 'react';
import { motion } from 'framer-motion';

type Corridor = {
  id: string;
  from: { label: string; flag: string; ccy: string };
  to: { label: string; flag: string; ccy: string };
  amount: string;
  status: 'Escrow held' | 'FX locked' | 'Settled' | 'Verified';
  delay: number;
  y: number;
};

const corridors: Corridor[] = [
  {
    id: 'us-in',
    from: { label: 'US Buyer', flag: '🇺🇸', ccy: 'USD' },
    to: { label: 'India Supplier', flag: '🇮🇳', ccy: 'INR' },
    amount: '$184,200',
    status: 'Escrow held',
    delay: 0,
    y: 64,
  },
  {
    id: 'de-br',
    from: { label: 'Germany Buyer', flag: '🇩🇪', ccy: 'EUR' },
    to: { label: 'Brazil Exporter', flag: '🇧🇷', ccy: 'BRL' },
    amount: '€96,500',
    status: 'FX locked',
    delay: 1.1,
    y: 168,
  },
  {
    id: 'jp-vn',
    from: { label: 'Japan Buyer', flag: '🇯🇵', ccy: 'JPY' },
    to: { label: 'Vietnam Producer', flag: '🇻🇳', ccy: 'VND' },
    amount: '¥12.4M',
    status: 'Settled',
    delay: 2.2,
    y: 272,
  },
];

const statusColor: Record<Corridor['status'], string> = {
  'Escrow held': '#643AFF',
  'FX locked': '#FF6E4D',
  Settled: '#00C461',
  Verified: '#00C461',
};

function Node({
  x,
  y,
  flag,
  label,
  ccy,
  align,
  delay,
}: {
  x: number;
  y: number;
  flag: string;
  label: string;
  ccy: string;
  align: 'start' | 'end';
  delay: number;
}) {
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
    >
      <circle
        cx={x}
        cy={y}
        r="20"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(255,255,255,0.18)"
      />
      <text x={x} y={y + 6} textAnchor="middle" fontSize="18">
        {flag}
      </text>
      <text
        x={align === 'start' ? x - 30 : x + 30}
        y={y - 2}
        textAnchor={align === 'start' ? 'end' : 'start'}
        fill="#fff"
        fontSize="12"
        fontWeight="600"
      >
        {label}
      </text>
      <text
        x={align === 'start' ? x - 30 : x + 30}
        y={y + 13}
        textAnchor={align === 'start' ? 'end' : 'start'}
        fill="rgba(255,255,255,0.5)"
        fontSize="10"
      >
        {ccy}
      </text>
    </motion.g>
  );
}

/** Evaluate one axis of a cubic bezier at parameter t ∈ [0,1] */
function cubicBez(t: number, p0: number, p1: number, p2: number, p3: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

/** Sample N+1 points along the S-curve bezier used for each corridor */
function bezierKeyframes(leftX: number, rightX: number, midX: number, y: number, n = 24) {
  const cx: number[] = [];
  const cy: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    cx.push(cubicBez(t, leftX, midX, midX, rightX));
    cy.push(cubicBez(t, y, y - 50, y + 50, y));
  }
  return { cx, cy };
}

export function SettlementNetwork() {
  const W = 560;
  const leftX = 110;
  const rightX = 450;
  const midX = (leftX + rightX) / 2;

  return (
    <div className="relative w-full">
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 backdrop-blur-sm shadow-card">
        <div className="mb-3 flex items-center justify-between px-2">
          <span className="flex items-center gap-2 text-xs font-medium text-white/70">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-green opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-green" />
            </span>
            Settlement network
          </span>
          <span className="text-xs tabular-nums text-white/60">
            Illustrative corridors
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} 340`}
          className="w-full"
          role="img"
          aria-label="Animated global settlement network connecting buyers and sellers"
        >
          <defs>
            {corridors.map((c) => (
              <linearGradient key={c.id} id={`grad-${c.id}`} x1="0" x2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.05)" />
                <stop
                  offset="50%"
                  stopColor={statusColor[c.status]}
                  stopOpacity="0.7"
                />
                <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
              </linearGradient>
            ))}
          </defs>

          {corridors.map((c) => {
            const path = `M ${leftX} ${c.y} C ${midX} ${c.y - 50}, ${midX} ${c.y + 50}, ${rightX} ${c.y}`;
            return (
              <g key={c.id}>
                {/* static rail */}
                <path
                  d={path}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1.5"
                />
                {/* animated flow along rail */}
                <motion.path
                  d={path}
                  fill="none"
                  stroke={`url(#grad-${c.id})`}
                  strokeWidth="3"
                  strokeDasharray="60 480"
                  initial={{ strokeDashoffset: 540 }}
                  animate={{ strokeDashoffset: [540, 0] }}
                  transition={{
                    duration: 3,
                    delay: c.delay,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />

                {/* moving packet — follows the S-curve bezier via sampled keyframes */}
                {(() => {
                  const kf = bezierKeyframes(leftX, rightX, midX, c.y);
                  return (
                    <motion.circle
                      r="5"
                      fill={statusColor[c.status]}
                      animate={{ cx: kf.cx, cy: kf.cy }}
                      transition={{
                        duration: 3,
                        delay: c.delay,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                    />
                  );
                })()}

                {/* currency label at midpoint */}
                <motion.g
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 3, delay: c.delay, repeat: Infinity }}
                >
                  <rect
                    x={midX - 34}
                    y={c.y - 11}
                    width="68"
                    height="22"
                    rx="11"
                    fill="rgba(10,13,18,0.85)"
                    stroke={statusColor[c.status]}
                    strokeOpacity="0.5"
                  />
                  <text
                    x={midX}
                    y={c.y + 4}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {c.from.ccy}→{c.to.ccy}
                  </text>
                </motion.g>

                {/* status pill */}
                <g transform={`translate(${rightX + 12}, ${c.y + 26})`}>
                  <rect
                    x="0"
                    y="0"
                    width="92"
                    height="20"
                    rx="10"
                    fill="rgba(255,255,255,0.06)"
                  />
                  <circle cx="11" cy="10" r="3.5" fill={statusColor[c.status]} />
                  <text
                    x="22"
                    y="14"
                    fill="rgba(255,255,255,0.8)"
                    fontSize="9.5"
                    fontWeight="500"
                  >
                    {c.status}
                  </text>
                </g>

                <Node
                  x={leftX}
                  y={c.y}
                  flag={c.from.flag}
                  label={c.from.label}
                  ccy={c.from.ccy}
                  align="start"
                  delay={c.delay * 0.15}
                />
                <Node
                  x={rightX}
                  y={c.y}
                  flag={c.to.flag}
                  label={c.to.label}
                  ccy={c.to.ccy}
                  align="end"
                  delay={c.delay * 0.15 + 0.1}
                />

                <text
                  x={midX}
                  y={c.y - 30}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  fontWeight="600"
                >
                  {c.amount}
                </text>
              </g>
            );
          })}
        </svg>

        {/* trust checkpoints */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {['KYC / KYB verified', 'Milestone escrow', 'Regulated rails'].map(
            (t, i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.15 }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="shrink-0"
                >
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="#00C461"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-[10px] font-medium leading-tight text-white/75">
                  {t}
                </span>
              </motion.div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
