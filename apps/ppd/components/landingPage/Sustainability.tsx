'use client';
import { ShieldCheck, Eye, Wallet } from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';

const verifiedImg =
  'https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=1600&q=80';
const qrHandoff =
  'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1600&q=80';
const rawMaterials =
  'https://images.pexels.com/photos/1267338/pexels-photo-1267338.jpeg?auto=compress&cs=tinysrgb&w=1600';

const TRUST = [
  {
    word: 'Verified.',
    icon: ShieldCheck,
    iconColor: '#034189',
    iconBg: 'rgba(3,65,137,0.1)',
    img: verifiedImg,
    body: 'Every participant on the network is verified before they transact — growers, buyers, logistics, and processors alike. Your storefront goes live only after document review. The people you do business with cleared the same bar you did.',
  },
  {
    word: 'Visible.',
    icon: Eye,
    iconColor: '#643aff',
    iconBg: 'rgba(100,58,255,0.1)',
    img: qrHandoff,
    body: 'Every order carries a Digital Sellable Receipt and a tamper-evident audit trail. Custody is tracked from handoff to handoff. Nothing about your transactions is a black box — to you, the buyer, or an inspector.',
  },
  {
    word: 'Valued.',
    icon: Wallet,
    iconColor: '#00c461',
    iconBg: 'rgba(0,196,97,0.1)',
    img: rawMaterials,
    body: 'Payment is held in escrow and released when the job actually clears. No chasing invoices. The work you finished is the money you get.',
  },
] as const;

export default function Sustainability() {
  return (
    <section
      id="trust"
      className="ppd-section ppd-section-bone ppd-section-border-top"
    >
      <div className="ppd-container">
        <Reveal>
          <Eyebrow tone="brand">06 · Trust layer</Eyebrow>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="ppd-h2">
            Verified. Visible.{' '}
            <span className="ppd-text-gradient" style={{ fontStyle: 'italic' }}>
              Valued.
            </span>
          </h2>
        </Reveal>

        <div className="row g-4" style={{ marginTop: 56 }}>
          {TRUST.map(({ word, body, icon: Icon, iconColor, iconBg, img }, i) => (
            <div key={word} className="col-12 col-sm-6 col-md-4 d-flex">
              <Reveal delay={i * 80} className="w-100">
                <article className="ppd-trust-card h-100">
                  <img
                    src={img}
                    alt=""
                    loading="lazy"
                    width={1280}
                    height={960}
                  />
                  <div className="ppd-trust-card-body">
                    <div
                      className="ppd-trust-icon"
                      style={{ background: iconBg }}
                    >
                      <Icon size={20} style={{ color: iconColor }} />
                    </div>
                    <h3
                      className="ppd-h3"
                      style={{ marginTop: 20, color: '#0a0d12' }}
                    >
                      {word}
                    </h3>
                    <p className="ppd-body" style={{ marginTop: 12 }}>
                      {body}
                    </p>
                  </div>
                </article>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
