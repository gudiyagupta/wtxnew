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
      {/* Text Section */}
      <div className="col-12 col-lg-6 mb-4 mb-lg-0 text-white fade-in text-center text-lg-start">
        <h1 className="fw-bold mb-3 text-white display-5 display-lg-3">
          Transforming Global Trade
        </h1>
        <p className="lead mb-4 px-2 px-lg-0">
          World TradeX connects buyers, sellers, processors, and logistics
          providers in one seamless platform, revolutionizing the B2B
          marketplace experience.
        </p>
        <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center justify-content-lg-start">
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

      {/* Image Section */}
      <div className="col-12 col-lg-6 scale-in text-center">
        <div className="position-relative">
          <img
            src={HEROIMG.src}
            alt="Food production facility"
            className="img-fluid rounded-4 shadow hero-img"
            style={{
              width: '100%',
              objectFit: 'cover',
              maxHeight: '500px', // default for web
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
