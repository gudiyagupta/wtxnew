import React from 'react';

interface FeatureCardProps {
  title: string;
  ctaText?: string;
  description: string;
}
export const ExplorerSection: React.FC<FeatureCardProps> = ({
  title,
  description,
  ctaText,
}) => {
  return (
    <>
      <section
        className="py-10"
        style={{
          backgroundColor: '#F2F9FF',
        }}
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8 col-lg-9 mb-4 mb-md-0">
              <div className="d-flex flex-column gap-3">
                <h1 className="fw-bold text-dark">{title}</h1>
                <p className="text-secondary">{description}</p>
              </div>
            </div>
            <div className="col-md-4 col-lg-3 text-md-end">
              <button
                className="btn btn-outline-primary"
                style={{
                  color: '#011e2b',
                  borderColor: '#011e2b',
                }}
              >
                Start Exploring
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
