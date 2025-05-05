import React from 'react';

const StatItem: React.FC<{ value: string; label: string }> = ({
  value,
  label,
}) => {
  return (
    <div className="d-flex align-items-center mb-4">
      <div
        className="me-3"
        style={{ width: '4px', height: '80px', backgroundColor: '#63cc63' }}
      ></div>
      <div>
        <div
          style={{
            fontSize: '3.5rem',
            fontWeight: 'bold',
            lineHeight: '1',
            color: '#011E2B',
          }}
        >
          {value}
        </div>
        <div style={{ fontSize: '1.1rem', color: '#011E2B' }}>{label}</div>
      </div>
    </div>
  );
};

const ProtectionOverview: React.FC = () => {
  return (
    <section className="py-12" style={{ backgroundColor: '#F2F9FF' }}>
      <div className="container">
        <div className="row">
          <div className="col-lg-6 mb-4 mb-lg-0">
            <h2
              className="mb-4"
              style={{
                fontSize: '2.2rem',
                fontWeight: 'bold',
                color: '#011E2B',
                lineHeight: '1.2',
              }}
            >
              WorldTradeX Protection ensures a smooth and safe buying experience
            </h2>
            <p
              style={{ color: '#6c757d', fontSize: '1rem', lineHeight: '1.6' }}
            >
              We provide farmers, agribusinesses, and distributors with a secure
              way to purchase agricultural products, ensuring protection against
              unexpected issues like product quality concerns or shipping
              delays. With WorldTradeX Protection, we mediate between buyers and
              suppliers to guarantee a hassle-free purchasing journey.
            </p>
            {/* <a
              href="#"
              className="text-decoration-underline mt-3 d-inline-block"
              style={{ color: "#011E2B", fontSize: "0.9rem" }}
            >
              Click here to learn more
            </a> */}
          </div>

          <div className="col-lg-6">
            <h3
              className="mb-4"
              style={{
                fontSize: '2.2rem',
                fontWeight: 'bold',
                color: '#011E2B',
                lineHeight: '1.2',
              }}
            >
              Trusted by Thousands in the Agriculture Industry
            </h3>

            <div className="row">
              <div className="col-md-6">
                <StatItem value="120M+" label="Secured Orders" />
              </div>
              <div className="col-md-6">
                <StatItem
                  value="50M+"
                  label="Agricultural Products Purchased"
                />
              </div>
            </div>

            <div className="row">
              <div className="col-md-6">
                <StatItem value="180K+" label="Verified Suppliers" />
              </div>
              <div className="col-md-6">
                <StatItem value="250M+" label="Products Available" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProtectionOverview;
