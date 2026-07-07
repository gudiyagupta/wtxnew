'use client';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { NO_IMAGE_AVAILABLE_ICON } from '../../assets';
import styles from './SellerProfileSection.module.css';
import maskGroupIcon from 'libs/shared/ui/src/assets/Mask group.svg';
import starIcon from 'libs/shared/ui/src/assets/Star 28.svg';

interface SellerProfileSectionProps {
  sellerData: {
    fullName?: string;
    image?: string;
    step1Data?: {
      addresses?: Array<{
        city?: string;
        provinceState?: string;
        state?: string;
        country?: string;
      }>;
      country?: string;
      provinceState?: string;
      city?: string;
    };
    address?: {
      city?: string;
      state?: string;
      country?: string;
    };
    generatedFromPPD?: boolean;
    kyc?: {
      status?: string;
    };
    onboardedStatus?: boolean;
    verificationStatus?:string;
  } | null;
  rating?: number;
  isLoading?: boolean;
}

export default function SellerProfileSection({
  sellerData,
  rating,
  isLoading = false,
}: SellerProfileSectionProps) {
  const [imageError, setImageError] = useState(false);
  
  const hasProfileImage = useMemo(() => {
    return sellerData?.image && !imageError;
  }, [sellerData?.image, imageError]);

  const profileImage = useMemo(() => {
    if (hasProfileImage && sellerData?.image) {
      return sellerData.image;
    }
    return NO_IMAGE_AVAILABLE_ICON?.src || '/default-avatar.png';
  }, [hasProfileImage, sellerData?.image]);

  const sellerName = useMemo(() => {
    return sellerData?.fullName || 'Seller Name';
  }, [sellerData?.fullName]);

  const location = useMemo(() => {
    const addressFromArray = sellerData?.step1Data?.addresses?.[0];
    const addressFromObject = sellerData?.address;
    const step1Data = sellerData?.step1Data;
    
    // Try to get values from different possible locations
    const city = addressFromArray?.city || 
                 addressFromObject?.city || 
                 step1Data?.city || 
                 '';
    
    // const state = addressFromArray?.provinceState || 
    //               addressFromArray?.state || 
    //               addressFromObject?.state || 
    //               step1Data?.provinceState || 
    //               '';
    
    const country = addressFromArray?.country || 
                   addressFromObject?.country || 
                   step1Data?.country || 
                   '';
    
    const parts = [city , country].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Location not set';
  }, [sellerData]);

  const isPPD = sellerData?.generatedFromPPD === true;
  const displayRating = rating?.toFixed(1) || 'N/A';
  const isVerified = sellerData?.verificationStatus === 'APPROVED';

  const handleImageError = () => {
    setImageError(true);
  };

  if (isLoading) {
    return (
      <div className={styles.profileSection}>
        <div className={styles.profileSkeleton}>
          <div className={styles.avatarSkeleton}></div>
          <div className={styles.infoSkeleton}>
            <div className={styles.nameSkeleton}></div>
            <div className={styles.locationSkeleton}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.profileSection}>
      <div className={styles.profileContent}>
        <div className={styles.avatarSection}>
          <div className={styles.avatarWrapper}>
            <div className={styles.avatarBackground}>
              <img
                src={profileImage}
                alt={sellerName}
                width={60}
                height={60}
                className={styles.avatar}
                onError={handleImageError}
              />
            </div>
          </div>
          <div className={styles.sellerLabel}>
            <p>Seller</p>
          </div>
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{sellerName}</span>
          </div>
          <div className={styles.location}>{location}</div>
        </div>
        <div className={styles.rightBadges}>
          {isVerified && (
            <span className={styles.verifiedBadge}>
              <Image src={maskGroupIcon} alt="Verified" width={16} height={16} />
            </span>
          )}
          {rating && rating > 0 && (
            <div className={styles.ratingBadge}>
              <span className={styles.ratingValue}>{displayRating}</span>
              <span className={styles.starIcon}>
                <Image src={starIcon} alt="Star" width={8} height={7} />
              </span>
            </div>
          )}
        </div>
      </div>
      {isPPD && (
        <div className={styles.ppdTag}>
          <span>PPD</span>
        </div>
      )}
    </div>
  );
}

