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
    images?: Array<{
      url?: string;
      type?: string;
    }>;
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
  rating = 4.7,
  isLoading = false,
}: SellerProfileSectionProps) {
  const [imageError, setImageError] = useState(false);
  
  const profileImageUrl = useMemo(() => {
    if (sellerData?.images && sellerData.images.length > 0) {
      const profileImage = sellerData.images.find(img => img.type === 'profile');
      return profileImage?.url || sellerData.images[0]?.url;
    }
    return null;
  }, [sellerData?.images]);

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

  const displayRating = rating?.toFixed(1) || '4.7';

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
            <span className={styles.verifiedBadge}>
              <Image src={maskGroupIcon} alt="Verified" width={16} height={16} />
            </span>
          </div>
          <div className={styles.location}>{location}</div>
        </div>
        <div className={styles.ratingBadge}>
          <span className={styles.ratingValue}>{displayRating}</span>
          <span className={styles.starIcon}>
            <Image src={starIcon} alt="Star" width={8} height={7} />
          </span>
        </div>
      </div>
    </div>
  );
}

