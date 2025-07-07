import React from 'react';
import './storefront.css';

interface ContentSectionProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const ContentSection: React.FC<ContentSectionProps> = ({
  title,
  description,
  children,
}) => {
  return (
    <div className="content-section">
      <div>
        <h2 className="content-title mb-3">{title}</h2>
        <p className="content-description">{description}</p>
      </div>
      <div className="content-items">{children}</div>
    </div>
  );
};
