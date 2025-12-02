import clsx from 'clsx';
import { useState } from 'react';
import type { ReactNode } from 'react';
import parse from 'html-react-parser';

import styles from './SummaryInfoCard.module.css';
import { getFileType } from 'apps/seller/utils/functions';
import AttachmentViewer from '../message/attachment-viewer';

import article from '../../assets/article.png';
import galleryBlack from '../../assets/galleryBlack.png';
import pdfPic from '../../assets/picture_as_pdf.png';

interface SummaryMetric {
  label: ReactNode;
  value: ReactNode;
}

interface HeaderMeta {
  label: ReactNode;
  value: ReactNode;
}

interface AttachmentItem {
  id?: string;
  url: string;
  type?: string;
  name?: string;
}

interface SummaryInfoCardProps {
  avatarUrl?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  rating?: number;
  ratingLabel?: ReactNode;
  rightMeta?: HeaderMeta[];
  metrics?: SummaryMetric[];
  metricColumns?: SummaryMetric[][];
  className?: string;
  address?: string;
  onViewProfile?: () => void;
  showSeeMore?: boolean;
  onSeeMore?: () => void;
  preferredVendorLocation?: string;
  requirementTitle?: string;
  requirementDetails?: string;
  attachments?: AttachmentItem[];
}

const STAR_COUNT = 5;

const SummaryInfoCard = ({
  avatarUrl,
  title,
  subtitle,
  rating,
  ratingLabel,
  rightMeta,
  metrics,
  metricColumns,
  className,
  address,
  onViewProfile,
  showSeeMore = false,
  onSeeMore,
  preferredVendorLocation,
  requirementTitle,
  requirementDetails,
  attachments = [],
}: SummaryInfoCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const roundedRating =
    typeof rating === 'number' && !Number.isNaN(rating)
      ? Math.max(0, Math.min(rating, STAR_COUNT))
      : undefined;

  const handleSeeMoreClick = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    onSeeMore?.();
  };

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
    setViewerOpen(true);
  };

  const getFileIcon = (item: AttachmentItem) => {
    const fileType = getFileType(item?.url);
    
    if (fileType === 'pdf') {
      return pdfPic.src;
    } else if (fileType === 'doc' || item?.type === 'article') {
      return article.src;
    } else {
      return galleryBlack.src;
    }
  };

  const isImageAttachment = (item: AttachmentItem) => {
    return item?.type === 'image' || getFileType(item?.url) === 'image';
  };

  return (
    <div className={clsx(styles.card, className)}>
      {/* Top Section - Buyer Company Details */}
      <div className={styles.header}>
        <div className={styles.identity}>
          <div className={styles.avatarWrapper}>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="buyer avatar"
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatarFallback}>
                {String(title).charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className={styles.identityCopy}>
            <div className={styles.titleRow}>
              <p className={styles.title}>{title}</p>
              {typeof roundedRating === 'number' && (
                <div className={styles.starRow} aria-label="buyer rating">
                  {Array.from({ length: STAR_COUNT }).map((_, idx) => (
                    <span
                      key={idx}
                      className={clsx(
                        styles.star,
                        idx + 1 <= Math.round(roundedRating) && styles.starFull
                      )}
                    >
                      ★
                    </span>
                  ))}
                </div>
              )}
            </div>
            {address && <p className={styles.address}>{address}</p>}
          </div>
        </div>
        {onViewProfile && (
          <button className={styles.viewProfileButton} onClick={onViewProfile}>
            View Profile
          </button>
        )}
      </div>

      {/* Bottom Section - RFQ Details */}
      <div className={styles.rfqDetailsSection}>
        <div className={styles.rfqDetailsGrid}>
          {/* First Column - Labels and Values combined (like third column) */}
          <div className={styles.rfqColumn}>
            {(metricColumns?.[0] || (metrics ? [metrics[0], metrics[1], metrics[2]] : [])).map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric?.label}</span>
                <span className={styles.rfqValue}>{metric?.value ?? 'N/A'}</span>
              </div>
            ))}
          </div>

          {/* Second Column - Labels and Values */}
          <div className={styles.rfqColumn}>
            {(metricColumns?.[1] || (metrics ? metrics.slice(3) : [])).map((metric, idx) => (
              <div key={idx} className={styles.rfqDetailRow}>
                <span className={styles.rfqLabel}>{metric?.label}</span>
                <span className={styles.rfqValue}>{metric?.value ?? 'N/A'}</span>
              </div>
            ))}
          </div>
        </div>

        {showSeeMore && (
          <button className={styles.seeMoreButton} onClick={handleSeeMoreClick}>
            {isExpanded ? 'See less' : 'See More'}
            <i 
              className="bi bi-chevron-down" 
              style={{
                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
              }}
            ></i>
          </button>
        )}
      </div>

      {/* Expandable Details Section */}
      {isExpanded && (
        <div className={styles.expandedSection}>
          {/* Preferred Vendor Location */}
          {preferredVendorLocation && (
            <div className={styles.expandedSectionItem}>
              <h6 className={styles.expandedSectionTitle}>Preferred Vendor Location</h6>
              <p className={styles.expandedSectionContent}>{preferredVendorLocation}</p>
            </div>
          )}

          {/* Requirement Details */}
          {requirementDetails ? (
            <div className={styles.expandedSectionItem}>
              <h6 className={styles.expandedSectionTitle}>Requirement Details</h6>
              {requirementTitle && (
                <h6 className={styles.requirementSubtitle}>{requirementTitle}</h6>
              )}
              <div className={styles.requirementContent}>
                {parse(requirementDetails)}
              </div>
              
              {/* Attachments */}
              {attachments && attachments.length > 0 && (
                <div className={styles.attachmentsSection}>
                  {attachments.map((item, index) => (
                    <button
                      key={index}
                      type="button"
                      className={styles.attachmentButton}
                      onClick={() => handleThumbnailClick(index)}
                    >
                      {isImageAttachment(item) ? (
                        <img
                          src={item.url}
                          alt={item?.name || 'attachment'}
                          className={styles.attachmentButtonIcon}
                        />
                      ) : (
                        <img
                          src={getFileIcon(item)}
                          alt={item?.name || 'attachment'}
                          className={styles.attachmentButtonIcon}
                        />
                      )}
                      <span className={styles.attachmentButtonText}>
                        {item?.name || 'Attachment'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.expandedSectionItem}>
              <p className={styles.expandedSectionContent} style={{ fontStyle: 'italic', color: '#9ca3af' }}>
                No additional details available
              </p>
            </div>
          )}
        </div>
      )}

      {/* Attachment Viewer */}
      {attachments && attachments.length > 0 && (
        <AttachmentViewer
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          attachments={attachments.map((item) => ({
            ...(item.id && { id: item.id }),
            url: item.url,
            type: item.type || 'image',
            name: item.name,
          }))}
          initialIndex={selectedIndex}
        />
      )}
    </div>
  );
};

export default SummaryInfoCard;

