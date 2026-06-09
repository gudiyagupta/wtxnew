'use client';
import { motion } from 'framer-motion';
import { XCircle, CheckCircle2 } from 'lucide-react';
import { protections } from './constants';

export function ProtectionSection() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 max-w-2xl">
          <span
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: '#FF5561' }}
          >
            What this protects you from
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
            Risks you no longer have to carry.
          </h2>
          <p className="mt-3 text-muted-foreground">
            When you transact with a WTX-verified supplier, you don&rsquo;t have to worry about:
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {protections.map((p, i) => (
            <motion.div
              key={p}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="flex items-start gap-3 rounded-xl border border-border bg-card p-5"
            >
              <XCircle
                className="mt-0.5 h-5 w-5 flex-shrink-0"
                style={{ color: '#FF5561' }}
              />
              <p className="text-sm text-foreground">{p}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-border bg-secondary/60 p-5">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 flex-shrink-0"
            style={{ color: '#00C461' }}
          />
          <p className="text-sm text-muted-foreground">
            These aren&rsquo;t theoretical risks. They&rsquo;re what global B2B sourcing has felt like for
            decades.
          </p>
        </div>
      </div>
    </section>
  );
}
