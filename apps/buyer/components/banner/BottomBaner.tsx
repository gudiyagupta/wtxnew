'use client'
import React, { useEffect, useState } from 'react';

interface BottomBannerProps {
  imageUrl: any;
  heading: string;
  description: string;
  buttonText: string;
  buttonLink: string;
}

const BottomBanner: React.FC<BottomBannerProps> = ({
  imageUrl,
  heading,
  description,
  buttonText,
  buttonLink,
}) => {
  const [token, setToken] = useState('');

  useEffect(() => {
    const getLoggedUser = () => {
      return window.localStorage.getItem('accessToken') || '';
    };
    setToken(getLoggedUser());
  }, []);

  return (
    <div className="position-relative">
      <div className="position-relative">
        <img src={imageUrl.src} alt="Banner" className="w-100" />
      </div>
      <div className="position-absolute top-50 start-50 translate-middle d-flex text-center flex-column gap-md-3 ">
        <h1 className="text-white fw-bold responsive-heading">{heading}</h1>
        <p className="text-white responsive-para px-2 px-md-0">{description}</p>
       {!token && <div>
          <a
            href={buttonLink}
            className="btn btn-light py-1 py-md-3 px-5 px-md-4 text-dark"
          >
            {buttonText}
          </a>
        </div>}
      </div>
    </div>
  );
};

export default BottomBanner;
