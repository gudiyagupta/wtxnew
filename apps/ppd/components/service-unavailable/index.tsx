'use client';

import React from 'react';
import { ServiceUnavailable } from './ServiceUnavailable';

/**
 * PPD - Service Unavailable Page
 * Uses the shared ServiceUnavailable component with PPD-specific configuration
 */
type PpdServiceUnavailablePageProps = {
  showButton?: boolean;
  buttonText?: string;
  buttonHref?: string;
};

export const PpdServiceUnavailablePage: React.FC<PpdServiceUnavailablePageProps> = ({
  showButton,
  buttonText,
  buttonHref,
}) => {
  return (
    <ServiceUnavailable
      title="Service Unavailable"
      message="The service you are looking for is currently unavailable or has been disabled by the provider."
      showButton={showButton}
      buttonText={buttonText}
      buttonHref={buttonHref}
    />
  );
};

export default PpdServiceUnavailablePage;
