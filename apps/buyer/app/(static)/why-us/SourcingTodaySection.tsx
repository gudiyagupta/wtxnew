'use client';

import { motion } from "motion/react";
import {
  Layers,
  Building2,
  Ship,
  ClipboardList,
  Truck,
  Store,
} from "lucide-react";
import { ArrowRight } from "lucide-react";

const chain = [
  { icon: Building2, label: "Local aggregator" },
  { icon: ClipboardList, label: "Exporter" },
  { icon: Ship, label: "Freight forwarder" },
  { icon: Truck, label: "Importer of record" },
  { icon: Store, label: "Domestic distributor" },
];

const oldWays = [
  {
    title: "Through a broker",
    body: "Opaque margin, no visibility into the source, payment risk you can't underwrite.",
    color: "var(--accent-coral)",
  },
  {
    title: "Through an open wholesale marketplace",
    body: "Anonymous listings, no real verification, no escrow worth the name, disputes settled in the seller's jurisdiction.",
    color: "var(--accent-rose)",
  },
  {
    title: "Direct from a producer",
    body: "Only possible if you fly to the origin country, build the relationship over years, and absorb the operational cost yourself.",
    color: "var(--accent-violet)",
  },
];

export default function SourcingTodaySection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24" id="today">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-mist px-4 py-1.5 text-sm font-semibold text-primary">
          <Layers className="h-4 w-4" /> The status quo
        </span>
        <h2 className="mt-5 max-w-3xl text-3xl font-bold text-ink sm:text-4xl text-balance">
          What sourcing looks like today, and why it still works that way.
        </h2>
        <p className="mt-5 max-w-3xl text-lg text-muted-foreground">
          Walk into the average global food trade today and you'll find a
          five-layer chain between the farm and your loading dock. Each layer
          marks the goods up. Each layer obscures the layer behind it. The system
          isn't broken because anyone wants it to be. It's broken because no one
          ever rebuilt the rails.
        </p>
      </motion.div>

      {/* Five-layer chain visual */}
      <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {chain.map((step, i) => (
          <motion.div
            key={step.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
            className="relative rounded-2xl border border-border bg-card p-5 shadow-card"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mist text-primary">
              <step.icon className="h-5 w-5" />
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Layer {i + 1}
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{step.label}</p>
            <span className="absolute right-3 top-3 text-xs font-bold text-coral">
              +markup
            </span>
          </motion.div>
        ))}
      </div>

      {/* Markup framing (no fabricated numbers) */}
      <div className="mt-14 rounded-3xl border border-border bg-card p-8 shadow-card">
        <div className="flex items-start gap-4">
          <ArrowRight className="mt-1 h-6 w-6 shrink-0 text-coral" />
          <p className="text-lg text-ink">
            Each layer marks the goods up. Each layer obscures the layer behind
            it. The system isn't broken because anyone wants it to be. It's
            broken because no one ever rebuilt the rails.
          </p>
        </div>
      </div>

      {/* Three old ways */}
      <div className="mt-16">
        <h3 className="text-2xl font-bold text-ink">
          For decades, the only ways to source were:
        </h3>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {oldWays.map((w, i) => (
            <motion.div
              key={w.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="rounded-2xl border border-border bg-card p-7 shadow-card"
            >
              <span
                className="block h-1.5 w-12 rounded-full"
                style={{ background: w.color }}
              />
              <h4 className="mt-5 text-lg font-bold text-ink">{w.title}</h4>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {w.body}
              </p>
            </motion.div>
          ))}
        </div>
        <p className="mt-10 text-xl font-semibold text-primary text-balance">
          WTX exists because none of those should still be the answer.
        </p>
      </div>
    </section>
  );
}
