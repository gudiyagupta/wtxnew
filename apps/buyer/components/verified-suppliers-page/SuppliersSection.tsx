'use client';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { supplierTracks } from './constants';

export function SuppliersSection() {
  return (
    <section className="bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 max-w-2xl">
          <span
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: '#643AFF' }}
          >
            For prospective suppliers
          </span>
          <h2 className="mt-3 text-4xl font-bold tracking-tight text-foreground">
            Three networks. One verification standard.
          </h2>
          <p className="mt-3 text-muted-foreground">
            If you&rsquo;re a farmer, cooperative, processor, packer, distributor, or logistics provider
            considering joining WTX as a verified supplier, start here. Verification is selective and
            rigorous. We&rsquo;re not the right fit for everyone. We are the right fit for operators who treat
            compliance as infrastructure, not friction.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {supplierTracks.map((t, i) => (
            <motion.a
              href={t.loginUrl}
              target="_blank"
              rel="noopener noreferrer"
              key={t.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -6 }}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card"
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={t.image}
                  alt={t.title}
                  loading="lazy"
                  width={1024}
                  height={768}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div
                  className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-lg text-white"
                  style={{ background: '#034189' }}
                >
                  <t.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold text-foreground">
                  Apply to join the {t.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{t.body}</p>
                <div
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium"
                  style={{ color: '#034189' }}
                >
                  Start application
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
