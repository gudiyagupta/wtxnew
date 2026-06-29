'use client';
import { Boxes, Radar, Link2, FileCheck2, CheckCircle2 } from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';

const rawMaterials =
  'https://images.pexels.com/photos/1267338/pexels-photo-1267338.jpeg?auto=compress&cs=tinysrgb&w=1600';
const heroFacility =
  'https://images.unsplash.com/photo-1779517935077-ea91ddfaf8e6?auto=format&fit=crop&w=1600&q=80';
const qrHandoff =
  'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1600&q=80';

const STEPS = [
  {
    n: '01',
    title: 'List what you can run.',
    icon: Boxes,
    tone: 'brand',
    iconColor: '#034189',
    iconBg: 'rgba(3,65,137,0.1)',
    labelColor: '#034189',
    body: 'Build a verified storefront with your services, capacity, equipment, certifications, and operating regions. Sauce production, roasting, cold-chain storage, bulk packaging, distribution routing, priced per kg, per batch, or your way.',
  },
  {
    n: '02',
    title: 'Get matched, not buried.',
    icon: Radar,
    tone: 'violet',
    iconColor: '#643aff',
    iconBg: 'rgba(100,58,255,0.1)',
    labelColor: '#643aff',
    body: 'AI matches you to buyer RFQs by capacity, location, certifications, and equipment fit. Quote with the raw materials you need, yours or buyer-provided, and negotiate in-thread without leaving the platform.',
  },
  {
    n: '03',
    title: 'The supply comes to you, connected.',
    icon: Link2,
    tone: 'emerald',
    iconColor: '#00c461',
    iconBg: 'rgba(0,196,97,0.1)',
    labelColor: '#00c461',
    body: 'When a buyer chooses buyer-provided materials, Connect Order auto-links the job to the seller\'s purchase order. Your inbound supply is coordinated on the same platform as the work — no separate sourcing scramble, no guessing whether it\'ll arrive.',
  },
  {
    n: '04',
    title: 'Receive, run, hand off — all on record.',
    icon: FileCheck2,
    tone: 'coral',
    iconColor: '#ff6e4d',
    iconBg: 'rgba(255,110,77,0.1)',
    labelColor: '#ff6e4d',
    body: 'Take in raw materials by driver QR scan or Swipe-In transfer. Track every inbound and outbound shipment on the Integrity Tracker — location, temperature, humidity. Hand off finished goods the same auditable way. Payment releases from escrow when the job clears.',
  },
] as const;

const PHOTOS = [
  {
    src: rawMaterials,
    alt: 'Forklift moving palletized inventory in a warehouse receiving operation',
    cap: 'Raw materials in',
  },
  {
    src: heroFacility,
    alt: 'Fresh fish in crates moving along an industrial conveyor belt in a processing facility',
    cap: 'Process and pack',
  },
  {
    src: qrHandoff,
    alt: 'Palletized packaged food inventory in a distribution center',
    cap: 'Auditable handoff',
  },
] as const;

export default function HowPPDWorks() {
  return (
    <section
      id="how"
      className="ppd-section ppd-section-bone ppd-section-border-top"
    >
      <div className="ppd-container">
        <Reveal>
          <Eyebrow tone="emerald">04 · How it works</Eyebrow>
        </Reveal>
        <Reveal delay={80}>
          <h2 className="ppd-h2">
            One job. One chain.{' '}
            <span className="ppd-emerald" style={{ fontStyle: 'italic' }}>
              Every step accounted for.
            </span>
          </h2>
        </Reveal>
        <Reveal delay={140}>
          <p className="ppd-lead" style={{ maxWidth: 672, marginTop: 24 }}>
            The chain in motion, from listing your line to releasing escrow when
            the job clears.
          </p>
        </Reveal>

        {/* Step cards — 2 × 2 grid */}
        <div className="row g-4" style={{ marginTop: 56 }}>
          {STEPS.map(
            ({ n, title, body, icon: Icon, iconColor, iconBg, labelColor, tone }, i) => (
              <div key={n} className="col-12 col-md-6">
                <Reveal delay={i * 80}>
                  <div className={`ppd-step-card tone-${tone}`}>
                    <div className="d-flex align-items-start justify-content-between">
                      <div
                        className="ppd-icon-box"
                        style={{ background: iconBg }}
                      >
                        <Icon size={20} style={{ color: iconColor }} />
                      </div>
                      <div
                        className="ppd-step-num"
                        style={{ color: labelColor }}
                      >
                        STEP {n}
                      </div>
                    </div>
                    <h3 className="ppd-h3" style={{ marginTop: 24 }}>
                      {title}
                    </h3>
                    <p className="ppd-body" style={{ marginTop: 16 }}>
                      {body}
                    </p>
                  </div>
                </Reveal>
              </div>
            ),
          )}
        </div>

        {/* Photo strip — 3 columns */}
        <div className="row g-4" style={{ marginTop: 56 }}>
          {PHOTOS.map((photo) => (
            <div key={photo.cap} className="col-12 col-sm-6 col-md-4">
              <Reveal>
                <div className="ppd-img-card">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    width={1280}
                    height={960}
                  />
                  <div className="ppd-img-card-cap">
                    <span className="ppd-img-card-label">{photo.cap}</span>
                    <CheckCircle2 size={16} style={{ color: '#00c461' }} />
                  </div>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
