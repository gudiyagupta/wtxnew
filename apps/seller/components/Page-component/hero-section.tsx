import React from 'react';

interface FeatureCardProps {
  title1: string;
  title2?: string;
  description: string;
  imageUrl: string;
}
export const HeroSection: React.FC<FeatureCardProps> = ({
  title1,
  title2,
  description,
  imageUrl,
}) => {
  return (
    <>
      <header
        className="container-fluid py-5 hero-section"
        style={{
          backgroundImage: `url(${imageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          height: '440px',
        }}
      >
        <div className="container">
          <div className="row">
            <div className="col-md-8 ">
              <div className="py-2 mt-10">
                <h1 className="display-6 fw-bold text-white hero-title">
                  {title1}
                  <br />
                  {title2}
                </h1>
                <p className="lead  hero-desc" style={{ color: '#D2D2D2' }}>
                  {description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};
