'use client';
import { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  Lock,
  Fingerprint,
  Scale,
  Factory,
  Activity,
  ClipboardCheck,
  ScanSearch,
  CheckCircle2,
  Plus,
  Minus,
} from 'lucide-react';
import { verifyPillars } from './constants';

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

const trustStages = [
  { code: 'S1', stage: 'Identity Verification', icon: Fingerprint, accent: '#034189', detail: verifyPillars[0] },
  { code: 'S2', stage: 'Compliance Screening', icon: Scale, accent: '#643AFF', detail: verifyPillars[2] },
  { code: 'S3', stage: 'Facility Validation', icon: Factory, accent: '#00C461', detail: verifyPillars[4] },
  { code: 'S4', stage: 'Operational Assessment', icon: Activity, accent: '#FF6E4D', detail: verifyPillars[1] },
  { code: 'S5', stage: 'Documentation Review', icon: ClipboardCheck, accent: '#FF5561', detail: verifyPillars[3] },
  { code: 'S6', stage: 'Continuous Monitoring', icon: ScanSearch, accent: '#034189', detail: verifyPillars[5] },
];

export function PillarsSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 80%', 'end 20%'],
  });
  const flowWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section className="relative overflow-hidden bg-secondary/40 py-24">
      {/* grid backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={container}
          className="mb-16 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]"
              style={{ color: '#00C461' }}
            >
              <Lock className="h-3.5 w-3.5" />
              What we verify
            </motion.span>
            <motion.h2
              variants={fadeUp}
              className="mt-3 text-4xl font-bold tracking-tight text-foreground md:text-5xl"
            >
              Six pillars. Cleared end-to-end.
            </motion.h2>
            <motion.p variants={fadeUp} className="mt-4 text-base text-muted-foreground">
              A sequenced trust pipeline — every supplier moves through six dependent stages.
              Verification strength compounds at each step.
            </motion.p>
          </div>
          <motion.div
            variants={fadeUp}
            className="flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-muted-foreground"
          >
            <span className="relative flex h-2 w-2">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                style={{ background: '#00C461' }}
              />
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ background: '#00C461' }}
              />
            </span>
            Bank-grade KYC / KYB
          </motion.div>
        </motion.div>

        {/* Workflow diagram */}
        <div ref={sectionRef} className="relative">
          {/* Trust strength meter */}
          <div className="mb-8 hidden md:block">
            <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              <span>Trust strength</span>
              <span>Cumulative verification</span>
            </div>
            <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full"
                style={{
                  width: flowWidth,
                  background:
                    'linear-gradient(90deg, #034189 0%, #643AFF 30%, #00C461 60%, #FF6E4D 80%, #FF5561 100%)',
                }}
              />
            </div>
          </div>

          {/* Nodes rail */}
          <div className="relative rounded-3xl border border-border bg-card/60 p-6 backdrop-blur-sm md:p-10">
            {/* connecting line desktop */}
            <div
              aria-hidden
              className="absolute left-10 right-10 top-[6.25rem] hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
            />
            <motion.div
              aria-hidden
              className="absolute left-10 top-[6.25rem] hidden h-px md:block"
              style={{
                width: flowWidth,
                background:
                  'linear-gradient(90deg, #034189, #643AFF, #00C461, #FF6E4D, #FF5561, #034189)',
                maxWidth: 'calc(100% - 5rem)',
              }}
            />

            <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-6 md:gap-3">
              {trustStages.map((s, i) => {
                const isOpen = openIdx === i;
                const Icon = s.icon;
                return (
                  <motion.li
                    key={s.stage}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="relative flex flex-col items-center text-center"
                  >
                    <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                      {s.code}
                    </div>

                    <button
                      onClick={() => setOpenIdx(isOpen ? null : i)}
                      className="group relative grid h-20 w-20 place-items-center rounded-2xl border bg-background transition-all duration-300 hover:scale-105"
                      style={{
                        borderColor: isOpen ? s.accent : 'var(--border)',
                        boxShadow: isOpen
                          ? `0 0 0 4px color-mix(in oklab, ${s.accent} 18%, transparent), 0 12px 32px -12px ${s.accent}`
                          : undefined,
                      }}
                      aria-expanded={isOpen}
                      aria-label={`Toggle ${s.stage} details`}
                    >
                      <span
                        aria-hidden
                        className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background: `radial-gradient(120% 120% at 50% 0%, ${s.accent}22, transparent 60%)`,
                        }}
                      />
                      <Icon className="h-8 w-8 transition-colors" style={{ color: s.accent }} />
                      <span
                        className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-background text-[10px] font-bold text-white"
                        style={{ background: s.accent }}
                      >
                        {i + 1}
                      </span>
                    </button>

                    <h3 className="mt-4 text-sm font-semibold leading-tight tracking-tight text-foreground">
                      {s.stage}
                    </h3>
                    <div
                      className="mt-1 text-[10px] font-bold uppercase tracking-[0.15em]"
                      style={{ color: s.accent }}
                    >
                      Stage {i + 1}
                    </div>

                    {/* mobile arrow connector */}
                    {i < trustStages.length - 1 && (
                      <div
                        aria-hidden
                        className="my-4 h-8 w-px bg-gradient-to-b from-border to-transparent md:hidden"
                      />
                    )}
                  </motion.li>
                );
              })}
            </ol>

            {/* Drawer */}
            <AnimatePresence mode="wait">
              {openIdx !== null && (
                <motion.div
                  key={openIdx}
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className="relative rounded-2xl border bg-background p-6 md:p-8"
                    style={{
                      borderColor: `color-mix(in oklab, ${trustStages[openIdx].accent} 35%, var(--border))`,
                    }}
                  >
                    <div
                      aria-hidden
                      className="absolute left-0 top-0 h-full w-1 rounded-l-2xl"
                      style={{ background: trustStages[openIdx].accent }}
                    />
                    <div className="grid gap-6 md:grid-cols-[1fr_2fr]">
                      <div>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                          Stage {openIdx + 1} of 6 · {trustStages[openIdx].code}
                        </div>
                        <h4 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
                          {trustStages[openIdx].stage}
                        </h4>
                        <div
                          className="mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                          style={{
                            background: `color-mix(in oklab, ${trustStages[openIdx].accent} 12%, transparent)`,
                            color: trustStages[openIdx].accent,
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Cleared as part of the verification stack
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          {trustStages[openIdx].detail.title}
                        </div>
                        <p className="mt-2 text-base leading-relaxed text-foreground/90">
                          {trustStages[openIdx].detail.body}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setOpenIdx(null)}
                      className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground transition hover:bg-secondary"
                      aria-label="Close stage details"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {openIdx === null && (
              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Plus className="h-3.5 w-3.5" />
                Select any stage to expand its verification controls
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
