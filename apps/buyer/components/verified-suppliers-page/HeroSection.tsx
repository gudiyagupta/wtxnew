'use client';
import { motion } from 'framer-motion';
import { ShieldCheck, ArrowRight, Play } from 'lucide-react';
import { heroImg } from './constants';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden isolate mt-16">
      <div className="absolute inset-0 z-0 gradient-primary" />
      <div className="absolute inset-0 z-0 opacity-30">
        <img
          src={heroImg}
          alt=""
          width={1536}
          height={1024}
          className="h-full w-full object-cover"
          style={{ mixBlendMode: 'overlay' }}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-white"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs backdrop-blur">
            <ShieldCheck className="h-3.5 w-3.5" style={{ color: '#00C461' }} />
            Bank-grade KYC / KYB
          </div>
          <h1 className="text-5xl text-white font-bold leading-tight tracking-tight md:text-6xl">
            Verified Suppliers
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/85">
            A &ldquo;verified&rdquo; badge is only as good as what stands behind it.{' '}
            <span className="font-semibold text-white">Ours stands behind a regulated bank.</span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:scale-[1.02]"
            >
              Browse verified suppliers <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="/login"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Post an RFQ
            </a>
            <a
              href="#watch"
              className="inline-flex items-center gap-2 rounded-md px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <Play className="h-4 w-4" style={{ color: '#00C461' }} />
              Watch the 3-minute walkthrough
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative"
        >
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <div className="flex items-center gap-2 text-sm font-medium text-white">
                <ShieldCheck className="h-4 w-4" style={{ color: '#00C461' }} />
                Verified Storefront
              </div>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ background: '#00C461' }}
              >
                Active
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 text-sm text-white/90">
              {[
                ['Entity', 'Verified'],
                ['UBO (≥25%)', 'Identified'],
                ['OFAC / EU / UN', 'Screened'],
                ['Certifications', 'Reviewed'],
                ['Performance', 'Tracked'],
                ['Re-screening', 'Continuous'],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white/5 p-3">
                  <div className="text-[11px] uppercase tracking-wider text-white/60">{k}</div>
                  <div className="mt-1 font-medium">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
