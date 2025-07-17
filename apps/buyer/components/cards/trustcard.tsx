import React from 'react';

interface TrustCardProps {
  title: string;
  description: string;
}

export const TrustCard: React.FC<TrustCardProps> = ({ title, description }) => {
  return (
    <article
      className="card h-100 p-4 mb-3"
      style={{
        border: '1px solid #183B59',
        borderRadius: '10px',
        backgroundColor: '#F2F9FF',
      }}
    >
      <div className="card-body d-flex flex-column gap-3">
        <h3 className="card-title fw-bold" style={{ color: '#253D4E' }}>
          {title}
        </h3>
        <p className="card-text fw-semibold" style={{ color: '#8A8A8A' }}>
          {description}
        </p>
      </div>
    </article>
  );
};
