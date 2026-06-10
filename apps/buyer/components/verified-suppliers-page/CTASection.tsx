'use client';
import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

export function CTASection() {
  return (
    <section id="cta" className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-5xl px-6 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-4xl font-bold tracking-tight md:text-5xl"
        >
          Source from verified suppliers, today.
        </motion.h2>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold text-white transition hover:scale-[1.02]"
            style={{ background: '#034189' }}
          >
            Browse verified suppliers <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="/login"
            className="inline-flex items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold transition hover:scale-[1.02]"
            style={{ background: '#00C461', color: '#0A0D12' }}
          >
            Post an RFQ — 2 minutes
          </a>
          <a
            href="#watch"
            className="inline-flex items-center gap-2 rounded-md border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            <Play className="h-4 w-4" /> Watch the walkthrough
          </a>
        </div>
      </div>
    </section>
  );
}
