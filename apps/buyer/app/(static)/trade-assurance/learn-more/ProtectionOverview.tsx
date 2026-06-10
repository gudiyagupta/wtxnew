'use client';
// import { LEARN_MORE } from 'apps/buyer/assets';
// import React from 'react';

// const StatItem: React.FC<{ value: string; label: string }> = ({
//   value,
//   label,
// }) => {
//   return (
//     <div className="d-flex align-items-center mb-4">
//       <div
//         className="me-3"
//         style={{ width: '4px', height: '80px', backgroundColor: '#63cc63' }}
//       ></div>
//       <div>
//         <div
//           style={{
//             fontSize: '3.5rem',
//             fontWeight: 'bold',
//             lineHeight: '1',
//             color: '#011E2B',
//           }}
//         >
//           {value}
//         </div>
//         <div style={{ fontSize: '1.1rem', color: '#011E2B' }}>{label}</div>
//       </div>
//     </div>
//   );
// };

// const ProtectionOverview: React.FC = () => {
//   return (
//     <section className="py-12" style={{ backgroundColor: '#F2F9FF' }}>
//       <div className="container">
//         <div className="row">
//           <div className="col-lg-6 mb-4 mb-lg-0">
//             <h2
//               className="mb-4"
//               style={{
//                 fontSize: '2.2rem',
//                 fontWeight: 'bold',
//                 color: '#011E2B',
//                 lineHeight: '1.2',
//               }}
//             >
//               World TradeX Protection ensures a smooth and safe buying experience
//             </h2>
//             <p
//               style={{ color: '#6c757d', fontSize: '1rem', lineHeight: '1.6' }}
//             >
//               We provide farmers, agribusinesses, and distributors with a secure
//               way to purchase agricultural products, ensuring protection against
//               unexpected issues like product quality concerns or shipping
//               delays. With World TradeX Protection, we mediate between buyers and
//               suppliers to guarantee a hassle-free purchasing journey.
//             </p>
//             {/* <a
//               href="#"
//               className="text-decoration-underline mt-3 d-inline-block"
//               style={{ color: "#011E2B", fontSize: "0.9rem" }}
//             >
//               Click here to learn more
//             </a> */}
//           </div>

//           <div className="col-lg-6">
//             <img src={LEARN_MORE.src} alt="learn more" className="img-fluid" />
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// };

// export default ProtectionOverview;

// new ui code 

import { motion } from "motion/react";
import { AlertTriangle } from "lucide-react";
const coffee = "https://images.unsplash.com/photo-1497636577773-f1231844b336?auto=format&fit=crop&w=1280&q=80";

export default function ProtectionOverview() {
  return (
    <section id="story" className="relative bg-surface py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="overflow-hidden rounded-3xl ring-glow">
            <img src={coffee} alt="Green coffee inspection" className="h-full w-full object-cover" width={1280} height={800} loading="lazy" />
          </div>
          <div className="absolute -bottom-6 -right-6 hidden rounded-2xl border border-rose/30 bg-white p-5 shadow-2xl md:block">
            <div className="flex items-center gap-2 text-rose">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-widest">Day 22 · Port</span>
            </div>
            <p className="mt-2 max-w-xs text-sm text-ink/70">
              Half the bags moldy. Inspection forged. Seller's WhatsApp disconnected.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <div className="text-xs uppercase tracking-[0.2em] text-primary">The problem</div>
          <h2 className="mt-3 text-balance text-4xl font-semibold text-ink md:text-5xl">
            $84,000 wired. A container shipped. And then, silence.
          </h2>
          <div className="mt-6 space-y-4 text-lg text-ink/70">
            <p>
              A buyer in the United States wires <span className="font-semibold text-ink">$84,000</span> for a container
              of green coffee in Honduras. Three weeks later it arrives at port: half the bags moldy, the inspection
              certificate forged, the seller's WhatsApp number disconnected.
            </p>
            <p>
              This is what global food trade looks like every day. Money moves before goods clear. Quality gets verified
              by the seller who's selling it. Disputes get settled by lawyers in jurisdictions where the buyer has no
              leverage. The chain assumes trust it has no way to enforce.
            </p>
            <p className="font-medium text-primary">
              WTX Trade Assurance was built so that trade never happens that way on our platform.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

