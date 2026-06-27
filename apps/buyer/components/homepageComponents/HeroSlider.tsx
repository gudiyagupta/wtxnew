'use client';

import { useState, useEffect, useMemo } from 'react';
import { HERO_IMG, HERO_IMG1, HERO_IMG2 } from '../../assets';
import AiSearchBar from '../ai-searchbar/searcbBar';
import './homepage.css';
import Image from 'next/image';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<'product' | 'seller' | 'ppd'>('product');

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



const messages = useMemo(
  () => [
    {
      title: 'The Operating System for the Global Food Supply Chain',
      subTitle:"Source to settlement. Six integrated apps. One verified network.",
      desc1: 'Verified growers, processors, packers, and logistics across 40+ countries.',
      desc2: 'Every order traceable from the field to your dock.',
      desc3: 'Built where fragmented supply chains used to be.',
    },
    {
      title: '97% U.S. farms. Already on the map. The chain is moving.',
      subTitle:'We pre-loaded the entire national catalog, and let the farmers come claim what was already theirs.',
      desc1: 'Farmers: find your farm in 10 seconds. Claim it in 90.',
      desc2: '6.1M+ products pre-cataloged with active quotes across 29+ verified categories.',
      desc3: 'Buyers post requirements. AI-matched quotes returned in minutes, not weeks. Verified sellers and PPDs compete to be selected.',
    },
    {
      title: 'Not Every Supplier Gets In',
      subTitle:'The food businesses on World TradeX have cleared a verification stack most platforms skip entirely.',
      desc1: 'Business registration, KYB document review, and continuous sanctions screening on every entity.',
      desc2: 'Every dollar flows through a regulated US banking partner with conditional escrow release.',
      desc3: 'Every shipment tracked field-to-dock — even when the signal drops.',
    },
  ],
  []
);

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
            background: 'linear-gradient(rgb(0 0 0 / 49%) 20%, rgb(0 0 0) 100%)'
        }}
      />

      <div className="position-relative container mt-16 mt-md-10 h-100 d-flex flex-column justify-content-center" >
        <h1 className="hero-main-title fw-bold text-white text-start display-5 line-clamp-2">
          {messages[currentSlide].title}
        </h1>
          <p className="mb-8   source-step-description">
         {messages[currentSlide].subTitle}
        </p>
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
            <div
              onClick={() => setActiveTab('ppd')}
              className={`hero-search-tab ${activeTab === 'ppd' ? 'active' : ''}`}
            >
              Packers, Processors & Distributors
            </div>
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
