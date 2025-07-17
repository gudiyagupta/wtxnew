import React from 'react';

interface AdvantageFeatureProps {
  title: string;
  description: string;
}

export const AdvantageFeature: React.FC<AdvantageFeatureProps> = ({
  title,
  description,
}) => {
  return (
    <article className="mb-4">
      <h3 className="fw-bold fs-4" style={{ color: '#011E2B' }}>
        {title}
      </h3>
      <p className="fw-semibold" style={{ color: '#828282' }}>
        {description}
      </p>
    </article>
  );
};
