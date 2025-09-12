'use client';

import { useState, useEffect } from 'react';
import { HERO_IMG, BUYER_BANNER, SELLER_BANNER, PPD_BANNER } from '../../assets';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Array of hero images to cycle through
  const heroImages = [
    HERO_IMG,
    // BUYER_BANNER,
    // SELLER_BANNER,
    // PPD_BANNER,
  ];

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => 
        prevSlide === heroImages.length - 1 ? 0 : prevSlide + 1
      );
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <div className="position-relative w-100 h-100 overflow-hidden">
      {/* Background Images */}
      {heroImages.map((image, index) => (
        <div
          key={index}
          className={`position-absolute top-0 start-0 w-100 h-100 transition-all duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            backgroundImage: `url(${image.src})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        />
      ))}
      
      {/* Gradient Overlay */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(0,0,0,1.6) 100%)',
        }}
      />
      
      {/* Slide Indicators */}
      <div className="position-absolute bottom-0 start-0 w-100 px-3 px-md-4 px-lg-5 mb-3 mb-md-4">
        <div className="d-flex justify-content-center w-100">
          <div className="d-flex gap-1 gap-md-2" style={{ maxWidth: '1100px', width: '100%' }}>
            {heroImages.map((_, index) => (
              <button
                key={index}
                className="position-relative flex-grow-1"
                style={{
                  height: '3px',
                  padding: 0,
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.3)',
                  borderRadius: '2px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  overflow: 'hidden',
                  minWidth: '20px'
                }}
                onClick={() => setCurrentSlide(index)}
              >
                {/* Active indicator bar */}
                <div
                  className="position-absolute top-0 start-0 h-100"
                  style={{
                    width: index === currentSlide ? '100%' : '0%',
                    background: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '2px',
                    transition: 'width 0.3s ease',
                    boxShadow: index === currentSlide ? '0 0 6px rgba(255, 255, 255, 0.8)' : 'none'
                  }}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroSlider;
