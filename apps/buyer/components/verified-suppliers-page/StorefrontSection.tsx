'use client';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Fingerprint,
  Scale,
  Factory,
  Activity,
  ClipboardCheck,
  FileCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { storefrontItems } from './constants';

const trustSignals = [
  { label: 'Verified Identity',      icon: Fingerprint,    accent: '#034189', pos: { left: '50%',  top: '-15%' } },
  { label: 'Compliance Passed',      icon: Scale,          accent: '#643AFF', pos: { left: '155%', top: '8%'   } },
  { label: 'Facility Validated',     icon: Factory,        accent: '#00C461', pos: { left: '155%', top: '82%'  } },
  { label: 'Active Monitoring',      icon: Activity,       accent: '#FF6E4D', pos: { left: '50%',  top: '115%' } },
  { label: 'Audit Trail Available',  icon: ClipboardCheck, accent: '#FF5561', pos: { left: '-60%', top: '82%'  } },
  { label: 'Documentation Verified', icon: FileCheck,      accent: '#034189', pos: { left: '-60%', top: '8%'   } },
];

const regionalStatus = [
  { region: 'United States', code: 'US', status: 'OFAC list' },
  { region: 'European Union', code: 'EU', status: 'EU consolidated list' },
  { region: 'United Nations', code: 'UN', status: 'UN sanctions list' },
  { region: 'PEP', code: 'PEP', status: 'Politically-exposed-persons databases' },
];

export function StorefrontSection() {
  return (
    <section
      id="storefront"
      className="relative isolate overflow-hidden bg-navy py-28 text-white"
    >
      {/* Ambient gradient field */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, rgba(3,65,137,0.55), transparent 70%), radial-gradient(40% 40% at 80% 100%, rgba(100,58,255,0.35), transparent 70%), radial-gradient(40% 40% at 15% 90%, rgba(0,196,97,0.25), transparent 70%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(closest-side at 50% 50%, black 0%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(closest-side at 50% 50%, black 0%, transparent 75%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span
            className="text-xs font-bold uppercase tracking-[0.25em]"
            style={{ color: '#FF6E4D' }}
          >
            On a verified storefront
          </span>
          <h2 className="mt-4 text-4xl font-bold tracking-tight md:text-5xl">
            What you see on a verified storefront.
          </h2>
          <p className="mt-4 text-base text-white/70">
            You&rsquo;re not reading a sales pitch. You&rsquo;re reading a verified profile.
          </p>
        </div>

        {/* Badge + orbital signals */}
        <div
          className="relative mx-auto mt-11 max-w-5xl"
          style={{ marginTop: '2rem', paddingTop: '3rem', paddingBottom: '3rem' }}
        >
          {/* Central badge — orbital labels live inside so chip % coords are relative
              to the badge element itself and always stay centred on it */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto aspect-square w-[280px] sm:w-[340px] md:w-[380px]"
            style={{ overflow: 'visible' }}
          >
            {/* Orbital signal labels — desktop only.
                rx/ry are expressed as % of badge dimensions so chips orbit the badge
                regardless of how wide the parent container is. */}
            <div
              className="pointer-events-none absolute inset-0 hidden md:block"
              style={{ overflow: 'visible' }}
            >
              {trustSignals.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div
                    key={s.label}
                    className="pointer-events-auto absolute"
                    style={{ left: s.pos.left, top: s.pos.top, transform: 'translate(-50%, -50%)' }}
                  >
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.08, duration: 0.5 }}
                    >
                      <div
                        className="flex items-center gap-2 rounded-full px-3 py-2 backdrop-blur-md"
                        style={{
                          border: '1px solid rgba(255,255,255,0.15)',
                          background: 'rgba(255,255,255,0.06)',
                          boxShadow: '0 8px 30px rgba(0,0,0,0.35)',
                        }}
                      >
                        <span
                          className="grid h-7 w-7 place-items-center rounded-full"
                          style={{
                            background: `color-mix(in oklab, ${s.accent} 28%, transparent)`,
                            boxShadow: `inset 0 0 0 1px ${s.accent}55`,
                          }}
                        >
                          <Icon className="h-3.5 w-3.5" style={{ color: s.accent }} />
                        </span>
                        <span className="whitespace-nowrap text-[11px] font-semibold tracking-wide text-white/90">
                          {s.label}
                        </span>
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
            {/* Outer glow */}
            <div
              aria-hidden
              className="absolute inset-0 animate-[pulse_4s_ease-in-out_infinite] rounded-full"
              style={{
                background: 'radial-gradient(closest-side, rgba(0,196,97,0.35), transparent 70%)',
                filter: 'blur(20px)',
              }}
            />
            {/* Spinning conic ring */}
            <motion.div
              aria-hidden
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'conic-gradient(from 0deg, #034189, #643AFF, #00C461, #FF6E4D, #FF5561, #034189)',
                mask: 'radial-gradient(closest-side, transparent 70%, black 71%, black 73%, transparent 74%)',
                WebkitMask:
                  'radial-gradient(closest-side, transparent 70%, black 71%, black 73%, transparent 74%)',
              }}
            />
            {/* Counter-rotating dashed ring */}
            <motion.div
              aria-hidden
              animate={{ rotate: -360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-6 rounded-full"
              style={{ border: '1px dashed rgba(255,255,255,0.15)' }}
            />

            {/* Inner medallion */}
            <div
              className="absolute inset-10 rounded-full p-[2px]"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.02) 40%, rgba(0,196,97,0.35))',
              }}
            >
              <div
                className="relative grid h-full w-full place-items-center rounded-full text-center"
                style={{
                  background:
                    'radial-gradient(120% 120% at 50% 0%, #0b3a78 0%, #061a36 55%, #04102a 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -40px 60px rgba(0,0,0,0.6), 0 30px 80px -20px rgba(3,65,137,0.8)',
                }}
              >
                {/* shimmer */}
                <div aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
                  <motion.div
                    initial={{ x: '-120%' }}
                    animate={{ x: '120%' }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', repeatDelay: 2 }}
                    className="absolute inset-y-0 w-1/3"
                    style={{
                      background:
                        'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)',
                      transform: 'skewX(-20deg)',
                    }}
                  />
                </div>

                <div className="relative flex flex-col items-center">
                  <div
                    className="grid h-16 w-16 place-items-center rounded-2xl"
                    style={{
                      background: 'linear-gradient(135deg, #00C461, #00a352)',
                      boxShadow:
                        '0 12px 30px -8px rgba(0,196,97,0.7), inset 0 1px 0 rgba(255,255,255,0.5)',
                    }}
                  >
                    <ShieldCheck className="h-9 w-9 text-white" />
                  </div>
                  <div className="mt-4 text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">
                    WTX · Bank-Grade
                  </div>
                  <div className="mt-1 text-2xl font-bold tracking-tight text-white">
                    Verified Supplier
                  </div>
                  <div
                    className="mt-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/80"
                    style={{ border: '1px solid rgba(255,255,255,0.15)', background: 'rgba(255,255,255,0.05)' }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: '#00C461', boxShadow: '0 0 8px #00C461' }}
                    />
                    KYC / KYB Cleared
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Mobile signal chips */}
          <div className="mt-10 grid grid-cols-2 gap-2 md:hidden">
            {trustSignals.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className="flex items-center gap-2 rounded-full px-3 py-2"
                  style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.04)' }}
                >
                  <Icon className="h-3.5 w-3.5" style={{ color: s.accent }} />
                  <span className="text-[11px] font-semibold text-white/90">{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Credibility metrics row */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-4"
        >
          <div
            className="rounded-2xl p-5 backdrop-blur"
            style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              Compliance basis
            </div>
            <div className="mt-2 text-lg font-semibold leading-snug">Bank-grade KYC / KYB</div>
            <div className="mt-3 text-xs text-white/60">
              The same stack regulated banks use to onboard their own customers.
            </div>
          </div>

          <div
            className="rounded-2xl p-5 backdrop-blur"
            style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              Active monitoring
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span
                  className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
                  style={{ background: '#00C461' }}
                />
                <span
                  className="relative inline-flex h-2.5 w-2.5 rounded-full"
                  style={{ background: '#00C461' }}
                />
              </span>
              <span className="text-lg font-semibold">Continuous</span>
            </div>
            <div className="mt-3 text-xs text-white/60">
              Sanctions and AML re-screening in real time.
            </div>
          </div>

          <div
            className="rounded-2xl p-5 backdrop-blur"
            style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              Re-verification
            </div>
            <div className="mt-2 text-lg font-semibold leading-snug">On material change</div>
            <div className="mt-3 flex items-start gap-1.5 text-xs text-white/60">
              <Clock className="mt-0.5 h-3 w-3 flex-shrink-0" />
              Ownership, address, banking, or certification updates trigger a fresh review.
            </div>
          </div>

          <div
            className="rounded-2xl p-5 backdrop-blur"
            style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">
              Regional status
            </div>
            <div className="mt-3 grid grid-cols-2 gap-1.5">
              {regionalStatus.map((r) => (
                <div
                  key={r.code}
                  className="flex items-center gap-1.5 rounded-md px-2 py-1"
                  style={{ background: 'rgba(255,255,255,0.05)' }}
                  title={r.status}
                >
                  <CheckCircle2 className="h-3 w-3 flex-shrink-0" style={{ color: '#00C461' }} />
                  <span className="text-[10px] font-semibold text-white/80">{r.code}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* What stands behind the badge */}
        <div className="mx-auto mt-20 max-w-5xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/40">
              What stands behind the badge
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {storefrontItems.map((it, i) => (
              <motion.li
                key={it.label}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 rounded-xl p-4 backdrop-blur-sm"
                style={{ border: '1px solid rgba(255,255,255,0.10)', background: 'rgba(255,255,255,0.03)' }}
              >
                <div
                  className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-lg text-white"
                  style={{ background: '#034189' }}
                >
                  <it.icon className="h-4 w-4" />
                </div>
                <span className="pt-1.5 text-sm text-white/85">{it.label}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
