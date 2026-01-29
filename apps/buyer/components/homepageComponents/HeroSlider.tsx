'use client';

import { useState, useEffect } from 'react';
import { HERO_IMG, HERO_IMG1, HERO_IMG2 } from '../../assets';
import AiSearchBar from '../ai-searchbar/searcbBar';
import './homepage.css';
import Image from 'next/image';

const HeroSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeTab, setActiveTab] = useState<'product' | 'seller'>('product');

  // Array of hero images to cycle through
  const heroImages = [HERO_IMG, HERO_IMG1, HERO_IMG2];

    // Preload all hero images in JS
    useEffect(() => {
      heroImages.forEach((img) => {
        const preload = new window.Image();
        preload.src = img.src;
      });
    }, []);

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
    <div className="position-relative w-100 overflow-hidden new-hero-section">
      {/* Background Images */}
      {/* {heroImages.map((image, index) => (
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
      ))} */}
        {heroImages.map((image, index) => (
        <Image
          key={index}
          src={image}
          alt="Hero background"
          fill
          priority={index === 0} // preload first image instantly
          className={`transition-opacity duration-1000 ${
            index === currentSlide ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ objectFit: 'cover' }}
        />
      ))}

      {/* Gradient Overlay */}
      <div
        className="position-absolute top-0 start-0 w-100 h-100"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0.8) 100%)',
        }}
      />

      {/* Hero Content */}
      <div className="position-relative container mt-16 mt-md-10 h-100 d-flex flex-column justify-content-center">
        <h1 className="fw-bold text-white text-start w-100 w-xl-50 display-5 mb-8">
          {currentSlide === 1
            ? 'Transformation in Agriculture & Food Systems'
            : currentSlide === 2
            ? 'World TradeX – Transforming Global Agri-Trade'
            : ' Connecting the World’s Food Supply Chain'}
        
        </h1>
        <div className="position-relative ai-search-bar-width mb-8">
          {/* Product and Seller Tabs */}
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
          </div>
          <AiSearchBar activeTab={activeTab} />
        </div>
        {/* Search Bar */}
        {/* <div className="position-relative mb-5" style={{ maxWidth: '80px' }}>
      <AiSearchBar />
    </div> */}

        {/* Feature Highlights */}
        <div className="d-flex justify-content-start w-100 w-xl-75 text-white hero-section-text-size gap-4 flex-wrap">
          <div className="w-100 w-md-30 text-start pe-md-4 hero-border-right hero-title-sec">
              {currentSlide === 1
            ? 'Broken Value Chain Dependence on brokers reduces profits and market access for farmers.'
            : currentSlide === 2
            ? 'Farmers and producers list products directly cutting out middlemen.'
            : 'Trade only with trusted and authenticated suppliers.'}
          
          </div>
          <div className="w-100 w-md-30 text-start pe-md-4 hero-border-right hero-title-sec">
              {currentSlide === 1
            ? 'Lack of transparency drives higher consumer prices and limits trust.'
            : currentSlide === 2
            ? 'Integrated logistics & financial systems ensure smooth transactions.'
            : 'Protect every transaction with safe digital payments.'}
          
          </div>
          <div className="w-100 w-md-30 text-start hero-title-sec">
              {currentSlide === 1
            ? 'Small-scale farmers are excluded from global markets and growth potential'
            : currentSlide === 2
            ? 'Buyers access a worldwide commodity database with fair'
            : 'Get your goods delivered on time, every time.'}
            
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="position-absolute bottom-0 start-0 w-100 px-3 px-md-4 px-lg-5 mb-3 mb-md-4">
        <div className="d-flex justify-content-center w-100">
          <div
            className="d-flex gap-1 gap-md-2"
            style={{ maxWidth: '1100px', width: '100%' }}
          >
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
                  minWidth: '20px',
                }}
                onClick={() => setCurrentSlide(index)}
              >
                <div
                  className="position-absolute top-0 start-0 h-100"
                  style={{
                    width: index === currentSlide ? '100%' : '0%',
                    background: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '2px',
                    transition: 'width 0.3s ease',
                    boxShadow:
                      index === currentSlide
                        ? '0 0 6px rgba(255, 255, 255, 0.8)'
                        : 'none',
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
