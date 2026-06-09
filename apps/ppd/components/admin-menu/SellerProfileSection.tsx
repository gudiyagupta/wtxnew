'use client';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { FALLBACK_PROFILE_ICON } from '../../assets';
import styles from './SellerProfileSection.module.css';
import maskGroupIcon from 'libs/shared/ui/src/assets/Mask group.svg';
import starIcon from 'libs/shared/ui/src/assets/Star 28.svg';

interface SellerProfileSectionProps {
  sellerData: {
    fullName?: string;
    image?: any
    onboardedStatus?: boolean;
    kyc?: { status?: string } | null;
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
  
  const profileImageUrl = useMemo(() => {
    if (sellerData?.image) {
      return sellerData.image 
    }
    return null;
  }, [sellerData?.image]);

  const hasProfileImage = useMemo(() => {
    return profileImageUrl && !imageError;
  }, [profileImageUrl, imageError]);

  const profileImage = useMemo(() => {
    if (hasProfileImage && profileImageUrl) {
      return profileImageUrl;
    }
    return FALLBACK_PROFILE_ICON || '/default-avatar.png';
  }, [hasProfileImage, profileImageUrl]);

  const sellerName = useMemo(() => {
    return sellerData?.fullName || 'PPD Name';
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
    
    const country = addressFromArray?.country || 
                   addressFromObject?.country || 
                   step1Data?.country || 
                   '';
    
    const parts = [city, country].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'Location not set';
  }, [sellerData]);

  const isVerified =
    sellerData?.onboardedStatus === true &&
    sellerData?.kyc?.status === 'verification.accepted';

  const normalizedRating =
    typeof rating === 'number' ? rating : rating != null ? Number(rating) : null;
  const hasValidRating =
    typeof normalizedRating === 'number' && Number.isFinite(normalizedRating);
  const displayRating =
    hasValidRating && normalizedRating > 0 ? normalizedRating.toFixed(1) : null;
  const shouldShowRating = hasValidRating && normalizedRating > 0;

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
            <p>PPD</p>
          </div>
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.nameRow}>
            <span className={styles.name}>{sellerName}</span>
            {isVerified && (
              <span className={styles.verifiedBadge}>
                <Image src={maskGroupIcon} alt="Verified" width={16} height={16} />
              </span>
            )}
          </div>
          <div className={styles.location}>{location}</div>
        </div>
        {shouldShowRating && displayRating && (
          <div className={styles.ratingBadge}>
            <span className={styles.ratingValue}>{displayRating}</span>
            <span className={styles.starIcon}>
              <Image src={starIcon} alt="Star" width={8} height={7} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

