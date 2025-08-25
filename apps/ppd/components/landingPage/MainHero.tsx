import React from 'react';
import { ArrowRight } from 'lucide-react';
import HEROIMG from '../../assets/ppd_heroImg.png';
import Link from 'next/link';

type props = {
  onLearnMoreClick: () => void;
};
const MainHero = ({ onLearnMoreClick }: props) => {
  return (
    <div
      className="hero-main py-5"
      style={{
        background: 'linear-gradient(to right, #243949 0%, #517fa4 100%)',
      }}
    >
      <div className="container">
        <div className="row align-items-center py-5">
          <div className="col-lg-6 mb-5 mb-lg-0 text-white fade-in">
            <h1 className="display-3 fw-bold mb-4 text-white">
              Transforming Global Trade
            </h1>
            <p className="lead mb-4">
              World TradeX connects buyers, sellers, processors, and logistics
              providers in one seamless platform, revolutionizing the B2B
              marketplace experience.
            </p>
            <div className="d-flex gap-3">
              <Link
                href="/login"
                className="btn btn-light btn-lg px-4 rounded-pill"
              >
                Get Started
              </Link>
              <button
                onClick={onLearnMoreClick}
                className="btn btn-outline-light btn-lg px-4 rounded-pill"
              >
                Learn More <ArrowRight size={18} className="ms-2" />
              </button>
            </div>
          </div>
          <div className="col-lg-6 scale-in">
            <div className="position-relative">
              <img
                src={HEROIMG.src}
                alt="Food production facility"
                className="img-fluid rounded-4 shadow"
                style={{
                  maxHeight: '500px',
                  width: '100%',
                  objectFit: 'cover',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainHero;
