import React from 'react';
import './storefront.css';

interface InfoBoxProps {
  icon: any;
  title: string;
  description: string;
}

export const InfoBox: React.FC<InfoBoxProps> = ({
  icon,
  title,
  description,
}) => {
  return (
    <div className="info-box-2 d-flex align-items-center">
      <div className="d-flex flex-column">
        <div className="d-flex align-items-center mb-3">
          <img src={icon} alt="bulb_icon" className="me-3" />
          <div className="info-title-2">{title}</div>
        </div>
        <div className="info-description">{description}</div>
      </div>
    </div>
  );
};
