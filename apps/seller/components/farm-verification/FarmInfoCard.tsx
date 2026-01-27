'use client';

import React from 'react';
import Image from 'next/image';
// import { VERIFIED_FARM_BADGE } from '../../../assets';
import { FarmInfo, VerificationStatus } from './types';
import styles from './FarmInfoCard.module.css';
import { VERIFIED_FARM_BADGE } from 'apps/seller/assets';

interface FarmInfoCardProps {
  farm: FarmInfo;
  verificationStatus: VerificationStatus;
  isRenewal: boolean;
}

export const FarmInfoCard: React.FC<FarmInfoCardProps> = ({
  farm,
  verificationStatus,
  isRenewal,
}) => {
  const formatAddress = (location: FarmInfo['location']): string => {
    const parts = [
      location?.addressLine1,
      location?.addressLine2,
      location?.city,
      location?.state,
      location?.country,
      location?.zipCode,
    ].filter(Boolean);

    return parts.join(', ') || 'Address not available';
  };

  const getStatusLabel = (): string => {
    if (isRenewal && verificationStatus === VerificationStatus.APPROVED) {
      return 'Approved';
    }
    return 'Not Applied';
  };

  const getExpiryText = (): string => {
    if (isRenewal && farm.verificationExpiryDate) {
      return '12 months from approval';
    }
    return '12 months from approval';
  };

  return (
    <div className={styles.farmInfoCard}>
      <div className={styles.farmHeader}>
        <h3 className={styles.farmName}>{farm.farmName}</h3>
        {verificationStatus === VerificationStatus.APPROVED && (
          <div className={styles.badgeContainer}>
            <Image
              src={VERIFIED_FARM_BADGE}
              alt="Verified Farm Badge"
              width={100}
              height={25}
              className={styles.badge}
            />
            <span className={styles.verifiedLabel}>Verified Farm</span>
          </div>
        )}
      </div>

      <div className={styles.farmDetails}>
        <p className={styles.address}>{formatAddress(farm.location)}</p>

        <div className={styles.statusRow}>
          <span className={styles.statusLabel}>Current Status:</span>
          <span className={styles.statusValue}>{getStatusLabel()}</span>
        </div>

        <div className={styles.statusRow}>
          <span className={styles.statusLabel}>New Expiry:</span>
          <span className={styles.statusValue}>{getExpiryText()}</span>
        </div>
      </div>
    </div>
  );
};

