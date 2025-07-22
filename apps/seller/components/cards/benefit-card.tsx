import React from 'react';

interface BenefitCardProps {
  title: string;
  description: string;
}

export const BenefitCard: React.FC<BenefitCardProps> = ({
  title,
  description,
}) => {
  return (
    <div
      className="card flex-grow-1 h-100"
      style={{ backgroundColor: '#F2F9FF' }}
    >
      <div className="card-body p-8">
        <h3 className="card-title fw-bold">{title}</h3>
        <p className="card-text text-secondary fw-semibold mt-3">
          {description}
        </p>
      </div>
    </div>
  );
};
