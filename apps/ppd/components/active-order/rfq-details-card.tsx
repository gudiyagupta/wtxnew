'use client';

import { useState } from 'react';
import moment from 'moment';
import { ChevronUp, ChevronDown } from 'lucide-react';
import styles from './rfq-details-card.module.css';

interface RfqDetailsCardProps {
  rfqDetails?: {
    id?: string;
    createdAt?: string;
    estimateTime?: any;
    expectedDeliveryDate?: string;
    quantity?: number;
    productQuotePrice?: number;
    unit?: string;
    integrityTracker?: boolean;
    address?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country?: string;
    };
    buyerName?: string;
    phoneNumber?: string;
    preferredLocation?: string;
    productName?: string;
    detailRequirements?: string;
    productUnitPrice?: number;
    attachments?: Array<{
      id?: string;
      name?: string;
      type?: string;
      url?: string;
    }>;
  };
}

export default function RfqDetailsCard({ rfqDetails }: RfqDetailsCardProps) {
  const [showMoreDetails, setShowMoreDetails] = useState(false);

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return moment(dateString).format('MM/DD/YYYY, HH:mm');
  };

console.log(rfqDetails);


  return (
    <div className={styles.rfqDetailsSection}>
      
            {/* <div className={styles.profileSection}>
           
              <div className={styles.verifiedBadgeContainer}>
                <div className={styles.verifiedBadge}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={styles.checkmarkIcon}
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  <span className={styles.verifiedText}>Verified Profile</span>
                </div>
              </div>

           
              <div className={styles.profileCard}>
          
                <div className={styles.logoSection}>
                  <div className={styles.logoPlaceholder}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className={styles.flameIcon}
                    >
                      <path
                        d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                        fill="url(#flameGradient)"
                      />
                      <defs>
                        <linearGradient id="flameGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#FF8C00" />
                          <stop offset="100%" stopColor="#FFD700" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>

              
                <div className={styles.companyInfoSection}>
                  <div className={styles.companyHeader}>
                    <h3 className={styles.companyName}>
                      {quoteCardData?.farmName || rfqDetails?.sellerName || rfqData?.sellerName || 'Company Name'}
                    </h3>
                    <div className={styles.ratingStars}>
                      {[...Array(5)].map((_, i) => (
                        <svg
                          key={`star-${i}`}
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="#FFB800"
                          className={styles.starIcon}
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <p className={styles.companyAddress}>
                    {rfqDetails?.pickUpAddress
                      ? [
                          rfqDetails.pickUpAddress.addressLine1,
                          rfqDetails.pickUpAddress.addressLine2,
                          rfqDetails.pickUpAddress.city,
                          rfqDetails.pickUpAddress.state,
                          rfqDetails.pickUpAddress.country,
                          rfqDetails.pickUpAddress.zipCode,
                        ]
                          .filter(Boolean)
                          .join(' ')
                      : quoteCardData?.address || 'Address not available'}
                  </p>
                </div>

               
                <div className={styles.viewProfileButtonSection}>
                  <button
                    className={styles.viewProfileButton}
                    onClick={() => {
                      // Navigate to seller profile page
                      if (rfqDetails?.sellerId) {
                       
                        window.location.href = `/product/${rfqDetails.productId}/${rfqDetails.sellerId}`;
                      
                      }
                    }}
                  >
                    View Profile
                  </button>
                </div>
              </div>
            </div> */}
          
      <div className={styles.rfqDetailsContainer}>
        {/* Left Column - RFQ Details */}
        <div className={styles.rfqDetailsLeft}>
         
          
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>RFQ ID:</span>
            <span className={styles.rfqDetailValue}>{rfqDetails?.id || 'N/A'}</span>
          </div>
          
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>RFQ Raised Date:</span>
            <span className={styles.rfqDetailValue}>
              {formatDate(rfqDetails?.createdAt)}
            </span>
          </div>
          
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>Expected Delivery Date:</span>
            <span className={styles.rfqDetailValue}>
              {formatDate(rfqDetails?.estimateTime)}
            </span>
          </div>
          
        

          {/* Show More Button - Initially visible */}
          {/* <button
            className={styles.showMoreButton}
            onClick={() => setShowMoreDetails(!showMoreDetails)}
          >
            {showMoreDetails ? (
              <>
                <span>See less</span>
                <ChevronUp size={16} />
              </>
            ) : (
              <>
                <span>See More</span>
                <ChevronDown size={16} />
              </>
            )}
          </button> */}
        </div>

        {/* Right Column - Delivery Address */}
        <div className={styles.rfqDetailsRight}>
        <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>Qty for quote:</span>
            <span className={styles.rfqDetailValue}>
              {rfqDetails?.quantity || 0} {rfqDetails?.unit || ''}
            </span>
          </div>
          
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>Integrity Tracker Required:</span>
            <span className={styles.rfqDetailValue}>
              {rfqDetails?.integrityTracker ? 'Yes' : 'No'}
            </span>
          </div>
          
          <div className={styles.rfqDetailRow}>
            <span className={styles.rfqDetailLabel}>Expected Price ($):</span>
            <span className={styles.rfqDetailValue}>
              {rfqDetails?.productQuotePrice }
            </span>
          </div>
          
        
          
          
        </div>
      </div>

      {/* Expanded Details (Show More) */}
      {/* {showMoreDetails && (
        <div className={styles.expandedDetails}>
      
          {rfqDetails?.preferredLocation && (
            <div className={styles.preferredLocationSection}>
              <h3 className={styles.sectionTitle}>Preferred Vendor Location</h3>
              <p className={styles.preferredLocationText}>{rfqDetails.preferredLocation}</p>
            </div>
          )}

        
          {rfqDetails?.detailRequirements && (
            <div className={styles.procurementSection}>
              <h3 className={styles.sectionTitle}>
                {rfqDetails?.productName || 'Product Procurement'}
              </h3>
              <p className={styles.procurementDescription}>
                {rfqDetails.detailRequirements}
              </p>
            </div>
          )}

     
          {rfqDetails?.attachments && rfqDetails.attachments.length > 0 && (
            <div className={styles.attachmentsSection}>
              <h3 className={styles.sectionTitle}>Attached Documents</h3>
              <div className={styles.attachmentsList}>
                {rfqDetails.attachments.map((attachment, index) => {
                  const fileExtension = attachment.url?.split('.').pop()?.toLowerCase() || '';
                  const fileName = attachment.name || attachment.url || '';
                  const lowerFileName = fileName.toLowerCase();
                  
                  // Determine file type
                  const isPDF = fileExtension === 'pdf' || attachment.type === 'pdf' || lowerFileName.endsWith('.pdf');
                  const isWord = fileExtension === 'doc' || fileExtension === 'docx' || 
                                attachment.type === 'word' || attachment.type === 'doc' || attachment.type === 'docx' ||
                                lowerFileName.endsWith('.doc') || lowerFileName.endsWith('.docx');
                  const isImage = attachment.type === 'image' || ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExtension);
                  
                  // Get attachment icon class and letter
                  let iconClass = styles.attachmentIconDefault;
                  let iconLetter = '?';
                  
                  if (isPDF) {
                    iconClass = styles.attachmentIconPdf;
                    iconLetter = 'A';
                  } else if (isWord) {
                    iconClass = styles.attachmentIconWord;
                    iconLetter = 'W';
                  } else if (isImage) {
                    iconClass = styles.attachmentIconImage;
                    iconLetter = 'I';
                  }
                  
                  return (
                    <a
                      key={attachment.id || index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.attachmentLink}
                    >
                      <div className={iconClass}>
                        <span className={styles.attachmentIconLetter}>{iconLetter}</span>
                      </div>
                      <span className={styles.attachmentName}>{attachment.name || `Document ${index + 1}`}</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )} */}
    </div>
  );
}

