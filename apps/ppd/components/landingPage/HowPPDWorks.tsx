import React from 'react';

const HowPPDWorks = () => {
  return (
    <div className="py-8 py-md-14 bg-white">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="display-6 fw-bold mb-3">How PPD Works</h2>
          <p
            className="lead text-secondary mx-auto"
            style={{ maxWidth: '800px' }}
          >
            Our streamlined process ensures quality production and timely
            delivery of your food and agriculture products.
          </p>
        </div>

        <div className="timeline-container d-none d-md-block">
          <div className="timeline-line"></div>

          {/* Step 1 */}
          <div className="row mb-5 position-relative">
            <div className="col-md-5 text-end">
              <h3 className="h4 fw-bold text-primary mb-3">
                1. Order Placement
              </h3>
              <p className="text-secondary">
                Buyers place orders with detailed specifications through the
                WorldTradeX platform, indicating product requirements, quantity,
                and delivery timeline.
              </p>
            </div>

            <div className="col-md-1"></div>

            <div className="col-md-6 position-relative">
              <div className="timeline-dot timeline-dot-left"></div>
              <div className="timeline-content p-3">
                <img
                  src="https://images.unsplash.com/photo-1558478551-1a378f63328e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Order placement"
                  className="img-fluid rounded shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="row mb-5 position-relative">
            <div className="col-md-6 position-relative order-2 order-md-1">
              <div className="timeline-dot timeline-dot-right"></div>
              <div className="timeline-content p-3">
                <img
                  src="https://images.unsplash.com/photo-1589923188900-85dae523342b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Production planning"
                  className="img-fluid rounded shadow-sm"
                />
              </div>
            </div>

            <div className="col-md-1 order-md-2"></div>

            <div className="col-md-5 order-1 order-md-3">
              <h3 className="h4 fw-bold text-primary mb-3">
                2. Production Planning
              </h3>
              <p className="text-secondary">
                Our team analyzes the order, sources the required raw materials,
                and plans the production schedule to ensure timely delivery.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="row mb-5 position-relative">
            <div className="col-md-5 text-end">
              <h3 className="h4 fw-bold text-primary mb-3">
                3. Manufacturing Process
              </h3>
              <p className="text-secondary">
                Raw materials are converted into finished products following
                strict food safety standards at our production facilities.
              </p>
            </div>

            <div className="col-md-1"></div>

            <div className="col-md-6 position-relative">
              <div className="timeline-dot timeline-dot-left"></div>
              <div className="timeline-content p-3">
                <img
                  src="https://images.unsplash.com/photo-1564419451681-6870538b3931?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Manufacturing process"
                  className="img-fluid rounded shadow-sm"
                />
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="row position-relative">
            <div className="col-md-6 position-relative order-2 order-md-1">
              <div className="timeline-dot timeline-dot-right"></div>
              <div className="timeline-content p-3">
                <img
                  src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                  alt="Logistics and delivery"
                  className="img-fluid rounded shadow-sm"
                />
              </div>
            </div>

            <div className="col-md-1 order-md-2"></div>

            <div className="col-md-5 order-1 order-md-3">
              <h3 className="h4 fw-bold text-primary mb-3">
                4. Logistics & Delivery
              </h3>
              <p className="text-secondary">
                Once products are ready, they are packaged and dispatched
                through our logistics network, with real-time tracking available
                until delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Mobile version */}
        <div className="d-md-none">
          {/* Step 1 */}
          <div className="card mb-4">
            <div className="card-body">
              <h3 className="h4 fw-bold text-primary mb-3">
                1. Order Placement
              </h3>
              <img
                src="https://images.unsplash.com/photo-1558478551-1a378f63328e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Order placement"
                className="img-fluid rounded mb-3"
              />
              <p className="text-secondary">
                Buyers place orders with detailed specifications through the
                WorldTradeX platform, indicating product requirements, quantity,
                and delivery timeline.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="card mb-4">
            <div className="card-body">
              <h3 className="h4 fw-bold text-primary mb-3">
                2. Production Planning
              </h3>
              <img
                src="https://images.unsplash.com/photo-1589923188900-85dae523342b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Production planning"
                className="img-fluid rounded mb-3"
              />
              <p className="text-secondary">
                Our team analyzes the order, sources the required raw materials,
                and plans the production schedule to ensure timely delivery.
              </p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="card mb-4">
            <div className="card-body">
              <h3 className="h4 fw-bold text-primary mb-3">
                3. Manufacturing Process
              </h3>
              <img
                src="https://images.unsplash.com/photo-1564419451681-6870538b3931?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Manufacturing process"
                className="img-fluid rounded mb-3"
              />
              <p className="text-secondary">
                Raw materials are converted into finished products following
                strict food safety standards at our production facilities.
              </p>
            </div>
          </div>

          {/* Step 4 */}
          <div className="card">
            <div className="card-body">
              <h3 className="h4 fw-bold text-primary mb-3">
                4. Logistics & Delivery
              </h3>
              <img
                src="https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Logistics and delivery"
                className="img-fluid rounded mb-3"
              />
              <p className="text-secondary">
                Once products are ready, they are packaged and dispatched
                through our logistics network, with real-time tracking available
                until delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowPPDWorks;
