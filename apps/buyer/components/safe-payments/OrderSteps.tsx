import React from 'react';
import StepIndicator from './ui/StepIndicator';
import { StepContent } from './ui/StepContent';
import './safePayments.css';

interface OrderStepsProps {
  title: string;
  steps: {
    number: string;
    title: string;
    description: string;
  }[];
}

export const OrderSteps: React.FC<OrderStepsProps> = ({ title, steps }) => {
  return (
    <section className="order-steps-section">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <h2>{title}</h2>
          </div>
        </div>

        <div className="step-indicator-container">
          {steps.map((step, index) => (
            <StepIndicator
              key={index}
              number={step.number}
              isLast={index === steps.length - 1}
            />
          ))}
        </div>

        <div className="row mt-4">
          {steps.map((step, index) => (
            <StepContent
              key={index}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
