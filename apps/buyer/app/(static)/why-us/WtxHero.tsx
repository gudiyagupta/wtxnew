'use client';

import { motion } from "motion/react";
import { ShieldCheck, ArrowRight } from "lucide-react";

const heroPort =
  "https://images.unsplash.com/photo-1605281317010-fe5ffe798166?auto=format&fit=crop&w=1920&q=80";

export default function WtxHero() {
  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      <img
        src={heroPort}
        alt="Cargo containers stacked at an international shipping port"
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-hero" />

      <div className="relative mx-auto w-full max-w-6xl px-6 py-28">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-emerald" />
            Direct access to verified producers.
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.05] text-white text-balance sm:text-5xl lg:text-6xl">
            Why WTX, and how sourcing actually works.
          </h1>

          <p className="mt-6 max-w-2xl text-lg text-white/85 sm:text-xl">
            Direct access to verified producers. Without the middlemen who built
            their business on you not having it.
          </p>

          <p className="mt-5 max-w-2xl text-base text-white/70">
            For most importers, distributors, and food businesses, "sourcing"
            still means a broker, a translator, a quality complaint that goes
            nowhere, a wire transfer that lost 8% to FX, and a shipment that
            arrived two weeks late with no traceable history. We didn't build WTX
            to compete with that system. We built it to replace it.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#start"
              className="inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-base font-semibold text-ink shadow-glow transition-transform hover:scale-[1.03]"
            >
              Start sourcing <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#rebuilt"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/5 px-6 py-3 text-base font-semibold text-white backdrop-blur transition-colors hover:bg-white/15"
            >
              See what we rebuilt
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
