import React from 'react';

interface FeatureItemProps {
  title: string;
  description: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ title, description }) => {
  return (
    <div className="feature-item py-2">
      <h3 className="feature-title fw-bold fs-4 mb-2">{title}</h3>
      <p className="feature-description text-secondary">{description}</p>
    </div>
  );
};

export default FeatureItem;
