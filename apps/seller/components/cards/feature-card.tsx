import React from 'react';

interface FeatureCardProps {
  title: string;
  description: string;
  imageUrl: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  imageUrl,
}) => {
  return (
    <div className="card flex-grow-1 h-100 border border-secondary">
      <div className="card-bod p-4">
        <img
          src={imageUrl}
          alt={title}
          className="img-fluid mb-2"
          style={{ width: '70px' }}
        />
        <h3 className="card-title fw-bold fs-4 mt-4">{title}</h3>
        <p className="card-text text-secondary fw-semibold mt-4">
          {description}
        </p>
      </div>
    </div>
  );
};
