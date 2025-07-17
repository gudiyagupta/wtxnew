import React from 'react';
import SUSTAINIBILITY from '../../assets/sustainibilty.jpg';

const Sustainability = () => {
  return (
    <div className="py-8 py-md-14 bg-white position-relative overflow-hidden">
      <div className="container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-6 order-lg-2">
            <div className="position-relative">
              <div className="blob-effect blob-effect-1"></div>
              <div className="blob-effect blob-effect-2"></div>

              <div className="position-relative shadow rounded">
                <img
                  src={SUSTAINIBILITY.src}
                  alt="Sustainable agriculture"
                  className="img-fluid rounded"
                />
              </div>
            </div>
          </div>

          <div className="col-lg-6 order-lg-1">
            <h2 className="display-6 fw-bold mb-4">
              Our Commitment to Sustainability
            </h2>
            <p className="lead mb-4">
              At PPD, we believe sustainable agriculture and food production are
              essential for our planet&apos;s future. We&apos;ve implemented
              eco-friendly practices across our entire production chain.
            </p>

            <div className="mb-4">
              <div className="d-flex align-items-start mb-4">
                <div
                  className="icon-bg-green rounded-circle d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    className="bi"
                    width="24"
                    height="24"
                    fill="currentColor"
                  >
                    <path
                      className="text-dark"
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    ></path>
                  </svg>
                </div>
                <div>
                  <h3 className="h5 fw-semibold mb-2">Responsible Sourcing</h3>
                  <p className="text-secondary">
                    We work with farmers who practice sustainable agriculture,
                    preserving biodiversity and protecting natural resources.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start mb-4">
                <div
                  className="icon-bg-blue rounded-circle d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    className="bi"
                    width="24"
                    height="24"
                    fill="currentColor"
                  >
                    <path className="text-dark" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div>
                  <h3 className="h5 fw-semibold mb-2">
                    Reduced Carbon Footprint
                  </h3>
                  <p className="text-secondary">
                    Our production facilities use renewable energy and implement
                    energy-efficient technologies to minimize environmental
                    impact.
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start">
                <div
                  className="icon-bg-amber rounded-circle d-flex align-items-center justify-content-center me-3 flex-shrink-0"
                  style={{ width: '48px', height: '48px' }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    fill="none"
                    stroke="black"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="12" y1="6" x2="12" y2="18" />
                    <line x1="6" y1="12" x2="18" y2="12" />
                  </svg>
                </div>
                <div>
                  <h3 className="h5 fw-semibold mb-2">
                    Eco-Friendly Packaging
                  </h3>
                  <p className="text-secondary">
                    We use recyclable, biodegradable, and compostable packaging
                    materials to reduce waste and environmental pollution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sustainability;
