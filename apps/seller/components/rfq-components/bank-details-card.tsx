'use client';

import React from 'react';
import { useQuery } from '@apollo/client';
import { Building2 } from 'lucide-react';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import styles from './new-rfq.module.css';

interface BankDetailsCardProps {
  country?: string;
  className?: string;
}

export default function BankDetailsCard({
  country,
  className = '',
}: BankDetailsCardProps) {
  // API: Get Bank Details
  const { loading: bankDetailsLoading, data: bankDetailsData } = useQuery(
    GET_ADMIN_BANK_DETAIL,
    {
      variables: {
        country: country || null,
      },
    }
  );

  const adminBankDetails = bankDetailsData?.adminBankDetails?.bankList?.[0];

  if (bankDetailsLoading) {
    return (
      <div className={`${styles.bankDetailsCard} ${className}`}>
        <div style={{ padding: '20px', textAlign: 'center' }}>
          Loading bank details...
        </div>
      </div>
    );
  }

  if (!adminBankDetails) {
    return null;
  }

  const bankDetails = {
    accountNumber: adminBankDetails.accountNumber,
    accountHolderName: adminBankDetails.accountHolderName || adminBankDetails.accountName,
    bankName: adminBankDetails.bankName,
    ifscCode: adminBankDetails.ifscCode,
    accountType: adminBankDetails.accountType,
    routingNumber: adminBankDetails.routingNumber,
    swiftCode: adminBankDetails.swiftCode,
    ibanNumber: adminBankDetails.ibanNumber,
  };

  return (
    <div className={`${styles.bankDetailsCard} ${className}`}>
      <div className={styles.bankDetailsCardHeader}>
        <Building2 size={20} className={styles.bankDetailsCardIcon} />
        <h3 className={styles.bankDetailsCardTitle}>Bank Details</h3>
      </div>
      <div className={styles.bankDetailsCardContent}>
        {bankDetails.accountNumber && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>Account Number:</span>
            <span className={styles.bankValue}>{bankDetails.accountNumber}</span>
          </div>
        )}
        {bankDetails.accountHolderName && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>Account Holder Name:</span>
            <span className={styles.bankValue}>{bankDetails.accountHolderName}</span>
          </div>
        )}
        {bankDetails.bankName && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>Bank Name:</span>
            <span className={styles.bankValue}>{bankDetails.bankName}</span>
          </div>
        )}
        {bankDetails.ifscCode && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>IFSC Code:</span>
            <span className={styles.bankValue}>{bankDetails.ifscCode}</span>
          </div>
        )}
        {bankDetails.accountType && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>Account Type:</span>
            <span className={styles.bankValue}>{bankDetails.accountType}</span>
          </div>
        )}
        {bankDetails.routingNumber && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>Routing Number:</span>
            <span className={styles.bankValue}>{bankDetails.routingNumber}</span>
          </div>
        )}
        {bankDetails.swiftCode && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>SWIFT Code:</span>
            <span className={styles.bankValue}>{bankDetails.swiftCode}</span>
          </div>
        )}
        {bankDetails.ibanNumber && (
          <div className={styles.bankDetailItem}>
            <span className={styles.bankLabel}>IBAN Number:</span>
            <span className={styles.bankValue}>{bankDetails.ibanNumber}</span>
          </div>
        )}
      </div>
    </div>
  );
}

