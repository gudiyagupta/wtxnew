import React from 'react';
import { Globe } from 'lucide-react';
import './banner.css'; // Keep general styles here
import AppTopBanner from '../app-promo/AppTopBanner';

const GlobalLaunchBanner = () => {
  return (
    <div
      className="banner-bg"
      style={{ position: 'relative', overflow: 'hidden' }}
    >
      {/* Pattern Background */}
      <div
        className="pattern-bg"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.2,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
          animation: 'pulse 4s ease-in-out infinite',
          zIndex: 1,
        }}
      />

      {/* Animated Background Circles */}
      <div className="position-absolute top-0 start-0 w-100 h-100">
        <div
          className="circle-1"
          style={{
            position: 'absolute',
            top: '25%',
            left: '25%',
            width: '8rem',
            height: '8rem',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '50%',
            filter: 'blur(3rem)',
            animation: 'bounce 2s infinite',
            zIndex: 2,
          }}
        />
        <div
          className="circle-2"
          style={{
            position: 'absolute',
            bottom: '25%',
            right: '25%',
            width: '6rem',
            height: '6rem',
            backgroundColor: 'rgba(147, 197, 253, 0.2)',
            borderRadius: '50%',
            filter: 'blur(1.5rem)',
            animation: 'pulse 2s infinite',
            zIndex: 2,
          }}
        />
      </div>

      <div
        className="container-fluid px-4 py-3 py-md-4 position-relative"
        style={{ zIndex: 3 }}
      >
        <div className="row align-items-center g-4">
          {/* Left column */}
          <div className="col-12 col-md-6">
            <div className="d-flex flex-column flex-md-row align-items-center align-items-md-start justify-content-center justify-content-md-start text-center text-md-start mb-2 gap-3">
              <Globe
                className="text-blue-200 mt-6"
                size={24}
                style={{
                  animation: 'spin 8s linear infinite',
                }}
              />
              <h1 className="h2 h1-md fw-bold lh-sm mb-0">
                <span className="d-block text-white">REGISTER NOW FOR OUR</span>
                <span
                  className="d-block fw-bold gradient-text"
                  style={{
                    background:
                      'linear-gradient(to right, #fbbf24, #f97316, #ef4444)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    animation: 'pulse 2s infinite',
                  }}
                >
                  2026 GLOBAL LAUNCH
                </span>
              </h1>
            </div>
          </div>

          {/* Right column */}
          <div className="col-12 col-md-6 text-center text-md-end">
            <div className="h4 h3-md fw-bold text-blue-200 mb-2">
              FULL WEBSITE & APP ACCESS 2026
            </div>
            <p className="small fs-6-md mb-0 text-blue-100">
              Be part of the revolutionary transformation in global trade. Join
              thousands of businesses connecting worldwide.
            </p>
          </div>
        </div>
      </div>

      <div
        className="bottom-border"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '4px',
          background: 'linear-gradient(to right, #fbbf24, #f97316, #ef4444)',
          zIndex: 4,
        }}
      ></div>

      {/* Keyframes in style tag (if not defined globally) */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @keyframes bounce {
          0%, 20%, 53%, 80%, 100% { transform: translate3d(0,0,0); }
          40%, 43% { transform: translate3d(0, -30px, 0); }
          70% { transform: translate3d(0, -15px, 0); }
          90% { transform: translate3d(0, -4px, 0); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default GlobalLaunchBanner;
