'use client';
import { motion } from 'framer-motion';
import { BadgeCheck, Banknote, FileCheck2, PackageSearch } from 'lucide-react';

const prep = [
  {
    icon: FileCheck2,
    title: 'Business registration',
    body: 'Incorporation papers or equivalent for your entity.',
  },
  {
    icon: BadgeCheck,
    title: 'Beneficial owners',
    body: "ID for anyone holding 25%+ of the entity.",
  },
  {
    icon: Banknote,
    title: 'Company bank account',
    body: "For verification only — you don't fund anything yet.",
  },
  {
    icon: PackageSearch,
    title: 'Your first sourcing brief',
    body: 'Product, volume, target origin, delivery window.',
  },
];

export function PrepSection() {
  return (
    <section id="prep" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-accent-orange">
            Before you start
          </p>
          <h2 className="mt-3 text-3xl font-bold text-black md:text-5xl">
            10 minutes of prep saves you a week.
          </h2>
        </div>
        <p className="text-muted-foreground">
          Have these ready and the rest of the path is short. Not sure where to find one of these?
          The Training Center has a 2-minute walkthrough for each.
        </p>
      </div>

      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {prep.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: i * 0.06 }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
          >
            <span className="absolute right-4 top-4 font-mono text-xs text-muted-foreground opacity-50">
              0{i + 1}
            </span>
            <span
              className="grid h-11 w-11 place-items-center rounded-xl text-primary"
              style={{ backgroundColor: 'rgba(3, 65, 137, 0.1)' }}
            >
              <p.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-semibold text-navy">{p.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
            <span className="prep-card-bar" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
