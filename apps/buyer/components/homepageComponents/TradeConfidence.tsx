"use client";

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
            <p className="fs-5 text-muted mb-4">
              Source from verified suppliers to ensure quality, authenticity, and reliable delivery, 
              while Trade Assurance safeguards your payments, guarantees product standards, and ensures 
              on-time shipments. Together, they reduce risks, build trust, and create a secure, 
              efficient trading experience.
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
                    <span className="trade-confidence-badge bg-info">Verified Suppliers</span>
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
                    <span className="trade-confidence-badge bg-danger">Trade Assurance</span>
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
