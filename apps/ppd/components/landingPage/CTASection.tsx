import Link from 'next/link';
import React from 'react';

const CTASection = () => {
  return (
    <div
      className="py-8 py-md-14 text-white"
      style={{
        background: 'linear-gradient(to right, #0a3364, #146b45)',
      }}
    >
      <div className="container text-center py-4">
        <h2 className="display-5 fw-bold mb-4 text-white">
          Ready to Start Your Production Journey?
        </h2>
        <p
          className="lead text-white-50 mb-5 mx-auto"
          style={{ maxWidth: '800px' }}
        >
          Join WorldTradeX PPD network and access our global manufacturing
          capabilities for your foods and agriculture needs.
        </p>

        <div className="d-flex flex-column flex-sm-row justify-content-center gap-3">
          <Link
            href="/login"
            className="btn btn-lg btn-light text-primary fw-medium px-5 py-3"
          >
            Become a Partner
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CTASection;
