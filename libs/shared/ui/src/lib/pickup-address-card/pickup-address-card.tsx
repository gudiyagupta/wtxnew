'use client';

import React from 'react';
import { ContentCard } from '../content-card';
import { AddressCard } from '../address-card';
import styles from './pickup-address-card.module.css';

export interface Address {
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
}

export interface PickupAddressCardProps {
  addresses: Address[];
  selectedAddressId?: string;
  onAddressSelect: (address: Address) => void;
  onAddNewAddress?: () => void;
  showAddAddressForm?: boolean;
  addAddressFormContent?: React.ReactNode;
  className?: string;
}

export const PickupAddressCard: React.FC<PickupAddressCardProps> = ({
  addresses,
  selectedAddressId,
  onAddressSelect,
  onAddNewAddress,
  showAddAddressForm = false,
  addAddressFormContent,
  className = '',
}) => {
  // Sort addresses: default addresses first
  const sortedAddresses = [...addresses].sort((a, b) => {
    const aIsDefault = a.isDefault || a.id?.startsWith('default-');
    const bIsDefault = b.isDefault || b.id?.startsWith('default-');
    if (aIsDefault && !bIsDefault) return -1;
    if (!aIsDefault && bIsDefault) return 1;
    return 0;
  });
  return (
    <ContentCard title="Select your Pickup address" className={className}>
      {/* Address Cards List */}
      {sortedAddresses.length > 0 && (
        <div className={sortedAddresses.length >= 3 ? styles.addressListScroll : styles.addressList}>

          {sortedAddresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              isSelected={selectedAddressId === address.id}
              isLinkedToProduct={address.id?.startsWith('default-')}
              onSelect={() => onAddressSelect(address)}
            />
          ))}
        </div>
      )}

      {/* Add New Address Form */}
      {showAddAddressForm && addAddressFormContent ? (
        <div style={{ marginBottom: '20px' }}>{addAddressFormContent}</div>
      ) : onAddNewAddress ? (
        <button
          type="button"
          className="btn"
          style={{
            backgroundColor: 'transparent',
            color: '#0088FF',
            fontWeight: 400,
            cursor: 'pointer',
            display: 'flex',
            border: 'none',
            padding: '0px',
            alignItems: 'center',
            gap: '4px',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '16px',
            transition: 'all 0.2s ease',
          }}
          onClick={onAddNewAddress}
        >
          <span style={{ fontSize: '16px', lineHeight: '1' }}>+</span>
          Add New Address
        </button>
      ) : null}
    </ContentCard>
  );
};
