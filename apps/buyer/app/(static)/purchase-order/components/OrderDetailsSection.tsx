'use client';

import styles from '../page.module.css';

export type POType = 'GOX' | 'Seller' | 'PPD';

interface OrderDetailsSectionProps {
  poType: POType;
  orderData: {
    // Common fields
    poId?: string;
    pickupDate?: string;
    deliveryDate?: string;
    productQuality?: string;
    noOfItems?: number;
    
    // For Seller/PPD PO
    hsCode?: string;
    category?: string;
    subCategory?: string;
    productName?: string; // For Seller PO
    serviceName?: string; // For PPD PO
    qtyForQuote?: string;
    integrityTrackerRequired?: string;
    sellerContact?: {
      name: string;
      phone: string;
      email: string;
    };
    
    // For GOX PO
    goq?: {
      name: string;
      address: string;
      phone: string;
      containerLevy: string;
    };
    pickup?: {
      address: string;
      city: string;
      contact: string;
      phone: string;
    };
    delivery?: {
      address: string;
      city: string;
      contact: string;
      phone: string;
    };
  };
}

export default function OrderDetailsSection({ poType, orderData }: OrderDetailsSectionProps) {
  return (
    <div>
      {poType === 'GOX' ? (
        <>
            {/* GoX Section */}
            {orderData.goq && (
              <div className={`${styles.sectionBlock} mt-4 pt-3`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>GoX</h6>
                <div className={styles.infoContent}>
                  <div className={styles.infoLine}>{orderData.goq.name}</div>
                  {orderData.goq.address && (
                    <div className={styles.infoLine}>{orderData.goq.address}</div>
                  )}
                  {orderData.goq.phone && (
                    <div className={styles.infoLine}>{orderData.goq.phone}</div>
                  )}
                  {orderData.goq.containerLevy && (
                    <div className={styles.infoLine}>{orderData.goq.containerLevy}</div>
                  )}
                </div>
              </div>
            )}
            
            {/* Pickup Section */}
            {orderData.pickup && (
              <div className={`${styles.sectionBlock} mt-4 pt-3`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>Pickup</h6>
                <div className={styles.infoContent}>
                  <div className={styles.infoLine}>{orderData.pickup.address}</div>
                  <div className={styles.infoLine}>{orderData.pickup.city}</div>
                  <div className={styles.infoLine}>{orderData.pickup.contact} {orderData.pickup.phone}</div>
                </div>
              </div>
            )}
            
            {/* Delivery Section */}
            {orderData.delivery && (
              <div className={`${styles.sectionBlock} mt-4 pt-3`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>Delivery</h6>
                <div className={styles.infoContent}>
                  <div className={styles.infoLine}>{orderData.delivery.address}</div>
                  <div className={styles.infoLine}>{orderData.delivery.city}</div>
                  <div className={styles.infoLine}>{orderData.delivery.contact} {orderData.delivery.phone}</div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className={styles.orderDetailsContent}>
            {orderData.hsCode && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>HS Code:</span>
                <span className={styles.detailValue}>{orderData.hsCode}</span>
              </div>
            )}
            {orderData.category && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Category:</span>
                <span className={styles.detailValue}>{orderData.category}</span>
              </div>
            )}
            {orderData.subCategory && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Sub-Category:</span>
                <span className={styles.detailValue}>{orderData.subCategory}</span>
              </div>
            )}
            {poType === 'Seller' && orderData.productName && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Product Name:</span>
                <span className={`${styles.detailValue} fw-bold`}>{orderData.productName}</span>
              </div>
            )}
            {poType === 'PPD' && orderData.serviceName && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Service Name:</span>
                <span className={`${styles.detailValue} fw-bold`}>{orderData.serviceName}</span>
              </div>
            )}
            {orderData.qtyForQuote && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Qty for Quote:</span>
                <span className={styles.detailValue}>{orderData.qtyForQuote}</span>
              </div>
            )}
            {orderData.integrityTrackerRequired && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Integrity Tracker Required?:</span>
                <span className={styles.detailValue}>{orderData.integrityTrackerRequired}</span>
              </div>
            )}
            
            {orderData.sellerContact && (
              <div className={`${styles.sectionBlock} mt-4 pt-3 border-top`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionSubTitle}`}>Seller Contact Person</h6>
                <div className={styles.contactInfo}>
                  <div className={styles.contactItem}>
                    <span className={styles.contactLabel}>Name:</span>
                    <span className={styles.contactValue}>{orderData.sellerContact.name}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span className={styles.contactLabel}>Phone Number:</span>
                    <span className={styles.contactValue}>{orderData.sellerContact.phone}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span className={styles.contactLabel}>Email Address:</span>
                    <span className={styles.contactValue}>{orderData.sellerContact.email}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

