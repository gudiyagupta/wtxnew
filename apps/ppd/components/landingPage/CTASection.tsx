'use client';
import { ArrowRight, Globe2 } from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';
import Link from 'next/link';

interface CTASectionProps {
  show?: boolean;
}

export default function CTASection({ show = true }: CTASectionProps) {
  if (!show) return null;

  return (
    <section id="cta" className="ppd-cta-wrap">
      <div className="ppd-cta-bg" aria-hidden="true" />
      <div className="ppd-container">
        <div className="ppd-cta-inner">
          <Reveal>
            <Eyebrow>07 · Get started</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="ppd-h1">
              Your capacity is already there.{' '}
              <span className="ppd-text-gradient" style={{ fontStyle: 'italic' }}>
                Put it to work.
              </span>
            </h2>
          </Reveal>
          <Reveal delay={140}>
            <p className="ppd-lead">
              Join the network and start receiving matched buyer RFQs that route
              work to verified processing capacity. The storefront takes minutes
              to build.
            </p>
          </Reveal>
          <Reveal delay={220}>
            <div
              className="d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-4"
              style={{ marginTop: 40 }}
            >
              <Link href="/register" className="ppd-btn-primary">
                List Your Capacity
                <ArrowRight size={16} />
              </Link>
              <p className="ppd-cta-tagline mb-0">
                PPD, Fill Your Capacity. Connect the Chain.
              </p>
            </div>
          </Reveal>
          <Reveal delay={300}>
            <div
              className="d-flex align-items-center gap-2 ppd-body"
              style={{ marginTop: 48 }}
            >
              <Globe2 size={16} style={{ color: '#034189', flexShrink: 0 }} />
              A surface of World TradeX.
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
