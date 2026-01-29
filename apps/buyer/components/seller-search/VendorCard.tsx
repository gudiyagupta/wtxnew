'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SellerProductCard } from './SellerProductCard';
import { VendorActionButtons } from './VendorActionButtons';
import { CustomerReviewsModal } from './CustomerReviewsModal';
import NO_IMAGE from '../../../../libs/shared/ui/src/assets/noimage.jpg';
import { WTX_LOGO_2 } from '../../assets';
import styles from './VendorCard.module.css';

export interface Product {
  id: string;
  image: string;
  title: string;
  category: string;
  currentPrice: string;
  originalPrice?: string;
  minOrder: string;
  rating?: number;
  productCategoryName?: string;
  productSubCategoryName?: string;
}

export interface Vendor {
  id: string;
  name: string;
  rating: number;
  reviewCount: number;
  address: string;
  icon?: string;
  brandText?: string; // e.g., "NIMORIO"
  logoImage?: string; // Seller logo image URL
  products: Product[];
  featuredImage?: string;
  sellerImages?: string[]; // Seller images array
  isStoreFrontEnabled?: boolean;
  storefrontUrl?: string;
}

interface VendorCardProps {
  vendor: Vendor;
  onPostRequirement?: (vendorId: string) => void;
  onChatNow?: (vendorId: string) => void;
  onViewStorefront?: (vendorId: string) => void;
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  onPostRequirement,
  onChatNow,
  onViewStorefront,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  
  // Collect seller images: from sellerImages array, or fallback to WTX_LOGO
  const sellerImagesArray = vendor.sellerImages && vendor.sellerImages.length > 0
    ? vendor.sellerImages
    : [typeof WTX_LOGO_2 === 'string' ? WTX_LOGO_2 : WTX_LOGO_2.src];
  
  const featuredImages = sellerImagesArray.filter((img, index, self) => self.indexOf(img) === index); // Remove duplicates

  const handlePreviousImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev === 0 ? featuredImages.length - 1 : prev - 1
    );
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev === featuredImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className={styles.vendorCard}>
      {/* Vendor Header */}
      <div className={styles.vendorHeader}>
        <div className={styles.vendorInfo}>
          <div
            className={styles.vendorLogo}
            onClick={() => onViewStorefront?.(vendor.id)}
            style={{ cursor: onViewStorefront ? 'pointer' : 'default' }}
          >
            <img
              src={vendor.logoImage || (typeof WTX_LOGO_2 === 'string' ? WTX_LOGO_2 : WTX_LOGO_2.src)}
              alt={vendor.name}
              className={styles.logoImage}
              onError={(e) => {
                (e.target as HTMLImageElement).src = typeof WTX_LOGO_2 === 'string' ? WTX_LOGO_2 : WTX_LOGO_2.src;
              }}
            />
          </div>
          <div className={styles.vendorDetails}>
            <div className={styles.nameRatingRow}>
              <h3 className={styles.vendorName}>{vendor.name}</h3>
              <span className={styles.starIcon}>★</span>
              <span className={styles.rating}>
                {vendor.rating.toFixed(1)}/5
              </span>
              <span
                className={styles.reviewCount}
                onClick={() => setIsReviewsModalOpen(true)}
              >
                ({vendor.reviewCount} reviews)
              </span>
            </div>
            <p className={styles.address}>{vendor.address}</p>
          </div>
        </div>
        <div className={styles.vendorActions}>
          <VendorActionButtons
            onPostRequirement={() => onPostRequirement?.(vendor.id)}
            onChatNow={() => onChatNow?.(vendor.id)}
            onViewStorefront={() => onViewStorefront?.(vendor.id)}
            sellerId={vendor.id}
            sellerName={vendor.name}
            sellerImage={vendor.logoImage}
            isStoreFrontEnabled={vendor.isStoreFrontEnabled}
            storefrontUrl={vendor.storefrontUrl}
          />
        </div>
      </div>

      {/* Products Grid and Featured Image */}
      <div className={styles.productsSection}>
        <div className={styles.productsGrid}>
          {vendor.products.slice(0, 4).map((product) => (
            <SellerProductCard
              key={product.id}
              {...product}
              onClick={() => window.location.href = `/product/${product.id}`}
            />
          ))}
        </div>
        {featuredImages.length > 0 && (
          <div className={styles.featuredImageContainer}>
            <img
              src={featuredImages[currentImageIndex]}
              alt="Featured product"
              className={styles.featuredImage}
              onError={(e) => {
                (e.target as HTMLImageElement).src = typeof WTX_LOGO_2 === 'string' ? WTX_LOGO_2 : WTX_LOGO_2.src;
              }}
            />
            {featuredImages.length > 0 && (
              <>
                {featuredImages.length > 1 ? (
                  <>
                    <button
                      className={styles.imageNavBtn}
                      style={{ left: '12px' }}
                      onClick={handlePreviousImage}
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      className={styles.imageNavBtn}
                      style={{ right: '12px' }}
                      onClick={handleNextImage}
                      aria-label="Next image"
                    >
                      <ChevronRight size={18} />
                    </button>
                    {/* <div className={styles.imageCounter}>
                      {currentImageIndex + 1} / {featuredImages.length}
                    </div> */}
                  </>
                ) : (
                  <>
                    <button
                      className={styles.imageNavBtn}
                      style={{ left: '12px', opacity: 0.5, cursor: 'not-allowed' }}
                      disabled
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      className={styles.imageNavBtn}
                      style={{ right: '12px', opacity: 0.5, cursor: 'not-allowed' }}
                      disabled
                      aria-label="Next image"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Customer Reviews Modal */}
      <CustomerReviewsModal
        isOpen={isReviewsModalOpen}
        onClose={() => setIsReviewsModalOpen(false)}
        vendorName={vendor.name}
        overallRating={vendor.rating}
        totalReviews={vendor.reviewCount}
        sellerId={vendor.id}
      />
    </div>
  );
};

