'use client';

import { motion } from "motion/react";
import {
  BadgeCheck,
  Search,
  Wallet,
  Radar,
  Gavel,
} from "lucide-react";
import { FxChart } from "./FxChart";
const trackerImg =
  "https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=1280&q=80";

const items = [
  {
    n: 1,
    icon: BadgeCheck,
    color: "#00c461",
    title: "Who you're buying from.",
    old: 'A name on a pro-forma invoice, a phone number that may or may not work, a "business license" you can\'t independently verify.',
    now: "Every seller, processor, and logistics provider clears KYC or KYB before they appear in your search results. Entity verification. Beneficial owner identification. Continuous AML, sanctions, and PEP screening, the same compliance stack regulated banks use.",
    punch:
      "You're not transacting with a stranger. You're transacting with a verified business whose identity, ownership, and standing have been authenticated.",
  },
  {
    n: 2,
    icon: Search,
    color: "#643aff",
    title: "How you discover price.",
    old: "A quote from your broker. You don't know what they paid the producer, and they're not going to tell you.",
    now: "Post an RFQ, and AI matches your request against the network's verified capacity in seconds. Quotes return side-by-side, with full documentation attached, product sheet, sales contract, inspection certificate, BOL. You're seeing the producer's price directly.",
    punch: "The hidden margin you've been paying for years isn't hidden anymore.",
  },
  {
    n: 3,
    icon: Wallet,
    color: "#ff6e4d",
    title: "How you pay.",
    old: 'An international wire that loses 8% to FX spreads, correspondent banks, and "processing fees" no one warned you about. Funds move before goods clear.',
    now: "Funds move into escrow at a U.S.-regulated banking partner. They sit against your specific order, tied to the PO by a virtual account reference. They don't release until the Conditional Release Engine confirms inspection, customs, and delivery cleared.",
    punch: "If something fails, funds return. Automatically.",
    chart: "fx",
  },
  {
    n: 4,
    icon: Radar,
    color: "#034189",
    title: "How you track.",
    old: "A tracking number, a shipping notice, and a phone call to the freight forwarder when something feels off. Temperature on a refrigerated load? You hope so.",
    now: "The Integrity Tracker runs real-time on every shipment, location, temperature, humidity, across truck, rail, air, and sea.",
    punch: "The dot keeps moving even when the device goes dark.",
    image: trackerImg,
  },
  {
    n: 5,
    icon: Gavel,
    color: "#ff5561",
    title: "How disputes get resolved.",
    old: "A quality complaint to a seller who has already been paid, on a contract written in a jurisdiction where you have no enforcement leverage. The complaint goes nowhere. You eat the loss.",
    now: "Every trade is hash-anchored to a tamper-evident audit trail. Order placed, quote accepted, milestone cleared, payment released, custody transferred, all logged in cryptographically defensible order.",
    punch: "Disputes don't get resolved by argument. They get resolved by record.",
  },
];

export default function RebuiltSection() {
  return (
    <section id="rebuilt" className="bg-ink py-24 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-emerald">
            The rebuild
          </span>
          <h2 className="mt-5 max-w-3xl text-3xl font-bold text-balance sm:text-4xl">
            Five things we rebuilt, and what sourcing looks like now.
          </h2>
        </motion.div>

        <div className="mt-14 space-y-8">
          {items.map((item, i) => (
            <motion.div
              key={item.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.03] p-8 lg:grid-cols-12 lg:p-10"
            >
              <div className="lg:col-span-1">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-2xl text-ink"
                  style={{ background: item.color }}
                >
                  <item.icon className="h-7 w-7" />
                </div>
              </div>

              <div className={item.chart || item.image ? "lg:col-span-6" : "lg:col-span-11"}>
                <div className="flex items-baseline gap-3">
                  <span
                    className="text-2xl font-bold"
                    style={{ color: item.color }}
                  >
                    {item.n}.
                  </span>
                  <h3 className="text-2xl font-bold">{item.title}</h3>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-rose">
                      Old way
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">
                      {item.old}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-emerald/30 bg-emerald/10 p-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald">
                      WTX
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-white/85">
                      {item.now}
                    </p>
                  </div>
                </div>

                <p
                  className="mt-6 border-l-2 pl-4 text-lg font-semibold text-balance"
                  style={{ borderColor: item.color }}
                >
                  {item.punch}
                </p>
              </div>

              {item.chart === "fx" && (
                <div className="lg:col-span-5">
                  <FxChart />
                </div>
              )}
              {item.image && (
                <div className="lg:col-span-5">
                  <img
                    src={item.image}
                    alt="Refrigerated container with real-time integrity monitoring sensors"
                    width={1280}
                    height={960}
                    loading="lazy"
                    className="h-full w-full rounded-2xl border border-white/10 object-cover"
                  />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
