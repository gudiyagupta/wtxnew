'use client';

import React from 'react';
import styles from './ArrangeTransport.module.css';

export interface ShippingService {
  type: string;
  expectedDelivery: string;
  cost: string;
  id?: string;
}

interface ShippingProviderTableProps {
  providerName: string;
  providerLogo?: string | React.ReactNode | { src: string; [key: string]: any };
  services: ShippingService[];
  onSelect: (provider: string, service: ShippingService) => void;
  onViewRateList?: (provider: string, service: ShippingService) => void;
  selectedServiceId?: string;
}

const ShippingProviderTable: React.FC<ShippingProviderTableProps> = ({
  providerName,
  providerLogo,
  services,
  onSelect,
  onViewRateList,
  selectedServiceId,
}) => {
  return (
    <div className={styles.providerTableContainer}>
      <div className={styles.providerHeader}>
        {providerLogo && (
          <div className={styles.providerLogo}>
            {typeof providerLogo === 'string' ? (
              <img src={providerLogo} alt={providerName} />
            ) : typeof providerLogo === 'object' && 'src' in providerLogo ? (
              <img src={providerLogo.src} alt={providerName} />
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
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {services.map((service, index) => {
            const serviceId = service.id || `${providerName}-${service.type}-${index}`;
            const isSelected = selectedServiceId === serviceId;
            
            return (
              <tr key={serviceId} className={isSelected ? styles.selectedRow : ''}>
                <td className={styles.serviceType}>{service.type}</td>
                <td className={styles.expectedDelivery}>{service.expectedDelivery}</td>
                <td className={styles.cost}>{service.cost}</td>
                <td className={styles.actionsCell}>
                  <div className={styles.actionsWrapper}>
                    {onViewRateList && (
                      <button
                        type="button"
                        onClick={() => onViewRateList(providerName, service)}
                        className={styles.viewRateButton}
                      >
                        View Rate List
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onSelect(providerName, service)}
                      className={`${styles.selectButton} ${isSelected ? styles.selectButtonActive : ''}`}
                    >
                      Select
                    </button>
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

