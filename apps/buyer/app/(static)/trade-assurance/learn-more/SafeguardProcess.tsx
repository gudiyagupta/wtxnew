'use client';

import { motion } from "motion/react";
import { UserCheck, Landmark, GitBranch, FileLock2, Radar, ShieldCheck } from "lucide-react";

const layers = [
  {
    n: "01",
    icon: UserCheck,
    accent: "var(--emerald)",
    title: "Verified Participants",
    lede: "KYC / KYB before any transaction. Ultimate beneficial owner identification. Continuous AML, sanctions, and PEP screening.",
    body: "You are not transacting with a stranger behind a screen. You are transacting with a verified business whose identity, ownership, and standing have been authenticated by the same compliance stack regulated banks use. If verification can't be completed, the participant doesn't transact on WTX. Full stop.",
  },
  {
    n: "02",
    icon: Landmark,
    accent: "var(--navy)",
    title: "Escrow on Regulated Rails",
    lede: "Funds move into escrow held at a U.S.-regulated banking partner, not WTX, not the seller, not a processor's overnight pool.",
    body: "They sit in a regulated escrow account against your specific order, with a virtual account reference to the order it belongs to. Funds don't release because the seller asks. They release because the Conditional Release Engine says every milestone cleared.",
  },
  {
    n: "03",
    icon: GitBranch,
    accent: "var(--violet)",
    title: "Conditional Release Engine",
    lede: "Payment is held until every verified milestone clears, inspection, customs, logistics, and buyer confirmation.",
    body: "Each milestone is verified by an independent system. Once they clear, payment releases automatically, split payouts in one transaction; farmer, freight, each with separate ledger entries. The seller knows exactly what triggers payment. The buyer knows exactly what their money is waiting on. The deal has rules. The rules execute themselves.",
  },
  {
    n: "04",
    icon: FileLock2,
    accent: "var(--coral)",
    title: "Digital Sellable Receipt",
    lede: "Every paid order generates a tamper-evident blockchain proof of transaction, transferable only by deliberate QR or NFC Swipe-In.",
    body: "The DSR is custody made visible. You always know who holds the goods, who paid for them, and what state of the chain they're in. DSRs can also be transferred on the Secondary Marketplace, liquidate a commitment mid-pipeline, or acquire goods already moving. No other platform offers a liquid market for in-transit food.",
  },
  {
    n: "05",
    icon: Radar,
    accent: "var(--emerald)",
    title: "Integrity Tracker",
    lede: "Real-time location, temperature and humidity for every shipment, across truck, rail, air and sea.",
    body: "The signal doesn't drop. As of 2026, when in-house IoT loses contact, the Carrier ID Bridge falls back to public-data APIs: AIS for sea, OpenSky for air, FMCSA and Project44 for trucking, Railinc for rail. The dot keeps moving even when the device goes dark.",
  },
  {
    n: "06",
    icon: ShieldCheck,
    accent: "var(--violet)",
    title: "Blockchain-Anchored Audit Trails",
    lede: "Every transaction event hash-anchored to a tamper-evident audit log. No PII. No financial data. Just cryptographic proof.",
    body: "Order placed, quote accepted, milestone cleared, payment released, custody transferred, every event is anchored in the order it happened, exactly when it happened. If a dispute escalates, the record is mathematically defensible.",
  },
];

export default function SafeguardProcess() {
  return (
    <section id="layers" className="bg-white py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="text-xs uppercase tracking-[0.2em] text-primary">Not a guarantee. An infrastructure.</div>
          <h2 className="mt-3 text-balance text-4xl font-semibold text-ink md:text-5xl">
            Six layers of protection,<br/>
            <span className="text-primary">activated automatically.</span>
          </h2>
          <p className="mt-5 text-lg text-ink/70">
            Buyer Protection isn't a buyer-protection policy bolted onto a marketplace. It's the operating
            infrastructure underneath every transaction.
          </p>
        </motion.div>

        <div className="mt-16 space-y-6">
          {layers.map((l, i) => {
            const Icon = l.icon;
            return (
              <motion.article
                key={l.n}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                className="group grid gap-8 overflow-hidden rounded-3xl border border-border bg-surface/50 p-8 transition hover:border-primary/30 hover:shadow-xl md:grid-cols-12 md:p-10"
              >
                <div className="md:col-span-1">
                  <div className="font-display text-5xl text-ink/15 transition group-hover:text-primary/40">{l.n}</div>
                </div>
                <div className="md:col-span-11">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                      style={{ background: l.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-display text-2xl font-semibold text-ink md:text-3xl">{l.title}</h3>
                  </div>
                  <p className="mt-5 text-lg font-medium text-ink/85">{l.lede}</p>
                  <p className="mt-3 text-base text-ink/65">{l.body}</p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
