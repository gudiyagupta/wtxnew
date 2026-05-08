'use client';

import React from 'react';
import styles from './ArrangeTransport.module.css';
import FEDEX from "../../assets/third-party/fedex.png"

export interface ShippingService {
  type: string;
  expectedDelivery: string;
  cost: string;
  id?: string;
  serviceType?: string;
  fedexServiceSeparationKey?: string;
}

interface ShippingProviderTableProps {
  providerName: string;
  providerLogo?: string | React.ReactNode | { src: string; [key: string]: any };
  services: ShippingService[];
  onSelect: (provider: string, service: ShippingService) => void;
  onViewRateList?: (provider: string, service: ShippingService) => void;
  selectedServiceId?: string;
  loadingServiceId?: string | null;
}

const ShippingProviderTable: React.FC<ShippingProviderTableProps> = ({
  providerName,
  providerLogo,
  services,
  onSelect,
  onViewRateList,
  selectedServiceId,
  loadingServiceId,
}) => {
  return (
    <div className={styles.providerTableContainer}>
      <div className={styles.providerHeader}>
        {providerLogo && (
          <div className={styles.providerLogo}>
            {typeof providerLogo === 'string' ? (
              <img src={FEDEX.src} alt={providerName} />
            ) : typeof providerLogo === 'object' && 'src' in providerLogo ? (
              <img src={FEDEX.src} alt={providerName} />
            ) : (
              providerLogo
            )}
          </div>
        )}
        <h3 className={styles.providerName}>{providerName}</h3>
      </div>
      <table className={styles.providerTable}>
        <thead>
          <tr>
            <th>Type of Transport</th>
            <th>Expected Delivery</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          {services.map((service, index) => {
            const serviceId = service.id || `${providerName}-${service.type}-${index}`;
            const isSelected = selectedServiceId === serviceId;
            const isLoading = loadingServiceId === serviceId;
            
            return (
              <tr key={serviceId} className={isSelected ? styles.selectedRow : ''}>
                <td className={styles.serviceType}>{service.type}</td>
                <td className={styles.expectedDelivery}>{service.expectedDelivery}</td>
                <td className={styles.costActionsCell}>
                  <div className={styles.costActionsWrapper}>
                    <span className={styles.costValue}>{service.cost}</span>
                    <div className={styles.actionsWrapper}>
                      {/* {onViewRateList && (
                        <a
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            onViewRateList(providerName, service);
                          }}
                          className={styles.viewRateLink}
                        >
                          View Rate List
                        </a>
                      )} */}
                      <button
                        type="button"
                        onClick={() => onSelect(providerName, service)}
                        className={`${styles.selectButton} ${isSelected ? styles.selectButtonActive : ''}`}
                        disabled={isLoading}
                      >
                        {isLoading ? 'Loading...' : 'Select'}
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ShippingProviderTable;

