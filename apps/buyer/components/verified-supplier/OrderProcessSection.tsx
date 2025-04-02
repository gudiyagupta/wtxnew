import React from 'react';
import ProcessStep from './ui/ProcessStep';
import './verifiedSupplier.css';

const OrderProcessSection: React.FC = () => {
  return (
    <section className="process-section">
      <div className="process-container">
        <div className="process-content">
          <h2>
            Simplify Your Agricultural Orders from Search to Delivery – All in
            One Place
          </h2>
          <img
            src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/ce6a86c108c5e2a4a8eae289af464a194bf90289?placeholderIfAbsent=true"
            alt="Divider"
            className="divider"
          />
          <ProcessStep
            className="step-1"
            title="Find the Perfect Match"
            description="Easily search for agricultural products that meet your needs."
          />
          <ProcessStep
            className="step-2"
            title="Choose the Right Supplier"
            description="Identify reliable suppliers with verified credentials and quality assurance."
          />
          <ProcessStep
            className="step-3"
            title="Pay Securely"
            description="Make safe and hassle-free payments with trusted transaction options."
          />
          <ProcessStep
            className="step-4"
            title="Transparent Fulfillment"
            description="Get your orders delivered with real-time tracking and complete visibility."
          />
          <ProcessStep
            className="step-5"
            title="Effortless Management"
            description="Manage all your agricultural orders, payments, and logistics in one seamless platform."
          />
        </div>
        <img
          src="https://cdn.builder.io/api/v1/image/assets/d46e4fd8dd794490be3f09a0e5fce590/0b8a4322429a146cbdd8801da6ea4acfb834b6ce?placeholderIfAbsent=true"
          alt="Agricultural order process"
          className="process-image"
        />
      </div>
    </section>
  );
};

export default OrderProcessSection;
