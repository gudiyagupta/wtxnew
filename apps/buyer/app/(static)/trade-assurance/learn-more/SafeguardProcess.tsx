'use client';
// import Image, { StaticImageData } from 'next/image';
// // custom
// import { STEP1_ICON, STEP2_ICON, STEP3_ICON } from 'apps/buyer/assets';
// interface ProcessStepProps {
//   iconSrc: string | StaticImageData;
//   title: string;
//   description: string;
// }

// const ProcessStep: React.FC<ProcessStepProps> = ({
//   iconSrc,
//   title,
//   description,
// }) => {
//   return (
//     <div className="flex min-w-60 gap-[18px] flex-wrap grow shrink w-[438px] my-auto rounded-[0px_0px_0px_0px] max-md:max-w-full">
//       <Image
//         src={iconSrc}
//         alt={`${title} icon`}
//         className="aspect-[1] object-contain w-[54px] shrink-0 rounded-[27px]"
//       />
//       <div className="grow shrink-0 basis-0 w-fit mt-3 max-md:max-w-full">
//         <h3 className="text-[rgba(1,30,43,1)] text-2xl font-bold leading-none max-md:max-w-full">
//           {title}
//         </h3>
//         <p className="text-[rgba(130,130,130,1)] text-base font-semibold leading-6 mt-2 max-md:max-w-full">
//           {description}
//         </p>
//       </div>
//     </div>
//   );
// };

// const SafeguardProcess: React.FC = () => {
//   return (
//     <section className="bg-white d-flex flex-column align-items-center justify-content-center py-5 px-4 my-10">
//       <div className="w-100 max-w-75 text-center">
//         <h2 className="text-dark fs-2 fw-bold">
//           How We Safeguard Your Agricultural Purchases
//         </h2>
//         <p className="text-secondary fs-5 fw-semibold mt-3">
//           World TradeX Protection simplifies and secures global agricultural
//           trade. Here’s how it works:
//         </p>
//       </div>

//       <div className="d-flex flex-wrap justify-content-center mt-5">
//         <div className="d-flex flex-wrap gap-3 align-items-start w-50">
//           <Image
//             src={STEP1_ICON}
//             alt="Place a Secure Order icon"
//             className="rounded-circle"
//             width={54}
//             height={54}
//           />
//           <div>
//             <h3 className="text-dark fs-4 fw-bold">Place a Secure Order</h3>
//             <p className="text-secondary fs-6 fw-semibold mt-2">
//               Discuss and finalize an order with a verified supplier on our
//               platform.
//             </p>
//           </div>
//         </div>

//         <div className="d-flex gap-3 align-items-start w-50">
//           <Image
//             src={STEP2_ICON}
//             alt="Pay Safely Through Our Platform icon"
//             className="rounded-circle"
//             width={54}
//             height={54}
//           />
//           <div>
//             <h3 className="text-dark fs-4 fw-bold">
//               Pay Safely Through Our Platform
//             </h3>
//             <p className="text-secondary fs-6 fw-semibold mt-2">
//               Choose from multiple online payment methods or make a bank
//               transfer securely.
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="d-flex gap-3 align-items-start mt-4 ">
//         <Image
//           src={STEP3_ICON}
//           alt="Funds Held in Escrow icon"
//           className="rounded-circle"
//           width={54}
//           height={54}
//         />
//         <div>
//           <h3 className="text-dark fs-4 fw-bold">Funds Held in Escrow</h3>
//           <p className="text-secondary fs-6 fw-semibold mt-2">
//             Your payment is held securely and released only when you confirm
//             product quality upon delivery.
//           </p>
//         </div>
//       </div>

//       <figure className="mt-5 text-center px-18">
//         <img
//           src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/053f800cab89e72a47d0f188a4d29953290e4cb2?placeholderIfAbsent=true"
//           alt="Trade assurance process diagram"
//           className="img-fluid"
//         />
//         <figcaption className="d-flex justify-content-between mt-3 fs-5 fw-bold mx-8">
//           <span>The Buyer</span>
//           <span className="text-primary ms-4">Trade Assurance</span>
//           <span>The Supplier</span>
//         </figcaption>
//       </figure>
//     </section>
//   );
// };

// export default SafeguardProcess;


// new ui code 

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
    body: "They sit in a regulated escrow account against your specific order, with a virtual account reference tying every dollar to the trade it belongs to. Funds don't release because the seller asks. They release because the Conditional Release Engine says every milestone cleared.",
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
    lede: "Every paid order generates a tamper-evident blockchain proof of trade, transferable only by deliberate QR or NFC Swipe-In.",
    body: "The DSR is custody made visible. You always know who holds the goods, who paid for them, and what state of the chain they're in. DSRs can also be traded on the Secondary Marketplace, liquidate a commitment mid-pipeline, or acquire goods already moving. No other platform offers a liquid market for in-transit food trade.",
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
    lede: "Every trade event hash-anchored to a tamper-evident audit log. No PII. No financial data. Just cryptographic proof.",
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
            Trade Assurance isn't a buyer-protection policy bolted onto a marketplace. It's the operating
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
