'use client';

import { useState, useEffect, useMemo } from 'react';
import { HERO_IMG, HERO_IMG1, HERO_IMG2 } from '../../assets';
import AiSearchBar from '../ai-searchbar/searcbBar';
import './homepage.css';
import Image from 'next/image';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<'product' | 'seller'>('product');

  // Memoize hero images array
  const heroImages = useMemo(() => [HERO_IMG, HERO_IMG1, HERO_IMG2], []);

  // Preload images
  useEffect(() => {
    heroImages.forEach((img) => {
      const preload = new window.Image();
      preload.src = img.src;
    });
  }, [heroImages]);

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === heroImages.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [heroImages.length]);

  const messages = useMemo(() => [
    {
      title: 'Connecting the World\'s Food Supply Chain',
      desc1: 'Trade only with trusted and authenticated suppliers.',
      desc2: 'Protect every transaction with safe digital payments.',
      desc3: 'Get your goods delivered on time, every time.',
    },
    {
      title: 'Transformation in Agriculture & Food Systems',
      desc1: 'Broken Value Chain Dependence on brokers reduces profits and market access for farmers.',
      desc2: 'Lack of transparency drives higher consumer prices and limits trust.',
      desc3: 'Small-scale farmers are excluded from global markets and growth potential',
    },
    {
      title: 'World TradeX – Transforming Global Agri-Trade',
      desc1: 'Farmers and producers list products directly cutting out middlemen.',
      desc2: 'Integrated logistics & financial systems ensure smooth transactions.',
      desc3: 'Buyers access a worldwide commodity database with fair',
    },
  ], []);

  return (
    <div className="position-relative w-100 overflow-hidden new-hero-section">
      {heroImages.map((image, index) => (
        <Image
          key={`hero-${index}`}
          src={image}
          alt="Hero background"
          fill
          priority={index === 0}
          className={`transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ objectFit: 'cover' }}
        />
      ))}

      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0.8) 100%)',
        }}
      />

      <div className="position-relative container mt-16 mt-md-10 h-100 d-flex flex-column justify-content-center" >
        <h1 className="fw-bold text-white text-start w-200 display-5 mb-8 line-clamp-2" style={{ width: '800px' }}>
          {messages[currentSlide].title}
        </h1>
        <div className="position-relative ai-search-bar-width mb-8">
          <div className="hero-search-tabs">
            <div
              onClick={() => setActiveTab('product')}
              className={`hero-search-tab ${activeTab === 'product' ? 'active' : ''}`}
            >
              Product
            </div>
            <div
              onClick={() => setActiveTab('seller')}
              className={`hero-search-tab ${activeTab === 'seller' ? 'active' : ''}`}
            >
              Growers and Suppliers
            </div>
<<<<<<< Updated upstream
=======
            <div
              onClick={() => setActiveTab('ppd')}
              className={`hero-search-tab ${activeTab === 'ppd' ? 'active' : ''}`}
            >
              Packers, Processors & Distributors
            </div>
>>>>>>> Stashed changes
          </div>
          <AiSearchBar activeTab={activeTab} />
        </div>

        <div className="d-flex justify-content-start w-100 w-xl-75 text-white hero-section-text-size gap-4 flex-wrap" style={{height:"120px", overflow:"auto", scrollbarWidth:"none", marginBottom:"40px"}}>
          {[1, 2, 3].map((i) => (
            <div
              key={`desc-${i}`}
              className={`w-100 w-md-30 text-start pe-md-4 hero-title-sec ${
                i < 3 ? 'hero-border-right' : ''
              }`}
            >
              {messages[currentSlide][`desc${i}` as keyof typeof messages[0]]}
            </div>
          ))}
        </div>
      </div>

      <div className="position-absolute bottom-0 start-0 w-100 px-3 px-md-4 px-lg-5 mb-3 mb-md-4">
        <div className="d-flex justify-content-center w-100">
          <div
            className="d-flex gap-1 gap-md-2"
            style={{ maxWidth: '1100px', width: '100%' }}
          >
            {heroImages.map((_, index) => (
              <button
                key={`indicator-${index}`}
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
                  minWidth: '20px',
                }}
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              >
                <div
                  className="position-absolute top-0 start-0 h-100"
                  style={{
                    width: index === currentSlide ? '100%' : '0%',
                    background: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '2px',
                    transition: 'width 0.3s ease',
                    boxShadow: index === currentSlide ? '0 0 6px rgba(255, 255, 255, 0.8)' : 'none',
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
