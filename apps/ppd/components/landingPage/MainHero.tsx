'use client';
import { ArrowRight } from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';

const heroFacility =
  'https://images.unsplash.com/photo-1779517935077-ea91ddfaf8e6?auto=format&fit=crop&w=1600&q=80';

export default function MainHero() {
  return (
    <section id="top" className="ppd-hero">
      <div className="ppd-hero-bg" aria-hidden="true" />
      <div className="ppd-hero-grid" aria-hidden="true" />

      <div className="ppd-container ppd-hero-inner">
        <div className="row align-items-center g-4">
          {/* Text column */}
          <div className="col-12 col-lg-7">
            <Reveal>
              <Eyebrow>PPD · For Packers, Processors &amp; Distributors</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="ppd-h1">
                Idle capacity is the{' '}
                <span className="ppd-text-gradient" style={{ fontStyle: 'italic' }}>
                  most expensive
                </span>{' '}
                inventory you own.
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="ppd-lead">
                Every shift your line runs under capacity, you're paying to keep
                it empty. PPD connects your processing, packing, and distribution
                capacity to verified growers and buyers across the network, and
                routes the raw materials{' '}
                <em style={{ color: '#0a0d12', fontStyle: 'normal', fontWeight: 500 }}>
                  to you
                </em>
                , on the same platform, on one auditable chain.
              </p>
            </Reveal>
            <Reveal delay={240}>
              <div
                className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-3"
                style={{ marginTop: 40 }}
              >
                <a href="/register" className="ppd-btn-primary">
                  List Your Capacity
                  <ArrowRight size={16} />
                </a>
                <p className="ppd-body mb-0">
                  Build a verified storefront. Start receiving matched buyer RFQs.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Image column — tablet shows half-width, desktop 5/12 */}
          <div className="col-12 col-md-8 col-lg-5 mx-auto mx-lg-0">
            <Reveal delay={300}>
              <div className="ppd-hero-img">
                <img
                  src={heroFacility}
                  alt="Fresh fish in crates moving along an industrial conveyor belt in a processing facility"
                  width={1920}
                  height={1080}
                />
              </div>
            </Reveal>
          </div>
        </div>

        {/* Platform attributes grid */}
        <Reveal delay={120}>
          <div className="ppd-attr-grid">
            {(
              [
                ['Source to Settlement', 'One chain', 'ppd-brand'],
                ['Inbound supply', 'Auto-linked', 'ppd-emerald'],
                ['Custody', 'Tamper-evident', 'ppd-violet'],
                ['Payment', 'Escrow-released', 'ppd-coral'],
              ] as const
            ).map(([key, val, cls]) => (
              <div key={key} className="ppd-attr-cell">
                <div className="ppd-attr-key">{key}</div>
                <div className={`ppd-attr-val ${cls}`}>{val}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
