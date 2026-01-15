"use client";

import React, { useEffect, useState } from 'react';
import { FUTURE_OF_B2B, FUTURE_OF_B2B2, FUTURE_OF_B2B3 } from 'apps/buyer/assets';
import Cookies from 'js-cookie';

const FeaturesShowcase: React.FC = () => {
  const [activeFeature, setActiveFeature] = useState(0);
  const [buyerId, setBuyerId] = useState('');

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };

  useEffect(() => {
    getBuyerID();
  }, []);

  const features = [
    {
      title: "Direct Farmer Partnerships",
      description: "Get fresh produce straight from farmers with fair, transparent pricing.",
      background: FUTURE_OF_B2B.src,
      chatMessage: "I'm looking to purchase 2 tons of Rice this October. My budget is $47,383 — please send me your best quotation"
    },
    {
      title: "Secure Payments with PayX",
      description: "Safe, blockchain-powered transactions with guaranteed protection.",
      background: FUTURE_OF_B2B2.src,
      chatMessage: "I need secure payment processing for my bulk orders. Can you provide PayX integration details?"
    },
    {
      title: "Seamless Logistics via GoX",
      description: "Reliable, on-time deliveries with zero transport hassle.",
      background: FUTURE_OF_B2B3.src,
      chatMessage: "I'm interested in your logistics services for international shipping. What are your delivery timelines?"
    }
  ];

  return (
    <section className="container my-12">
      <div className="position-relative rounded-4 overflow-hidden feature-wrap" style={{ minHeight: '670px' }}>
        {/* Background image with transition */}
        <div
          className="w-100 h-100 position-absolute"
          style={{
            backgroundImage: `url(${features[activeFeature].background})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            transition: 'background-image 0.5s ease-in-out'
          }}
        />

        {/* Content overlay */}
        <div className="position-relative p-3 p-md-5" style={{ minHeight: '670px' }}>
          <div className="row h-100 mt-10 px-10">
            {/* Left side - Features */}
            <div className="col-lg-5 col-12 d-flex flex-column gap-3 gap-md-4 justify-content-center">
              <h2 className="text-black fw-bold mb-4 mb-md-0" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
                What Sets Us Apart
                <br />
                Key Features Powering the
                <br />
                Future of B2B
              </h2>

              {features.map((feature, index) => (
                <div 
                  key={index}
                  className={`glass-card p-3 p-md-4 cursor-pointer transition-all ${
                    activeFeature === index ? 'active-feature' : ''
                  }`}
                  onClick={() => setActiveFeature(index)}
                  style={{
                    backgroundColor: activeFeature === index ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.8)',
                    border: activeFeature === index ? '2px solid #28a745' : '2px solid transparent',
                    transform: activeFeature === index ? 'scale(1.02)' : 'scale(1)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div className="fw-semibold mb-1 text-dark">{feature.title}</div>
                  <div className="text-muted small">{feature.description}</div>
                </div>
              ))}
            </div>

            {/* Right side - Chat */}
            <div className="col-lg-7 col-12 d-flex align-items-center justify-content-center justify-content-lg-end mt-4 mt-lg-0">
              <div 
                className="feature-chat mt-0 mt-md-18 text-white p-4 rounded-4"
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 1.8)',
                  backdropFilter: 'blur(10px)',
                  maxWidth: '350px',
                  width: '100%'
                }}
              >
                <div className="fs-5 mb-3">
                  {features[activeFeature].chatMessage}
                </div>
                {buyerId && (<button className="btn btn-light text-dark  px-4 py-2" onClick={() => {
                   window.location.href = '/app/new-rfq';
                }}>
                  Send quotation
                </button>)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesShowcase;


