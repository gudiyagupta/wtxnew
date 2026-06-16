'use client';

import { motion } from "motion/react";
import { FileText, Wallet, Activity, Anchor, ScanLine, ReceiptText } from "lucide-react";
const farmImg =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1280&q=80";

const steps = [
  {
    day: "Monday AM",
    icon: FileText,
    color: "#034189",
    title: "You post an RFQ",
    body: "By Monday afternoon, four verified producers in three countries have submitted quotes, each with documentation, certifications, and a Further Negotiation toggle.",
  },
  {
    day: "Tuesday",
    icon: Wallet,
    color: "#643aff",
    title: "You accept the Honduran cooperative's quote",
    body: "Funds move from your wallet into escrow that same hour, tied to your specific PO.",
  },
  {
    day: "Thursday",
    icon: Activity,
    color: "#00c461",
    title: "Integrity Tracker activates",
    body: "It comes online when the container leaves the farm, location, temperature and humidity streaming in real time.",
  },
  {
    day: "17 days later",
    icon: Anchor,
    color: "#ff6e4d",
    title: "Arrival at Long Beach",
    body: "You watch it cross to Puerto Cortés, board a vessel, transit, and arrive, cold chain unbroken, timeline matching the contract within 36 hours.",
  },
  {
    day: "On delivery",
    icon: ScanLine,
    color: "#ff5561",
    title: "Inspection & customs clear",
    body: "You confirm delivery via QR scan. The Conditional Release Engine splits the escrow, farmer in PIX, freight in USD ACH, in one transaction.",
  },
  {
    day: "Closed",
    icon: ReceiptText,
    color: "#034189",
    title: "Digital Settlement Receipt",
    body: "The audit trail is permanent. The farmer was paid fairly. The trade closed cleanly.",
  },
];

export default function SourcingFlowSection() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24" id="flow">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl"
      >
        <span className="inline-flex items-center gap-2 rounded-full bg-mist px-4 py-1.5 text-sm font-semibold text-primary">
          A real trade
        </span>
        <h2 className="mt-5 text-3xl font-bold text-ink sm:text-4xl text-balance">
          What a real sourcing flow looks like.
        </h2>
      </motion.div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* Timeline */}
        <ol
          id="flow-timeline"
          style={{
            listStyle: "none",
            margin: 0,
            padding: 0,
            position: "relative",
          }}
        >
          {/* Vertical line behind all dots */}
          <div
            style={{
              position: "absolute",
              left: "1.125rem",
              top: 0,
              bottom: 0,
              width: "2px",
              background: "oklch(.91 .01 256)",
              transform: "translateX(-50%)",
            }}
          />

          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.06 }}
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "row",
                alignItems: "flex-start",
                gap: "1rem",
                marginBottom: i === steps.length - 1 ? 0 : "2.25rem",
                paddingLeft: 0,
                position: "relative",
              }}
            >
              {/* Dot — absolutely centered on the vertical line */}
              <span
                style={{
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "2.25rem",
                  height: "2.25rem",
                  minWidth: "2.25rem",
                  borderRadius: "50%",
                  background: s.color,
                  color: "#fff",
                  boxShadow: "0 1px 3px rgba(0,0,0,.06),0 4px 12px rgba(0,0,0,.06)",
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <s.icon style={{ width: "1rem", height: "1rem", flexShrink: 0 }} />
              </span>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.025em",
                    color: "oklch(.45 .02 256)",
                  }}
                >
                  {s.day}
                </p>
                <h3
                  style={{
                    marginTop: "0.25rem",
                    fontSize: "1.125rem",
                    fontWeight: 700,
                    color: "oklch(.165 .018 256)",
                    lineHeight: 1.4,
                  }}
                >
                  {s.title}
                </h3>
                <p
                  style={{
                    marginTop: "0.375rem",
                    fontSize: "0.875rem",
                    lineHeight: 1.625,
                    color: "oklch(.45 .02 256)",
                  }}
                >
                  {s.body}
                </p>
              </div>
            </motion.li>
          ))}
        </ol>

        <div className="space-y-6">
          <img
            src={farmImg}
            alt="Aerial view of a Honduran farm cooperative on green terraced hills"
            width={1280}
            height={960}
            loading="lazy"
            className="w-full rounded-3xl border border-border object-cover shadow-card"
            style={{ display: "block", width: "100%", height: "280px", objectFit: "cover", borderRadius: "1.5rem" }}
          />
          <div className="rounded-3xl bg-gradient-navy p-8 text-white shadow-glow">
            <p className="text-lg font-semibold text-balance">
              This isn't the future. This is the average trade on WTX.
            </p>
            <p className="mt-4 text-sm text-white/70">
              → See the full step-by-step walkthrough in the Training Center.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
