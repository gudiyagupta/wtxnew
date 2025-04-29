import React from 'react';
import '../safePayments.css';
import Image, { StaticImageData } from 'next/image';

interface HelpCardProps {
  iconSrc: string;
  title: string;
  linkText: string;
  redirection: string;
}

export const HelpCard: React.FC<HelpCardProps> = ({
  iconSrc,
  title,
  linkText,
  redirection,
}) => {
  return (
    <div className="help-card">
      <div className="help-card-icon">
        <img src={iconSrc} alt={title} className="img-fluid" />
      </div>
      <h3>{title}</h3>
      <a className="text-dark cursor-pointer" href={redirection}>
        {linkText}
      </a>
    </div>
  );
};
