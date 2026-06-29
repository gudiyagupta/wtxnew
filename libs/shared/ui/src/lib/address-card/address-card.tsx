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
    addressLableName?: string;
    phoneNumber?: string;
    isDefault?: boolean;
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

  const contactLine = [address.contactName, address.phone || address.phoneNumber]
    .filter(Boolean)
    .join(' | ');

  return (
    <div className={styles.addressCard} onClick={onSelect}>
      <div className={styles.addressContent}>
        {(address.addressLableName || address.companyName) && (
          <div className={styles.companyName}>{address.addressLableName || address.companyName}</div>
        )}
        {line1 && <div className={styles.addressLine}>{line1}</div>}
        {line2 && <div className={styles.addressLine}>{line2}</div>}
        {contactLine && (
          <div className={styles.contactInfo}>{contactLine}</div>
        )}
        {address.email && (
          <div className={styles.contactInfo}>{address.email}</div>
        )}
      </div>
      <div className={styles.rightSection}>
        {address.isDefault && (
          <span style={{
            display: 'inline-block',
            padding: '2px 8px',
            fontSize: '11px',
            fontWeight: 600,
            borderRadius: '12px',
            background: '#e0f2fe',
            color: '#0369a1',
            border: '1px solid #bae6fd',
            lineHeight: '1.6',
            whiteSpace: 'nowrap',
            marginBottom: '4px',
          }}>
            Default Address
          </span>
        )}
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
