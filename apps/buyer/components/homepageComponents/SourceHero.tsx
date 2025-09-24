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
                  Source direct from Farmer, Producer or PPD (Packer, Processor, Distributors)
                </h1>
                {!buyerId && (<Link href="/user-selection" className="btn btn-light text-black">
                  Create an Account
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
                      Take Factory Live Tours
                    </h3>
                    <p className="source-step-description">
                      Experience real-time factory operations and see the production process firsthand.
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
                      Connect with Top Manufacturers
                    </h3>
                    <p className="source-step-description">
                      Build direct relationships with verified manufacturers for reliable and efficient sourcing.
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
                      Get Samples
                    </h3>
                    <p className="source-step-description">
                      Request product samples to check quality before making bulk orders.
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
