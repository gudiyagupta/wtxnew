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
   description:
    "From source to settlement, farmer to buyer, harvest to wire transfer, on a single platform.\nOther marketplaces hand you a supplier list and walk away.",
      background: FUTURE_OF_B2B.src,
      chatMessage: "Sourcing 5,000 MT US #2 Yellow Soybeans for Q1 export. Origin: Iowa / Illinois. Min 35% protein, ≤13% moisture, ≤2% FM. FOB New Orleans. Need verified growers and co-op aggregators only."
    },
    {
      description: "World TradeX moves the entire trade: verified sourcing, escrow-held payments, multi-modal logistics, customs clearance, and local-currency payout in 40+ countries, every step traceable from the field to your dock.",
      background: FUTURE_OF_B2B2.src,
      chatMessage: "Sourcing 5,000 MT US #2 Yellow Soybeans for Q1 export. Origin: Iowa / Illinois. Min 35% protein, ≤13% moisture, ≤2% FM. FOB New Orleans. Need verified growers and co-op aggregators only."
    },
    {
      description: "Six apps. One ecosystem. Built for the businesses replacing fragmented food supply chains with infrastructure.",
      background: FUTURE_OF_B2B3.src,
      chatMessage: "Sourcing 5,000 MT US #2 Yellow Soybeans for Q1 export. Origin: Iowa / Illinois. Min 35% protein, ≤13% moisture, ≤2% FM. FOB New Orleans. Need verified growers and co-op aggregators only."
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
                The Operating System 
                <br />
                for Global Food Trade
                 <br />
              
              </h2>

              {features.map((feature, index) => (
                <div
                  key={index}
                  className={`glass-card p-3 p-md-4 cursor-pointer transition-all ${activeFeature === index ? 'active-feature' : ''
                    }`}
                  onClick={() => setActiveFeature(index)}
                  style={{
                    backgroundColor: activeFeature === index ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.8)',
                    border: activeFeature === index ? '2px solid #28a745' : '2px solid transparent',
                    transform: activeFeature === index ? 'scale(1.02)' : 'scale(1)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {/* <div className="fw-semibold mb-1 text-dark">{feature.title}</div> */}
                  <div className="text-muted small" style={{ whiteSpace: 'pre-line' }}>{feature.description}</div>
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


