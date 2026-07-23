'use client';
import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

// Deterministic pseudo-random — keeps SSR + client identical
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

type Node = { id: number; x: number; y: number; r: number };
type Edge = { a: number; b: number; d: number };

function buildNetwork() {
  const rand = seeded(7);
  const nodes: Node[] = Array.from({ length: 38 }, (_, i) => ({
    id: i,
    x: rand() * 100,
    y: rand() * 100,
    r: 0.4 + rand() * 0.8,
  }));

  const edges: Edge[] = [];
  nodes.forEach((n, i) => {
    const candidates = nodes
      .map((m, j) => ({ j, d: Math.hypot(n.x - m.x, n.y - m.y) }))
      .filter((c) => c.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    candidates.forEach((c) => {
      if (!edges.some((e) => (e.a === c.j && e.b === i) || (e.a === i && e.b === c.j))) {
        edges.push({ a: i, b: c.j, d: c.d });
      }
    });
  });

  return { nodes, edges };
}

const PILLARS = [
  "Every transaction.",
  "Every verification.",
  "Every shipment.",
  "One infrastructure layer.",
];

export function Closing() {
  const reduce = useReducedMotion();
  const { nodes, edges } = useMemo(buildNetwork, []);

  return (
    <section className="relative isolate flex min-h-screen w-full items-center overflow-hidden bg-ink text-white">
      {/* Deep gradient wash */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 35%, rgba(3,65,137,0.55) 0%, rgba(10,13,18,0) 60%), radial-gradient(circle at 15% 90%, rgba(0,196,97,0.18) 0%, transparent 45%), radial-gradient(circle at 85% 10%, rgba(100,58,255,0.22) 0%, transparent 45%)",
        }}
      />

      {/* Network visualization — edges via SVG, nodes via CSS divs for perfect circles */}
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="edgeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00C461" stopOpacity="0.0" />
            <stop offset="50%" stopColor="#00C461" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#643AFF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Edges */}
        {edges.map((e, i) => {
          const a = nodes[e.a];
          const b = nodes[e.b];
          const opacity = Math.max(0.05, 0.35 - e.d / 80);
          return (
            <motion.line
              key={`e-${i}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(255,255,255,0.18)"
              strokeWidth={0.08}
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, delay: (i % 24) * 0.04, ease: "easeOut" }}
            />
          );
        })}
      </svg>

      {/* CSS nodes — rendered as divs so they stay perfectly circular regardless of viewport */}
      <div aria-hidden className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
        {nodes.map((n, i) => {
          const sizePx = Math.round(6 + n.r * 8);
          return (
            <motion.div
              key={`n-${n.id}`}
              className="absolute rounded-full"
              style={{
                left: `${n.x}%`,
                top: `${n.y}%`,
                width: sizePx,
                height: sizePx,
                transform: "translate(-50%, -50%)",
                background: "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 100%)",
                boxShadow: `0 0 ${sizePx * 1.5}px ${sizePx * 0.6}px rgba(255,255,255,0.18)`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 0.55, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 + (i % 12) * 0.04 }}
            />
          );
        })}
      </div>

      {/* Animated pulses along select edges */}
      {!reduce && (
        <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
          {edges.slice(0, 14).map((e, i) => {
            const a = nodes[e.a];
            const b = nodes[e.b];
            return (
              <motion.div
                key={`p-${i}`}
                className="absolute rounded-full"
                style={{
                  width: 6,
                  height: 6,
                  background: "#00C461",
                  boxShadow: "0 0 8px 3px rgba(0,196,97,0.6)",
                  transform: "translate(-50%, -50%)",
                }}
                initial={{ left: `${a.x}%`, top: `${a.y}%`, opacity: 0 }}
                animate={{
                  left: [`${a.x}%`, `${b.x}%`],
                  top: [`${a.y}%`, `${b.y}%`],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 2.4 + (i % 5) * 0.4,
                  repeat: Infinity,
                  delay: i * 0.35,
                  ease: "easeInOut",
                }}
              />
            );
          })}
        </div>
      )}

      {/* Subtle grid */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse at center, black 25%, transparent 70%)",
        }}
      />

      {/* Vignette */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(10,13,18,0.85) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-32 text-center md:py-40">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-white/70 backdrop-blur"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald" />
          </span>
          WTX Live Infrastructure
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-10 max-w-5xl text-balance font-display text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-7xl"
        >
          The Future of Supply Chains{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(110deg, #ffffff 0%, #9bbcff 35%, #00C461 70%, #ffffff 100%)",
            }}
          >
            Already Exists
          </span>
          .
        </motion.h2>

        {/* Supporting pillars */}
        <div className="mx-auto mt-14 max-w-4xl">
          <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((line, i) => (
              <motion.div
                key={line}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.35 + i * 0.12 }}
                className="relative bg-ink/40 px-6 py-7"
              >
                <div className="text-[10px] font-medium uppercase tracking-[0.3em] text-emerald/80">
                  0{i + 1}
                </div>
                <div className="mt-3 font-display text-lg font-medium text-white md:text-xl">
                  {line}
                </div>
                {i < PILLARS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute right-0 top-1/2 hidden h-8 w-px -translate-y-1/2 bg-white/10 lg:block"
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.9 }}
          className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link
            href="/"
            className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-ink transition hover:bg-emerald hover:text-ink"
          >
            Operate on WTX
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#layers"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 py-3.5 text-sm font-medium text-white/80 backdrop-blur transition hover:border-white/40 hover:text-white"
          >
            See the infrastructure
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 1.3 }}
          className="mt-16 text-[11px] uppercase tracking-[0.32em] text-white/35"
        >
          Buyer Protection · The default state of every  transaction        </motion.div>
      </div>
    </section>
  );
}
