import React from 'react';
import './storefront.css';

interface FeatureCardProps {
  number: string;
  title: string;
  description: string;
  imageUrl: string;
  imagePosition?: 'left' | 'right';
  children?: React.ReactNode;
}

export const StoreFrontSection: React.FC<FeatureCardProps> = ({
  number,
  title,
  description,
  imageUrl,
  imagePosition = 'left',
  children,
}) => {
  const ImageComponent = () => (
    <img src={imageUrl} alt={title} className="feature-image" />
  );

  const ContentComponent = () => (
    <div className="d-flex flex-column">
      <div className="feature-number mb-3">{number}</div>
      <div className="feature-title mb-3">{title}</div>
      <div className="feature-description mb-3">{description}</div>
      {children}
    </div>
  );

  return (
    <div className="feature-card">
      <div className="row align-items-center gap-14">
        {imagePosition === 'left' ? (
          <>
            <div className="col-md-4">
              <ImageComponent />
            </div>
            <div className="col-md-6">
              <ContentComponent />
            </div>
          </>
        ) : (
          <>
            <div className="col-md-6">
              <ContentComponent />
            </div>
            <div className="col-md-4">
              <ImageComponent />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
