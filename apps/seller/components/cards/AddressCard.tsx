import React from 'react';
import styles from './AddressCard.module.css';

interface AddressCardProps {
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

const AddressCard: React.FC<AddressCardProps> = ({
  address,
  isSelected,
  isLinkedToProduct = false,
  onSelect,
}) => {
  const fullAddress = [
    address.addressLine1,
    address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.zipCode,
  ]
    .filter(Boolean)
    .join(', ');

  const contactInfo = [
    address.contactName,
    address.phone,
    address.email,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className={`${styles.addressCard} ${
        isSelected ? styles.selected : ''
      }`}
      onClick={onSelect}
    >
      <div className={styles.addressContent}>
        {address.companyName && (
          <div className={styles.companyName}>{address.companyName}</div>
        )}
        <div className={styles.address}>{fullAddress}</div>
        {contactInfo && (
          <div className={styles.contactInfo}>{contactInfo}</div>
        )}
        {isLinkedToProduct && isSelected && (
          <div className={styles.linkedLabel}>Linked to this Product</div>
        )}
      </div>
      <div className={styles.radioContainer}>
        <input
          type="radio"
          checked={isSelected}
          onChange={onSelect}
          className={styles.radioButton}
        />
      </div>
    </div>
  );
};

export default AddressCard;

