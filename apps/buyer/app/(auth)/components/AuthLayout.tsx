'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import './auth-layout.css';
import heroImage from '../../../assets/auth/hero.jpg';
import logoIcon from '../../../assets/auth/logo.png';

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  imageUrl?: string;
  /** Optional content pinned to the top-right corner (e.g. language/currency selector) */
  topRightContent?: React.ReactNode;
}

export default function AuthLayout({
  children,
  imageUrl,
  topRightContent,
}: AuthLayoutProps) {
  const bgImage = imageUrl || heroImage;
  const [viewportHeight, setViewportHeight] = useState('100vh');

  useEffect(() => {
    const updateHeight = () => {
      if (typeof window !== 'undefined') {
        const isMobile = window.innerWidth < 768;
        setViewportHeight(isMobile ? '90vh' : '100vh');
      }
    };

    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  return (
    <div className=" bg-dark-gray position-relative "
    style={{
<<<<<<< Updated upstream
        minHeight: viewportHeight
=======
        minHeight: window.innerWidth < 768 ? '90vh' : '100vh'
>>>>>>> Stashed changes
      }}>
      <div className="container-fluid p-0">
        <div className="row g-0   "
         style={{
            minHeight: viewportHeight
          }}>
          {/* Left side - Image Section (60%) */}
          <div className="col-lg-7 d-none d-lg-flex position-relative auth-image-wrapper auth-image-enter">
            <div className="w-100 h-100 position-relative auth-image-border">
              <Image
                src={bgImage}
                alt="Hero"
                fill
                style={{ objectFit: 'cover' }}
                priority
              />
            </div>
          </div>

          {/* Mobile Image Section */}
          <div className="col-12 d-lg-none auth-mobile-image-wrapper ">
            <div className="position-relative auth-mobile-hero">
              <Image
                src={bgImage}
                alt="Hero"
                fill
                style={{ objectFit: 'cover' }}
                priority
              />
            </div>
          </div>

          {/* Right side - Form Section (40%) */}
          <div className="col-12 col-lg-5 bg-white d-flex flex-column px-4 py-4 px-md-5 py-md-5 form-section-height">
            {/* Logo Section - Fixed at Top */}
            <div className="text-center mb-3 mb-md-5">
              <div className="d-flex align-items-center justify-content-center mb-2 auth-logo-row">
                <Image
                  src={logoIcon}
                  alt="Logo"
                  width={180}
                  height={38}
                  style={{ objectFit: 'contain', maxWidth: '100%', height: 'auto' }}
                  className="img-fluid"
                />
                {topRightContent && (
                  <div className="auth-logo-row-right">{topRightContent}</div>
                )}
              </div>
              {/* Divider Line */}
              <hr className="auth-logo-divider" />
            </div>

            {/* Form Content - Centered with proper spacing */}
            <div className="d-flex  justify-content-center flex-grow-1">
              <div className="w-100 px-2 px-sm-3 px-md-4 px-lg-0" style={{ maxWidth: '600px' }}>
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

