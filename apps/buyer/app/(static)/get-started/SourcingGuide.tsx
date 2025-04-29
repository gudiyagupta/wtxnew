import React from 'react';
import StepIndicator from './StepIndicator';

const SourcingGuide: React.FC = () => {
  const steps = [
    'Find agricultural products & suppliers',
    'Connect with verified sellers',
    'Place your order securely',
    'Pay with WorldTradeX secure payment system',
    'Ship & receive your goods hassle-free',
  ];

  return (
    <section className="container-fluid py-12 bg-light">
      <div className="container">
        <div className="row">
          <div className="col-md-6">
            <div className="mb-4">
              <h2 className="fw-bold fs-2 text-dark">
                New to Sourcing on WorldTradeX?
              </h2>
              <p className="text-secondary fw-semibold">
                Find everything you need in one place! Whether you're looking
                for ready-to-ship produce, bulk grains, organic farming
                supplies, or customized solutions, WorldTradeX helps you source
                with confidence.
              </p>
              {/* <button
                className="rounded text-white btn-primary fw-semibold rounded-2 py-2 px-3"
                style={{ backgroundColor: '#183B59', borderColor: '#183B59' }}
              >
                More Stories
              </button> */}
            </div>
          </div>
          <div className="col-md-6">
            <div className="d-flex">
              <div className="d-flex flex-column me-4">
                <StepIndicator number="01" />
                <StepIndicator number="02" />
                <StepIndicator number="03" />
                <StepIndicator number="04" />
                <StepIndicator number="05" isLast={true} />
              </div>
              <div className="d-flex flex-column justify-content-between">
                {steps.map((step, index) => (
                  <div
                    key={index}
                    className="fw-bold text-dark fs-5 mb-4"
                    style={{ marginTop: index === 0 ? '0' : '15px' }}
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SourcingGuide;
