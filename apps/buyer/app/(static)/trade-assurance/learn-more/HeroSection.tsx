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
    <header className="flex flex-col relative min-h-[356px] w-full overflow-hidden text-[50px] text-white font-bold justify-center px-20 py-[87px] max-md:max-w-full max-md:text-[40px] max-md:px-5">
      <Image
        src={imageUrl}
        alt="Hero background"
        className="absolute h-full w-full object-cover inset-0"
      />
      <h1 className="text-white relative w-[790px] max-w-full px-6 max-md:max-w-full max-md:text-[40px] max-md:px-5">
        {headingText}
      </h1>
      {subText && (
        <p className="text-[#D2D2D2] relative w-[790px] max-w-full px-6 max-md:max-w-full max-md:px-5 text-base">
          {subText}
        </p>
      )}
    </header>
  );
};

export default HeroSection;
