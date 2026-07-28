'use client';
// import Image, { StaticImageData } from 'next/image';
// import React from 'react';

// interface CoverageCardProps {
//   iconSrc: string | StaticImageData;
//   title: string;
//   description: string;
// }

// const CoverageCard: React.FC<CoverageCardProps> = ({
//   iconSrc,
//   title,
//   description,
// }) => {
//   return (
//     <article className="border p-4 col-8 col-md-6 rounded-3 flex-fill d-flex flex-column align-items-start">
//       <Image src={iconSrc} alt={`${title} icon`} width={70} height={70} className="mb-3" />
//       <h3 className="fs-5 text-primary fw-bold">{title}</h3>
//       <p className="text-left text-secondary fw-semibold mt-2">{description}</p>
//     </article>
//   );
// };
// interface CoverageSectionProps {
//   title: string;
//   subTitle?: string;
//   titleClassName?: string;
//   coverageData: CoverageCardProps[];
// }

// const CoverageSection: React.FC<CoverageSectionProps> = ({
//   title = '',
//   subTitle = '',
//   titleClassName = '',
//   coverageData,
// }) => {
//   return (
//     <section style={{ backgroundColor: "#F2F9FF" }} className={`py-12 px-4  ${titleClassName}`}>
//       <h2 className="text-primary fs-3 fw-bold">
//         {title}
//       </h2>
//       {subTitle && <p className="text-secondary fs-5 fw-semibold mt-2">{subTitle}</p>}
//       <div className="d-flex flex-column flex-md-row justify-content-center align-items-center gap-4 mt-10">
//       {coverageData?.map((item, index:number) => (
//           <CoverageCard
//             key={index}
//             iconSrc={item?.iconSrc}
//             title={item?.title}
//             description={item?.description}
//           />
//         ))}
//       </div>
//     </section>
//   );
// };

// export default CoverageSection;


import { motion } from "motion/react";
import { useState } from "react";
import {
  Users,
  Tag,
  Wallet,
  Radar,
  Scale,
  X,
  Check,
  ArrowRight,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

type Row = {
  id: string;
  icon: typeof Users;
  area: string;
  kicker: string;
  traditional: {
    headline: string;
    body: string;
    friction: string[];
  };
  wtx: {
    headline: string;
    body: string;
    gains: string[];
  };
};

const rows: Row[] = [
  {
    id: "who",
    icon: Users,
    area: "Who you buy from",
    kicker: "01 · Counterparty",
    traditional: {
      headline: "A stranger behind a screen",
      body: "A WhatsApp contact, a referral, a name on an invoice. Identity, ownership, and standing are taken on faith.",
      friction: [
        "No KYC / KYB",
        "Unverified beneficial owners",
        "Sanctions exposure unknown",
      ],
    },
    wtx: {
      headline: "A verified, screened business",
      body: "KYC / KYB before any transaction. Ultimate beneficial owner identification. Continuous AML, sanctions, and PEP screening.",
      gains: [
        "Verified identity & ownership",
        "Continuous AML screening",
        "Suspended on re-screen failure",
      ],
    },
  },
  {
    id: "price",
    icon: Tag,
    area: "Price discovery",
    kicker: "02 · Pricing",
    traditional: {
      headline: "Opaque quotes, no benchmark",
      body: "Pricing happens over email and WhatsApp. Buyers chase quotes; sellers chase wires. Both sides bargain blind.",
      friction: [
        "No locked-in pricing",
        "Re-trades after shipment",
        "No reference benchmark",
      ],
    },
    wtx: {
      headline: "Locked-in pricing, transparent quotes",
      body: "Pre-verified buyers, locked-in pricing, automatic release on milestone clearance. No chasing payment across borders.",
      gains: [
        "Locked-in quotes",
        "Pre-funded buyer commitment",
        "Auditable price history",
      ],
    },
  },
  {
    id: "payments",
    icon: Wallet,
    area: "Payments",
    kicker: "03 · Money movement",
    traditional: {
      headline: "Wire first, hope later",
      body: "Money moves before goods clear. 90-day waits, bounced wires, and funds sitting in a processor's overnight pool.",
      friction: [
        "Funds released on trust",
        "90-day payment waits",
        "Bounced cross-border wires",
      ],
    },
    wtx: {
      headline: "Escrow on regulated rails",
      body: "Funds sit in a U.S.-regulated escrow account against your specific order. They release because the Conditional Release Engine says every milestone cleared, not because the seller asks.",
      gains: [
        "U.S.-regulated escrow",
        "Conditional release engine",
        "Split payouts in one transaction",
      ],
    },
  },
  {
    id: "tracking",
    icon: Radar,
    area: "Tracking",
    kicker: "04 · Custody & visibility",
    traditional: {
      headline: "The dot drops. The chain breaks.",
      body: "Tracking devices lose signal. Custody handoffs happen in spreadsheets. Half the container shows up moldy and no one can say when it happened.",
      friction: [
        "Signal drops mid-transit",
        "Custody handoffs untracked",
        "Inspection forged by seller",
      ],
    },
    wtx: {
      headline: "The dot keeps moving",
      body: "Real-time location, temperature and humidity for every shipment. When in-house IoT loses contact, the Carrier ID Bridge falls back to AIS, OpenSky, FMCSA, Project44 and Railinc.",
      gains: [
        "Live temp + humidity + location",
        "Carrier ID fallback (sea/air/road/rail)",
        "Tamper-evident DSR custody",
      ],
    },
  },
  {
    id: "dispute",
    icon: Scale,
    area: "Dispute resolution",
    kicker: "05 · When things go wrong",
    traditional: {
      headline: "Lawyers in the wrong jurisdiction",
      body: "Disputes get settled by lawyers in jurisdictions where the buyer has no leverage. The seller's WhatsApp disconnects. The chain assumes trust it has no way to enforce.",
      friction: [
        "Forged inspection certificates",
        "Counterparty disappears",
        "Cross-border legal stalemate",
      ],
    },
    wtx: {
      headline: "Resolved on cryptographic facts",
      body: "Every transaction event is hash-anchored to a tamper-evident audit log. If inspection fails, funds return to the buyer automatically. If a milestone times out, both parties are notified before escalation.",
      gains: [
        "Auto-refund on failed inspection",
        "Realtime channels at every stage",
        "Mathematically defensible record",
      ],
    },
  },
];

export default function ConverageSection() {
  const [active, setActive] = useState<string>(rows[0].id);
  const current = rows.find((r) => r.id === active) ?? rows[0];

  return (
    <section id="rebuilt" className="relative overflow-hidden bg-ink py-24 md:py-32">
      {/* ambient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 10%, var(--navy) 0, transparent 40%), radial-gradient(circle at 80% 90%, var(--violet) 0, transparent 40%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-white/70">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
            Things We Rebuilt
          </div>
          <h2 className="mt-5 text-balance font-display text-4xl font-semibold text-white md:text-5xl">
            Traditional Sourcing vs <span className="text-emerald">WTX</span>.
            <br className="hidden md:block" />
            <span className="text-white/60">Side-by-side, friction removed at every stage.</span>
          </h2>
        </motion.div>

        {/*  */}
        <div className="mt-12 flex flex-wrap gap-2">
          {rows.map((r) => {
            const Icon = r.icon;
            const isActive = r.id === active;
            return (
              <button
                key={r.id}
                onClick={() => setActive(r.id)}
                className={`group relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                  isActive
                    ? "border-emerald/40 bg-emerald/10 text-white"
                    : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {r.area}
                {isActive && (
                  <motion.span
                    layoutId="rebuilt-pill"
                    className="absolute inset-0 -z-10 rounded-full ring-1 ring-emerald/40"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Comparison */}
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mt-10"
        >
          <div className="mb-6 flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-white/40">
            <span>{current.kicker}</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-[1fr_auto_1fr]">
            {/* LEFT — Traditional */}
            <ComparePanel
              tone="bad"
              tag="Traditional Procurement"
              icon={<AlertTriangle className="h-4 w-4" />}
              headline={current.traditional.headline}
              body={current.traditional.body}
              items={current.traditional.friction}
              itemIcon={<X className="h-3.5 w-3.5" />}
            />

            {/* Arrow */}
            <div className="hidden flex-col items-center justify-center lg:flex">
              <motion.div
                key={current.id + "-arrow"}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15, duration: 0.5, type: "spring" }}
                className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald/30 bg-emerald/10"
              >
                <motion.span
                  className="absolute inset-0 rounded-2xl"
                  initial={{ boxShadow: "0 0 0 0 rgba(0,196,97,0.5)" }}
                  animate={{ boxShadow: "0 0 0 14px rgba(0,196,97,0)" }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
                <ArrowRight className="h-6 w-6 text-emerald" />
              </motion.div>
              <div className="mt-3 text-[11px] uppercase tracking-[0.2em] text-emerald/80">
                Rebuilt
              </div>
            </div>

            {/* Mobile arrow */}
            <div className="flex items-center justify-center lg:hidden">
              <div className="flex items-center gap-2 rounded-full border border-emerald/30 bg-emerald/10 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-emerald">
                <ArrowRight className="h-4 w-4" /> Rebuilt
              </div>
            </div>

            {/* RIGHT — WTX */}
            <ComparePanel
              tone="good"
              tag="WTX"
              icon={<ShieldCheck className="h-4 w-4" />}
              headline={current.wtx.headline}
              body={current.wtx.body}
              items={current.wtx.gains}
              itemIcon={<Check className="h-3.5 w-3.5" />}
            />
          </div>
        </motion.div>

        {/* Bottom legend / progress */}
        <div className="mt-12 grid gap-3 sm:grid-cols-5">
          {rows.map((r, i) => {
            const isActive = r.id === active;
            return (
              <button
                key={r.id}
                onClick={() => setActive(r.id)}
                className="group text-left"
              >
                <div className="relative h-1 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={false}
                    animate={{ width: isActive ? "100%" : "20%" }}
                    transition={{ duration: 0.5 }}
                    className={`absolute inset-y-0 left-0 rounded-full ${
                      isActive ? "bg-emerald" : "bg-white/30"
                    }`}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                  <span className={isActive ? "text-white" : "text-white/40"}>
                    0{i + 1}
                  </span>
                  <span
                    className={`truncate ${
                      isActive ? "text-emerald" : "text-white/40 group-hover:text-white/70"
                    }`}
                  >
                    {r.area}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ComparePanel({
  tone,
  tag,
  icon,
  headline,
  body,
  items,
  itemIcon,
}: {
  tone: "bad" | "good";
  tag: string;
  icon: React.ReactNode;
  headline: string;
  body: string;
  items: string[];
  itemIcon: React.ReactNode;
}) {
  const isGood = tone === "good";
  return (
    <motion.div
      initial={{ opacity: 0, x: isGood ? 30 : -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: isGood ? 0.2 : 0.05 }}
      className={`relative overflow-hidden rounded-3xl border p-7 md:p-9 ${
        isGood
          ? "border-emerald/30 bg-gradient-to-br from-emerald/10 via-white/[0.03] to-transparent"
          : "border-rose/25 bg-gradient-to-br from-rose/10 via-white/[0.03] to-transparent"
      }`}
    >
      {/* corner stamp */}
      <div
        className={`absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
          isGood ? "bg-emerald/15 text-emerald" : "bg-rose/15 text-rose"
        }`}
      >
        {icon}
        {tag}
      </div>

      {/* vertical bar */}
      <span
        aria-hidden
        className={`absolute inset-y-6 left-0 w-[3px] rounded-r-full ${
          isGood ? "bg-emerald" : "bg-rose"
        }`}
      />

      <h3
        className={`mt-10 font-display text-2xl font-semibold md:text-[28px] ${
          isGood ? "text-white" : "text-white/85"
        }`}
      >
        {headline}
      </h3>
      <p className="mt-3 text-[15px] leading-relaxed text-white/65">{body}</p>

      <ul className="mt-6 space-y-2.5">
        {items.map((item, i) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: isGood ? 12 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.25 + i * 0.07 }}
            className="flex items-start gap-3 text-sm text-white/80"
          >
            <span
              className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${
                isGood ? "bg-emerald text-ink" : "bg-rose/20 text-rose"
              }`}
            >
              {itemIcon}
            </span>
            <span className={isGood ? "" : "line-through decoration-rose/40 decoration-1"}>
              {item}
            </span>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
