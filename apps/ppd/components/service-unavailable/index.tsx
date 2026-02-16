'use client';

import React from 'react';
import { ServiceUnavailable } from './ServiceUnavailable';

/**
 * PPD - Service Unavailable Page
 * Uses the shared ServiceUnavailable component with PPD-specific configuration
 */
export const PpdServiceUnavailablePage: React.FC = () => {
  return (
    <ServiceUnavailable
      title="Service Unavailable"
      description="The service you are looking for is currently unavailable or has been disabled by the provider."
      showSupport={true}
      primaryButtonText="Back to Dashboard"
      primaryButtonHref="/app/dashboard"
      secondaryButtonText="Contact Support"
      secondaryButtonHref="/app/help"
    />
  );
};

export default PpdServiceUnavailablePage;
