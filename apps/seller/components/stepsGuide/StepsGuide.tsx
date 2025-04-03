import React from 'react';
import './stepsGuide.css';

interface StepItem {
  title: string;
}

interface StepsGuideProps {
  steps: StepItem[];
}

export const StepsGuide: React.FC<StepsGuideProps> = ({ steps }) => {
  return (
    <div className="steps-guide container">
      <div className="row justify-content-center mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-center align-items-center">
            {steps.map((_, index) => (
              <React.Fragment key={index}>
                <div className="step-indicator">
                  <div className="step-number">
                    {String(index + 1).padStart(2, '0')}
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className="step-connector"></div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div className="row justify-content-center">
        {steps.map((step, index) => (
          <div key={index} className="col-md-4 mb-4">
            <div className="step-title">{step.title}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
