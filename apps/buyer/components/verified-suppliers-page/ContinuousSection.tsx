'use client';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { continuousChecks } from './constants';

const fadeUp = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } };
const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };

export function ContinuousSection() {
  return (
    <section id="continuous" className="bg-navy py-24 text-white">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          variants={container}
          className="mb-14 max-w-2xl"
        >
          <motion.span
            variants={fadeUp}
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: '#00C461' }}
          >
            Continuous, not one-time
          </motion.span>
          <motion.h2
            variants={fadeUp}
            className="mt-3 text-4xl font-bold tracking-tight"
          >
            Verification isn&rsquo;t a one-time event.
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-3 text-white/70">
            Once a supplier is verified, the work doesn&rsquo;t stop.
          </motion.p>
        </motion.div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {continuousChecks.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.07 }}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition hover:bg-white/[0.07]"
              style={{ borderColor: 'rgba(255,255,255,0.10)' }}
            >
              <c.icon className="h-6 w-6" style={{ color: '#00C461' }} />
              <h3 className="mt-4 font-semibold">{c.title}</h3>
              <p className="mt-2 text-sm text-white/65">{c.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 flex items-start gap-3 rounded-xl p-5"
          style={{
            border: '1px solid rgba(255,110,77,0.3)',
            background: 'rgba(255,110,77,0.10)',
          }}
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 flex-shrink-0"
            style={{ color: '#FF6E4D' }}
          />
          <p className="text-sm text-white/85">
            If a supplier fails any of these checks, they&rsquo;re{' '}
            <span className="font-semibold text-white">suspended pending review</span>. They
            don&rsquo;t transact on WTX while suspended.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
