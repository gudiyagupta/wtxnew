import React from 'react';
import '../safePayments.css';

interface StepIndicatorProps {
  number: string;
  isLast?: boolean;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  number,
  isLast = false,
}) => {
  return (
    <div className="step-indicator">
      <div className="step-circle">{number}</div>
      {!isLast && <div className="step-line"></div>}
    </div>
  );
};

export default StepIndicator;
