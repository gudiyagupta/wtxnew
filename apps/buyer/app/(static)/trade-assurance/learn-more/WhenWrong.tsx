'use client';
import { motion } from "motion/react";
import { XCircle, PauseCircle, Clock, UserX, MessagesSquare } from "lucide-react";

const cases = [
  { icon: XCircle, color: "var(--rose)", title: "Inspection fails", body: "All parties can chat in real time with options for funds returning to the buyer. Automatically." },
  { icon: PauseCircle, color: "var(--coral)", title: "Delivery mismatch", body: "If delivery doesn't match the DSR, the chain pauses for review." },
  { icon: Clock, color: "var(--violet)", title: "Milestone timeout", body: "If a milestone times out, both parties are notified before escalation." },
  { icon: UserX, color: "var(--navy)", title: "Re-screen failure", body: "If a participant fails KYC or AML on re-screening, their account is suspended pending review." },
];

export default function WhenWrong() {
  return (
    <section className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid gap-8 md:grid-cols-2 md:items-end"
        >
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-primary">If something goes wrong</div>
            <h2 className="mt-3 text-balance text-4xl font-semibold text-ink md:text-5xl">
            Every transaction has a documented resolution path.
            </h2>
          </div>
          <div className="inline-flex items-center gap-3 self-start rounded-full bg-surface px-5 py-3 text-sm text-ink/70 md:self-end">
            <MessagesSquare className="h-4 w-4 text-emerald" />
            Realtime communication channels at any stage.
          </div>
        </motion.div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {cases.map((c, i) => {
            const Icon = c.icon;
            return (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className="rounded-3xl border border-border bg-surface p-6 transition hover:bg-white hover:shadow-lg"
              >
                <Icon className="h-6 w-6" style={{ color: c.color }} />
                <h3 className="mt-4 font-display text-lg font-semibold text-ink">{c.title}</h3>
                <p className="mt-2 text-sm text-ink/65">{c.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
