import React from 'react';
import '../verifiedSupplier.css';

interface ProcessStepProps {
  title: string;
  description: string;
  className?: string;
}

const ProcessStep: React.FC<ProcessStepProps> = ({
  title,
  description,
  className = '',
}) => {
  return (
    <div className={`process-step ${className}`}>
      <h3 className='m-0'>{title}</h3>
      <p className='m-0'>{description}</p>
    </div>
  );
};

export default ProcessStep;
