'use client';

/**
 * HeroSection — Trade Assurance / Learn More page (Buyer side)
 *
 * Full-viewport hero displayed at the top of /trade-assurance/learn-more.
 *
 * Layout layers (back → front):
 *   1. Background image (opacity-25) — dimmed shipping-port photo from Unsplash
 *   2. Solid black overlay (bg-black/60) — ensures text contrast regardless of image content
 *   3. Ink gradient (from-ink/80 → ink) — fades the bottom into the page background color
 *   4. Grid texture (bg-grid, opacity-30) — subtle dot/line pattern for visual depth
 *   5. Content — badge, headline, subtext, CTA buttons, stat cards
 *
 * Animations: framer-motion (motion/react) — each content block fades + slides up with
 * staggered delays so the hero feels alive on first load.
 *
 * Stat cards at the bottom (6 layers / 100% KYC / 0 PII / 24-7) are rendered from a
 * plain array so adding or removing a stat only requires editing that array.
 *
 * Color tokens used (defined in Tailwind config):
 *   - `ink`    — near-black brand background
 *   - `emerald`— brand accent green
 */

// NOTE: The original Bootstrap-based HeroSection (props: imageUrl, headingText, subText)
// has been replaced by this self-contained component. The old code is kept below for reference.
//
// import Image, { StaticImageData } from 'next/image';
// import React from 'react';
// interface HeroSectionProps {
//   imageUrl: string | StaticImageData;
//   headingText: string;
//   subText?: string;
// }
// const HeroSection: React.FC<HeroSectionProps> = ({ imageUrl, headingText = '', subText = '' }) => {
//   return (
//     <header className="d-flex flex-column position-relative min-vh-50 w-100 overflow-hidden text-white fw-bold justify-content-center px-5 py-5">
//       <Image src={imageUrl} alt="Hero background" className="position-absolute h-100 w-100 object-cover top-0 start-0" />
//       <h1 className="text-white position-relative w-75 max-w-100 px-3 fs-1">{headingText}</h1>
//       {subText && <p className="text-secondary position-relative w-75 max-w-100 px-3 fs-6">{subText}</p>}
//     </header>
//   );
// };
// export default HeroSection;

import { motion } from "motion/react";
import { ShieldCheck, ArrowRight } from "lucide-react";

// External hero image — global shipping port visual (Unsplash, free to use)
const heroPort = "https://images.unsplash.com/photo-1577416412292-747c6607f055?auto=format&fit=crop&w=1920&q=80";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">

      {/* ── Background layers ── */}
      <div className="absolute inset-0">
        {/* Layer 1: hero image — low opacity so it acts as a subtle texture, not a distraction */}
        <img src={heroPort} alt="Global shipping port" className="h-full w-full object-cover opacity-25" width={1920} height={1080} />

        {/* Layer 2: solid black overlay — strengthens contrast so white text is always readable */}
        <div className="absolute inset-0 bg-black/60" />

        {/* Layer 3: gradient — blends bottom of hero smoothly into the ink-colored page below */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/85 to-ink" />

        {/* Layer 4: grid texture — decorative pattern, defined in tailwind.config as bg-grid */}
        <div className="absolute inset-0 bg-grid opacity-30" />
      </div>

      {/* ── Foreground content ── */}
      <div className="relative mx-auto max-w-7xl px-6 pt-32 pb-24 md:pt-40 md:pb-32">

        {/* Badge / pill label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white/80"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
          WTX Trade Assurance
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mt-6 max-w-4xl text-balance text-5xl font-semibold leading-[1.05] md:text-7xl"
        >
          Every global trade is a <span className="text-emerald">leap of faith.</span>
          <br />
          WTX is the rail beneath the leap.
        </motion.h1>

        {/* Supporting paragraph */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25 }}
          className="mt-8 max-w-2xl text-lg text-white/70"
        >
          Verification, payments, custody and audit infrastructure engineered so that funds, goods,
          and accountability move in lockstep, with proof at every step.
        </motion.p>

        {/* CTA buttons — primary scrolls to #layers section, secondary scrolls to #story section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <a href="#layers" className="group inline-flex items-center gap-2 rounded-full bg-emerald px-6 py-3 text-sm font-semibold text-ink transition hover:bg-emerald/90">
            Explore the 6 layers <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
          </a>
          <a href="#story" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white/90 hover:bg-white/5">
            Read the story
          </a>
        </motion.div>

        {/* Stat cards — add/remove objects in this array to update the displayed stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mt-20 grid grid-cols-2 gap-4 md:grid-cols-4"
        >
          {[
            { k: "6",     v: "Protection layers" },
            { k: "100%",  v: "KYC / KYB verified" },
            { k: "0",     v: "PII on chain" },
            { k: "24/7",  v: "Integrity tracking" },
          ].map((s, i) => (
            <motion.div
              key={s.v}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
            >
              <div className="font-display text-3xl text-emerald">{s.k}</div>
              <div className="mt-1 text-sm text-white/60">{s.v}</div>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
}
