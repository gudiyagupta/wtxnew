import React from 'react';
import { HelpCard } from './ui/HelpCard';
import './safePayments.css';

export const HelpSection: React.FC = () => {
  return (
    <section className="help-section">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <h2 className="text-white">Need Help?</h2>
          </div>
        </div>

        <div className="help-cards-container">
          <HelpCard
            iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/66ba6ae1e30065a1c64f8b12ae5466fdf9dde1ca?placeholderIfAbsent=true"
            title="Terms & Conditions"
            linkText="Read More"
          />
          <HelpCard
            iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/54a4789e9204e619d6530916d47954bc868fc683?placeholderIfAbsent=true"
            title="Customer Service"
            linkText="Get Assistance"
          />
          <HelpCard
            iconSrc="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/a7d8632cb2ad1b57fcd84d0ae338076f38060b50?placeholderIfAbsent=true"
            title="Video tutorials"
            linkText="Learn How to Order"
          />
        </div>

        <div className="row mt-4">
          <div className="col-12">
            <p>
              Your safety is our priority. Shop with confidence and grow your
              agricultural business effortlessly!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
