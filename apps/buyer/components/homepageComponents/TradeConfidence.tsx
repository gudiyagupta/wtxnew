'use client';

import { TRADE_1, TRADE_2 } from 'apps/buyer/assets';
import React from 'react';

const TradeConfidence: React.FC = () => {
  return (
    <section className="py-12 position-relative">
      <div className="container">
        <div className="row justify-content-between align-items-center">
          {/* Left content */}
          <div className="col-lg-4 mb-5 mb-lg-0">
            <h2 className="fw-bold display-6 mb-4 text-dark">
              Not every supplier gets in
              <br />
              Verified Suppliers & Trade Assurance
            </h2>
            <p className="fs-5 fw-semi-bold text-dark">
              <p>
            Every grower, processor, and logistics operator on World TradeX
              passes through a verification stack most platforms skip entirely:
              </p>
             
              <p className="fs-5 text-muted">
                Business registration and KYB document review by our admin
                team – Identity, sanctions, PEP, and adverse-media screening on
                every entity – Continuous monitoring (not one-time onboarding) –
                Banking-grade compliance run through a regulated US banking
                partner
              </p>
              <p className="fs-5 text-muted">
                Then every trade is held by the{' '}
                <strong>Conditional Release Engine</strong>, escrow funds
                release only when inspection clears, customs clears, and
                delivery confirms. No exceptions.
              </p>
              <p className="fs-5 text-muted">
                If you've been burned by an overseas wire that vanished, an
                inspection that "passed" without anyone showing up, or a load
                that ghosted in transit, this is the platform built so that
                doesn't happen.
              </p>
            </p>
            {/* <button className="btn btn-dark btn-sm btn-lg px-4 py-3 rounded-pill">
              Read More
            </button> */}
          </div>

          {/* Right cards */}
          <div className="col-lg-7">
            <div className="d-flex flex-column flex-sm-row gap-8">
              {/* Verified Suppliers Card */}
              <div className="trade-card position-relative">
                <img
                  src={TRADE_1.src}
                  alt="Verified Suppliers"
                  className="trade-card-image"
                />
                <div className="trade-card-badge verified-badge">
                  Ensure Production Quality with Verified Suppliers
                </div>
                <div className="trade-card-footer">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <div className="shield-icon verified">
                      <i className="bi bi-check-lg"></i>
                    </div>
                    <span className="trade-confidence-badge bg-info">
                      Verified Suppliers
                    </span>
                  </div>
                  <div className="progress-lines">
                    <div className="progress-line"></div>
                    <div className="progress-line"></div>
                  </div>
                </div>
              </div>

              {/* Trade Assurance Card */}
              <div className="trade-card position-relative">
                <img
                  src={TRADE_2.src}
                  alt="Trade Assurance"
                  className="trade-card-image"
                />
                <div className="trade-card-badge assurance-badge">
                  Protect Your Purchases with Trade Assurance
                </div>
                <div className="trade-card-footer">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <div className="shield-icon assurance">
                      <i className="bi bi-check-lg"></i>
                    </div>
                    <span className="trade-confidence-badge bg-danger">
                      Trade Assurance
                    </span>
                  </div>
                  <div className="progress-lines">
                    <div className="progress-line"></div>
                    <div className="progress-line"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TradeConfidence;
