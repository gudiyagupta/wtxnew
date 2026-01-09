'use client';

import React from 'react';
import { ContentCard } from '@wtx/shared/ui';
// @ts-ignore - Asset import
import { verifiedProfileIcon } from '../../../../libs/shared/ui/src/assets';
import { formattedAddress } from 'apps/buyer/utils/functions';
import styles from './AdditionalNotesBySeller.module.css';

export interface SellerInfo {
  image?: string;
  businessName?: string;
  rating?: number;
  address?: any;
  verified?: boolean;
}

export interface AdditionalNotesBySellerProps {
  notes?: string;
  description?: string;
  seller?: SellerInfo;
  onViewProfile?: () => void;
  className?: string;
}

export const AdditionalNotesBySeller: React.FC<AdditionalNotesBySellerProps> = ({
  notes,
  description,
  seller,
  onViewProfile,
  className,
}) => {
  const notesText = notes || description || 'No additional notes provided by the seller.';

  return (
    <div className={className}>
      <ContentCard title="Additional Notes by Seller">
        <div className={styles.additionalNotesContent}>
          <p className={styles.notesText}>{notesText}</p>
          {seller?.verified && (
            <div className={styles.verifiedBadge}>
              <img 
                src={typeof verifiedProfileIcon === 'string' ? verifiedProfileIcon : verifiedProfileIcon.src} 
                alt="Verified Profile" 
                className={styles.verifiedBadgeImage}
              />
            </div>
          )}
          {seller && (
            <div className={styles.sellerInfoSection}>
              <div className={styles.sellerInfo}>
                <div className={styles.sellerAvatar}>
                  {seller.image ? (
                    <img 
                      src={seller.image} 
                      alt="Seller" 
                      className={styles.avatarImage}
                    />
                  ) : (
                    <div className={styles.avatarFallback}>
                      {(seller.businessName || 'S').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className={styles.sellerDetails}>
                  <div className={styles.sellerNameRow}>
                    <h6 className={styles.sellerName}>
                      {seller.businessName || 'Seller Company'}
                    </h6>
                    {seller.rating && seller.rating > 0 && (
                      <div className={styles.sellerRating}>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <span
                            key={idx}
                            className={`${styles.star} ${
                              idx < Math.round(seller.rating!) ? styles.starFilled : ''
                            }`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {seller.address && (
                    <p className={styles.sellerAddress}>
                      {formattedAddress(seller.address)}
                    </p>
                  )}
                </div>
                <button 
                  className={styles.viewProfileButton}
                  onClick={onViewProfile}
                >
                  View Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </ContentCard>
    </div>
  );
};

