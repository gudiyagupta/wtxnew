import React from 'react';

const IntroSection: React.FC = () => {
  // const statistics = [
  //   { value: '150+', label: 'Countries and Regions' },
  //   { value: '30+', label: 'Agricultural Industries' },
  //   { value: '4,500+', label: 'Product Categories' },
  //   { value: '12', label: 'Languages Translated' },
  // ];

  return (
    <section className="container-fluid bg-white py-13">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-10 col-lg-8 text-center mb-5">
            <h1 className="fw-bold fs-1 mb-4" style={{ color: '#011E2B' }}>
              What is World TradeX?
            </h1>
            <p className="fs-6 fw-semibold" style={{ color: '#8A8A8A' }}>
              World TradeX is a leading global marketplace for agricultural
              products, connecting buyers and suppliers across the world. With
              years of experience in B2B agricultural trade, we make sourcing,
              purchasing, and shipping for businesses of all sizes.
            </p>
          </div>
        </div>

        <div className="row mt-5 justify-content-between">
          {/* {statistics.map((stat, index) => (
            <div key={index} className="col-md-6 col-lg-3 mb-4 mb-lg-0">
              <div className="ps-4" style={{ borderLeft: '6px solid #6CC358' }}>
                <div
                  className="fw-bold"
                  style={{
                    fontSize: '56px',
                    lineHeight: '56px',
                    color: '#011E2B',
                  }}
                >
                  {stat.value}
                </div>
                <div className="fw-bold fs-5" style={{ color: '#011E2B' }}>
                  {stat.label}
                </div>
              </div>
            </div>
          ))} */}
        </div>
      </div>
    </section>
  );
};

export default IntroSection;
