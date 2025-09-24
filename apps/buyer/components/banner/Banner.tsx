'use client'
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
interface BannerProps {
  imageUrl: { src: string };
  text: string;
  description?: string;
}

const Banner: React.FC<BannerProps> = ({ imageUrl, text, description }) => {
  const searchParams = useSearchParams();
  const platform = searchParams.get('platform');
    const [hide, setHide] = useState(false);
  
    useEffect(() => {
      setHide(platform === 'flutter');
    }, [platform]);

  return (
    <div className={`position-relative text-white ${!hide ? 'mt-18 mt-md-16' : ''}`}>
      {/* Banner Image */}
      <img
        src={imageUrl.src}
        alt="Banner"
        className="img-fluid w-100 banner-height"
      />
      <div
        className="position-absolute top-50 start-50 translate-middle text-center w-75 w-md-100"
      >
        <h2 className="text-white responsive-heading mt-2">{text}</h2>
        {description && (
          <p className="text-white">{description}</p>
        )}
      </div>
    </div>
  );
};

export default Banner;

