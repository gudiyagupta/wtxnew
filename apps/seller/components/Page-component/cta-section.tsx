import React from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
}
export const CtaSection: React.FC<FeatureCardProps> = ({
  title,
  description,
}) => {
  return (
    <>
      <section
        className="container-fluid py-10 mb-1"
        style={{ backgroundColor: '#011E2B' }}
      >
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 text-center py-4">
            <h2 className="fw-bold text-white">{title}</h2>
            <p className="text-white">{description}</p>
          </div>
        </div>
      </section>
    </>
  );
};
