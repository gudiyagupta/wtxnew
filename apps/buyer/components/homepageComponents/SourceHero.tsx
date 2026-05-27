"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FARMERS } from 'apps/buyer/assets';
import Cookies from 'js-cookie';

const SourceHero: React.FC = () => {
  const [buyerId, setBuyerId] = useState('');

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };

  useEffect(() => {
    getBuyerID();
  }, []);

  return (
    <div className='container rounded mt-10'>
    <section className="source-hero-section rounded">
      {/* Background Image */}
      <div className="source-hero-bg">
        <img
          src={FARMERS.src}
          alt="Apple orchard with farmers"
          className="source-hero-image"
        />
      </div>

      {/* Hero Content Overlay */}
      <div className="source-hero-overlay">
        <div className="container">
          <div className="row">
            <div className="col-lg-6">
              <div className="">
                <h1 className="source-hero-title">
                  Skip three layers of margin (Packer, Processor, Distributors)
                </h1>
                <p className="mb-8 source-step-description">
                Most food businesses lose 18–34% of their margin to brokers, repackagers, and middlemen they never meet. The growers and processors who actually produce their inventory? They've never spoken. 
World TradeX puts them in the same room.
</p>
                {!buyerId && (<Link href="/user-selection" className="btn btn-light text-black">
                  Apply for Buyer Access
                </Link>)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Three Step Process */}
      <div className="source-steps-section">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="source-steps-container">
                {/* Step 1 */}
                <div className="source-step">
                <div className='d-flex flex-column'>
                <div className="fs-5 text-white">Step 1</div>
                  <div className="source-step-content">
                    <h3 className="source-step-title">
                      Verify the source
                    </h3>
                    <p className="source-step-description">
                      Tour live operations, review certifications, see the field your goods are growing in, before a single dollar moves.
                    </p>
                  </div>
                  </div>
                  <div className="source-step-arrow">
                    <i className="bi bi-chevron-right"></i>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="source-step">
                  <div className='d-flex flex-column'>
                  <div className="fs-5 text-white">Step 2</div>
                  <div className="source-step-content">
                    <h3 className="source-step-title">
                      Build direct relationships.
                    </h3>
                    <p className="source-step-description">
                      Connect with farmers, processors, packers, and distributors who've already cleared verification, including KYB, business registration, and certifications reviewed by our team.
                    </p>
                  </div>
                  </div>
                  <div className="source-step-arrow">
                    <i className="bi bi-chevron-right"></i>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="source-step">
                  <div className='d-flex flex-column'>
                  <div className="fs-5 mb-5 text-white">Step 3</div>
                  <div className="source-step-content">
                    <h3 className="source-step-title">
                      Sample before you scale
                    </h3>
                    <p className="source-step-description">
                       Order a test batch. Inspect it. Then commit to volume, with escrow protection on every dollar.
                    </p>
                  </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    </div>
  );
};

export default SourceHero;
