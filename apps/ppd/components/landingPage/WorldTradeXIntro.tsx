'use client';
import { Sprout, Factory, Truck, Zap } from 'lucide-react';
import { Reveal, Eyebrow } from './ppd-helpers';

export default function WorldTradeXIntro() {
  return (
    <>
      {/* ======== PROBLEM SECTION ======== */}
      <section
        id="problem"
        className="ppd-section ppd-section-bone ppd-section-border-top"
      >
        <div className="ppd-container" style={{ maxWidth: 896 }}>
          <Reveal>
            <Eyebrow tone="coral">02 · The Problem</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="ppd-h2">
              You don't have a sales problem. You have a{' '}
              <span className="ppd-coral" style={{ fontStyle: 'italic' }}>
                fragmentation
              </span>{' '}
              problem.
            </h2>
          </Reveal>
          <Reveal delay={160}>
            <div className="ppd-problem-text" style={{ marginTop: 40 }}>
              <p>
                The work is out there. Growers need processing. Buyers need
                finished goods. But the chain between them is held together by
                phone calls, spreadsheets, and trust you can't verify.
              </p>
              <p>
                So you chase loads that fall through. You take orders without
                knowing if the inbound supply will actually show. You hand off
                finished product and lose sight of it. And you wait, sometimes
                weeks, to get paid.
              </p>
              <p className="ppd-problem-quote">
                That's not how infrastructure works. That's how the absence of
                it feels.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ======== POSITIONING SECTION ======== */}
      <section className="ppd-section ppd-section-white ppd-section-border-top">
        <div className="ppd-container">
          <Reveal>
            <Eyebrow tone="violet">03 · Positioning Shift</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="ppd-h2" style={{ maxWidth: '100%' }}>
              World TradeX isn't a marketplace you list on. It's the{' '}
              <span className="ppd-text-gradient" style={{ fontStyle: 'italic' }}>
                system the chain runs on
              </span>
              .
            </h2>
          </Reveal>

          <div className="row g-4 align-items-stretch" style={{ marginTop: 56 }}>
            {/* Left card */}
            <div className="col-12 col-lg-7 d-flex">
              <Reveal delay={100} className="w-100">
                <div className="ppd-pos-card h-100">
                  <p className="ppd-body">
                    Most platforms hand you a directory and wish you luck.{' '}
                    <span style={{ color: '#0a0d12', fontWeight: 500 }}>
                      World TradeX is an operating system for the global food
                      supply chain, source to settlement.
                    </span>{' '}
                    PPD is where processing, packing, and distribution plug into
                    that system. Not a side tool. A surface of the same connected
                    chain that moves the grower's harvest and the buyer's order.
                  </p>

                  <div className="row g-3" style={{ marginTop: 32 }}>
                    {(
                      [
                        {
                          icon: Sprout,
                          label: 'Source',
                          color: '#00c461',
                          bg: 'rgba(0,196,97,0.1)',
                        },
                        {
                          icon: Factory,
                          label: 'Process',
                          color: '#034189',
                          bg: 'rgba(3,65,137,0.1)',
                        },
                        {
                          icon: Truck,
                          label: 'Settle',
                          color: '#ff6e4d',
                          bg: 'rgba(255,110,77,0.1)',
                        },
                      ] as const
                    ).map(({ icon: Icon, label, color, bg }) => (
                      <div key={label} className="col-6 col-sm-4">
                        <div className="ppd-stage-row">
                          <div
                            className="ppd-stage-icon"
                            style={{ background: bg }}
                          >
                            <Icon size={16} style={{ color }} />
                          </div>
                          <div>
                            <div className="ppd-stage-sub">Stage</div>
                            <div className="ppd-stage-name">{label}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right dark card */}
            <div className="col-12 col-lg-5 d-flex">
              <Reveal delay={180} className="w-100">
                <div className="ppd-pos-dark-card h-100">
                  <div
                    className="ppd-mono"
                    style={{ color: 'rgba(255,255,255,0.7)' }}
                  >
                    The shift
                  </div>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '1.75rem',
                      lineHeight: 1.25,
                      marginTop: 16,
                      marginBottom: 0,
                      color: '#fff',
                    }}
                  >
                    When you're on it, you're not fishing for work in a feed.
                    You're{' '}
                    <span
                      style={{
                        fontStyle: 'italic',
                        textDecoration: 'underline',
                        textDecorationColor: '#00c461',
                        textDecorationThickness: '3px',
                        textUnderlineOffset: '4px',
                      }}
                    >
                      matched
                    </span>{' '}
                    to it.
                  </p>
                  <div
                    style={{
                      marginTop: 32,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12,
                      textTransform: 'uppercase',
                      letterSpacing: '0.16em',
                      color: 'rgba(255,255,255,0.8)',
                    }}
                  >
                    <Zap size={16} />
                    AI-matched RFQs
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
