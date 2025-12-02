'use client';

import { Star, Check } from 'lucide-react';
import styles from '../page.module.css';

interface ProductDetailsSectionProps {
  productData: {
    name: string;
    image: string;
    rating: number;
    isVerified?: boolean;
    sellerName: string;
    sellerAddress: string;
    hsCode: string;
    category: string;
    subCategory: string;
    productName: string;
    qtyForQuote: string;
    integrityTrackerRequired: string;
    sellerContact: {
      name: string;
      phone: string;
      email: string;
    };
  };
  paymentData: {
    status: string;
    paidOn: string;
    itemSubtotal: number;
    platformFee: number;
    tracker: number | null;
    subtotal: number;
    total: number;
    currency: string;
    paymentMethod: string;
  };
}

export default function ProductDetailsSection({ productData, paymentData }: ProductDetailsSectionProps) {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} size={16} fill="#fbbf24" color="#fbbf24" />);
    }
    if (hasHalfStar) {
      stars.push(<Star key="half" size={16} fill="#fbbf24" color="#fbbf24" />);
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Star key={`empty-${i}`} size={16} color="#d1d5db" />);
    }

    return stars;
  };

  return (
    <div className={styles.productPaymentCard}>
      <div className={styles.productPaymentCardBody}>
        {/* Single Row: Verified Badge + Product Image + Name/Rating + Vendor Info + Post Review Button */}
        <div className={styles.productHeaderRow}>
          {/* Verified Badge */}
          {/* {productData.isVerified && (
            <div className={styles.verifiedBadge}>
              <Check size={14} />
              <span>Verified Profile</span>
            </div>
          )} */}
          
          {/* Product Image */}
          <div className={styles.productImageWrapper}>
            <img
              src={productData.image || 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=80&h=80&fit=crop'}
              alt={productData.name}
              className={styles.productImage}
            />
          </div>
          
          {/* Product Name and Rating */}
          <div className={styles.productNameRating}>
            <h5 className={styles.productName}>{productData.name}</h5>
            <div className={styles.productRating}>
              <span className={styles.ratingValue}>{productData.rating}★</span>
              <div className={styles.ratingStars}>
                {renderStars(productData.rating)}
              </div>
            </div>
          </div>
          
          {/* Vendor Information */}
          <div className={styles.vendorInfo}>
            <div className={styles.vendorName}>{productData.sellerName}</div>
            <div className={styles.vendorAddress}>{productData.sellerAddress}</div>
          </div>
          
          {/* Post Review Button */}
          <div className={styles.postReviewButtonWrapper}>
            <button className={styles.postReviewButton}>Post Review</button>
          </div>
        </div>

        {/* Main Content: Product Details (Left) + Payment Card (Right) */}
        <div className={styles.productPaymentRow}>
          {/* Left Column - Product Details */}
          <div className={styles.productColumn}>

            {/* Product Specifications */}
            <div className={styles.productSpecs}>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>HS Code:</span>
                <span className={styles.specValue}>{productData.hsCode}</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Category:</span>
                <span className={styles.specValue}>{productData.category}</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Sub-Category:</span>
                <span className={styles.specValue}>{productData.subCategory}</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Product Name:</span>
                <span className={`${styles.specValue} ${styles.productNameBold}`}>{productData.productName}</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Qty for Quote:</span>
                <span className={styles.specValue}>{productData.qtyForQuote}</span>
              </div>
              <div className={styles.specItem}>
                <span className={styles.specLabel}>Integrity Tracker required?:</span>
                <span className={styles.specValue}>{productData.integrityTrackerRequired}</span>
              </div>
            </div>

            {/* Seller Contact Information */}
            <div className={styles.sellerContact}>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>Seller Contact person:</span>
                <span className={styles.contactValue}>{productData.sellerContact.name}</span>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>Phone number:</span>
                <span className={styles.contactValue}>{productData.sellerContact.phone}</span>
              </div>
              <div className={styles.contactItem}>
                <span className={styles.contactLabel}>Email Address:</span>
                <span className={styles.contactValue}>{productData.sellerContact.email}</span>
              </div>
            </div>
          </div>

          {/* Right Column - Payment Information */}
          <div className={styles.paymentColumn}>
            <div className={styles.paymentSection}>
              <h5 className={styles.paymentHeading}>Payment status</h5>
              <div className={styles.paymentStatusContent}>
                <div className={styles.paymentStatusText}>{paymentData.status}</div>
                <div className={styles.paymentMethodText}>{paymentData.paymentMethod}</div>
                <div className={styles.paymentDateText}>Paid on {paymentData.paidOn}</div>
              </div>

              <div className={styles.paymentSummaryDivider}>
                <h5 className={styles.paymentHeading}>Payment Summery</h5>
                <div className={styles.paymentSummaryList}>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Item subtotal:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.itemSubtotal.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Platform Fee:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.platformFee.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Tracker:</span>
                    <span className={styles.paymentSummaryAmount}>---</span>
                  </div>
                  <div className={`${styles.paymentSummaryItem} ${styles.paymentSummarySubtotal}`}>
                    <span className={styles.paymentSummaryLabel}>SubTotal:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.subtotal.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryTotal}>
                    <span className={styles.paymentSummaryTotalLabel}>Total:</span>
                    <span className={styles.paymentSummaryTotalAmount}>{paymentData.currency} {paymentData.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

