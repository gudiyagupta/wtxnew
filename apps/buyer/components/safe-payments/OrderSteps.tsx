import React from 'react';
import StepIndicator from './ui/StepIndicator';
import { StepContent } from './ui/StepContent';
import './safePayments.css';

export const OrderSteps: React.FC = () => {
  return (
    <section className="order-steps-section">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <h2>How to Order & Pay</h2>
          </div>
        </div>

        <div className="step-indicator-container">
          <StepIndicator number="01" />
          <StepIndicator number="02" />
          <StepIndicator number="03" isLast={true} />
        </div>

        <div className="row mt-4">
          <StepContent
            title="Find a Verified Supplier"
            description="Look for suppliers that offer payment protection."
          />
          <StepContent
            title="Confirm Your Order Details"
            description='Either select "Buy Now" for ready-to-ship items or negotiate custom orders.'
          />
          <StepContent
            title="Choose Your Payment Method"
            description="Pay securely using any of the supported options."
          />
        </div>
      </div>
    </section>
  );
};
