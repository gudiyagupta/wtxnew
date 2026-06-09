'use client';

import { motion } from "motion/react";
import { UserPlus, CalendarClock, GraduationCap, ArrowRight } from "lucide-react";

const actions = [
  { icon: UserPlus, title: "Create your buyer account", href: "/register", comingSoon: false },
  { icon: CalendarClock, title: "Schedule onboarding", note: "with a U.S. specialist", href: null, comingSoon: true },
  { icon: GraduationCap, title: "Visit the Training Center", note: "", href: null, comingSoon: true },
];

export default function FinalCtaSection() {
  return (
    <section id="start" className="bg-ink py-24 text-white">
      <div className="mx-auto max-w-5xl px-6 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-balance sm:text-5xl"
        >
          Start sourcing the way it should have always worked.
        </motion.h2>

        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {actions.map((a, i) => (
            <motion.a
              key={a.title}
              href={a.comingSoon ? undefined : a.href ?? undefined}
              onClick={a.comingSoon ? (e) => e.preventDefault() : undefined}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.1 }}
              className="group rounded-3xl border border-white/10 bg-white/[0.04] p-7 text-left transition-colors hover:bg-white/[0.08]"
              style={a.comingSoon ? { cursor: "default" } : undefined}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald text-ink">
                <a.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold">{a.title}</h3>
              <p className="mt-1 text-sm text-white/60">{a.note}</p>
              {a.comingSoon ? (
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white/40">
                  Coming Soon
                </span>
              ) : (
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald">
                  Go <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              )}
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
