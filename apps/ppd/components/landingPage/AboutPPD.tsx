'use client';
import {
  Boxes,
  Sprout,
  Factory,
  QrCode,
  Wallet,
  Thermometer,
} from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';

const CHAIN_ROWS = [
  {
    tag: 'Buyer',
    title: 'Order placed',
    sub: 'Finished-goods RFQ',
    icon: Boxes,
    color: '#643aff',
    highlighted: false,
  },
  {
    tag: 'Seller',
    title: 'PO auto-linked',
    sub: 'Raw-material supply',
    icon: Sprout,
    color: '#00c461',
    highlighted: false,
  },
  {
    tag: 'PPD',
    title: 'Your facility',
    sub: 'Process, pack, QA',
    icon: Factory,
    color: '#ffffff',
    highlighted: true,
  },
  {
    tag: 'Logistics',
    title: 'Inbound and outbound',
    sub: 'QR scan handoff',
    icon: QrCode,
    color: '#ff6e4d',
    highlighted: false,
  },
  {
    tag: 'Escrow',
    title: 'Settlement',
    sub: 'Released on clearance',
    icon: Wallet,
    color: '#ff5561',
    highlighted: false,
  },
] as const;

export default function AboutPPD() {
  return (
    <section
      id="connect"
      className="ppd-section ppd-dark-section ppd-section-border-top"
    >
      <div className="ppd-dark-bg" aria-hidden="true" />

      <div className="ppd-container" style={{ position: 'relative' }}>
        <div className="row g-4 align-items-start">
          {/* Left — copy */}
          <div className="col-12 col-lg-6">
            <Reveal>
              <Eyebrow tone="violet">05 · The Differentiator · Connect Order</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h2 className="ppd-h2 ppd-h2-bone">
                No one else coordinates raw materials{' '}
                <span className="ppd-emerald" style={{ fontStyle: 'italic' }}>
                  into
                </span>{' '}
                processing{' '}
                <span className="ppd-coral" style={{ fontStyle: 'italic' }}>
                  into
                </span>{' '}
                delivery on a single platform.
              </h2>
            </Reveal>
            <Reveal delay={160}>
              <div className="ppd-connect-body" style={{ marginTop: 40 }}>
                <p>
                  This is the part to slow down on. Standalone B2B marketplaces
                  stop at the listing. They can't see whether the inbound
                  materials for your job were even sourced, let alone coordinate
                  them.
                </p>
                <p>
                  Connect Order links the buyer's order, the seller's supply,
                  and your processing into one chain — so the materials, the
                  work, and the finished goods all move through the same
                  auditable record.
                </p>
                <p className="ppd-connect-quote">
                  For a processor, that's the difference between accepting a job
                  and{' '}
                  <span style={{ color: 'rgba(243,244,248,0.5)' }}>hoping</span>
                  , and accepting a job and{' '}
                  <span
                    style={{
                      color: '#00c461',
                      fontStyle: 'normal',
                      fontWeight: 600,
                    }}
                  >
                    knowing
                  </span>
                  .
                </p>
              </div>
            </Reveal>
          </div>

          {/* Right — chain schematic */}
          <div className="col-12 col-lg-6">
            <Reveal delay={120}>
              <div className="ppd-chain-card">
                {/* Card header */}
                <div className="ppd-chain-header">
                  <div className="ppd-chain-header-badge">
                    <span
                      className="ppd-pulse-dot"
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: '#00c461',
                      }}
                    />
                    Connect Order
                  </div>
                  <span className="ppd-chain-header-label">
                    Source to Settlement
                  </span>
                </div>

                {/* Chain rows */}
                <div className="ppd-chain-rows">
                  {CHAIN_ROWS.map((row, i) => {
                    const Icon = row.icon;
                    const iconBg = row.highlighted
                      ? '#034189'
                      : `${row.color}22`;
                    const iconColor = row.highlighted ? '#fff' : row.color;
                    return (
                      <div
                        key={i}
                        className={`ppd-chain-row${row.highlighted ? ' highlighted' : ''}`}
                        style={{ animationDelay: `${i * 90}ms` }}
                      >
                        <div
                          className="ppd-chain-icon"
                          style={{ background: iconBg, color: iconColor }}
                        >
                          <Icon size={16} />
                        </div>
                        <div className="ppd-chain-meta">
                          <span className="ppd-chain-tag">{row.tag}</span>
                          <span className="ppd-chain-title">{row.title}</span>
                          <span
                            className={`ppd-chain-sub${row.highlighted ? ' on-white' : ''}`}
                          >
                            {row.sub}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Card footer */}
                <div className="ppd-chain-footer">
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <Thermometer size={14} />
                    Integrity Tracker
                  </div>
                  <div className="ppd-chain-footer-right">Chain intact</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
