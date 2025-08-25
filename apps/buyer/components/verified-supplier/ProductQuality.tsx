import React from 'react';
import FeatureCard from './ui/FeatureCard';
import './verifiedSupplier.css';
import ProductCard from './ui/ProductCard';

const ProductQuality: React.FC = () => {
  return (
    <>
      <section className="product-section">
        <img
          src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/f153d6899f82af129efbbfdc061e321d36ad801b?placeholderIfAbsent=true"
          alt="Hero background"
          className="product-bg"
        />
        <div className="container position-relative text-center">
          <div>
            <h1 className="text-white">
              Trade with confidence from product quality to purchase security
            </h1>
            <p>
              Ensure product quality and on-time delivery with Trade Protection,
              the World TradeX order assurance service.
            </p>
          </div>
          <div className="feature-cards">
            <ProductCard
              iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/6c43b65682e301fa4491852224dee49d6d8a0c05?placeholderIfAbsent=true"
              title="Find a Verified Supplier"
              description="Connect with trusted manufacturers with third-party verification for production capabilities, certifications, and quality assurance."
            />
            <ProductCard
              iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/cd9f96297f98051707cf32a7c62f2809697691c1?placeholderIfAbsent=true"
              title="Secure Payment & Order Protection"
              description="Enjoy risk-free transactions with secure payment options, dispute resolution, and full buyer protection."
            />
          </div>
        </div>
      </section>
      <section className="membership-section">
        <div className="container">
          <h2>Grow with World TradeX Membership</h2>
          <p>
            Access exclusive tools, services, and discounts designed to help
            agricultural businesses at every stage, from startups to large-scale
            enterprises.
          </p>
        </div>
      </section>
    </>
  );
};

export default ProductQuality;
