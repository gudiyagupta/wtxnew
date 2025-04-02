import Image, { StaticImageData } from 'next/image';
import React from 'react';

interface HeroSectionProps {
  imageUrl: string | StaticImageData;
  headingText: string;
  subText?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  imageUrl,
  headingText = '',
  subText = '',
}) => {
  return (
    <header className="d-flex flex-column position-relative min-vh-50 w-100 overflow-hidden text-white fw-bold justify-content-center px-5 py-5">
      <Image
        src={imageUrl}
        alt="Hero background"
        className="position-absolute h-100 w-100 object-cover top-0 start-0"
      />
      <h1 className="text-white position-relative w-75 max-w-100 px-3 fs-1">
        {headingText}
      </h1>
      {subText && (
        <p className="text-secondary position-relative w-75 max-w-100 px-3 fs-6">
          {subText}
        </p>
      )}
    </header>
  );
};

export default HeroSection;
