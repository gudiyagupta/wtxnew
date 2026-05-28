'use client';

import React from 'react';
import styles from './address-card.module.css';

export interface AddressCardProps {
  address: {
    id?: string;
    companyName?: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    contactName?: string;
    phone?: string;
    email?: string;
  };
  isSelected: boolean;
  isLinkedToProduct?: boolean;
  onSelect: () => void;
}

export const AddressCard: React.FC<AddressCardProps> = ({
  address,
  isSelected,
  isLinkedToProduct = false,
  onSelect,
}) => {
  const line1 = [address.addressLine1, address.addressLine2]
    .filter(Boolean)
    .join(', ');

  const line2 = [
    address.city,
    address.state,
    address.country,
    address.zipCode ? `- ${address.zipCode}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const contactInfo = [address.contactName, address.phone, address.email]
    .filter(Boolean)
    .join(', ');

  return (
    <div className={styles.addressCard} onClick={onSelect}>
      <div className={styles.addressContent}>
        {address.companyName && (
          <div className={styles.companyName}>{address.companyName}</div>
        )}
        {line1 && <div className={styles.addressLine}>{line1}</div>}
        {line2 && <div className={styles.addressLine}>{line2}</div>}
        {contactInfo && (
          <div className={styles.contactInfo}>{contactInfo}</div>
        )}
      </div>
      <div className={styles.rightSection}>
        {isLinkedToProduct && isSelected && (
          <div className={styles.linkedLabel}>Linked to this Product</div>
        )}
        <div className={styles.radioContainer}>
          <input
            type="radio"
            checked={isSelected}
            onChange={onSelect}
            className={styles.radioButton}
          />
        </div>
      </div>
    </div>
  );
};

