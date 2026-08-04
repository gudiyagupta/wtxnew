'use client';

import React from 'react';
import clsx from 'clsx';
import { profileStyles } from '@wtx/shared/ui';
import { VerificationStatus, WtxVerificationData, FarmApplicationData } from './types';
import styles from './ApplicationStatusView.module.css';
import { FaCheck } from 'react-icons/fa6';
import { FaCloudUploadAlt } from 'react-icons/fa';

// Rounded tile holding either a filled green tick (uploaded) or a muted cloud
// upload glyph (still missing).
const DocumentStatusIcon: React.FC<{ uploaded: boolean }> = ({ uploaded }) => (
  <div
    className={clsx(
      styles.documentIcon,
      uploaded ? styles.documentIconUploaded : styles.documentIconMissing
    )}
  >
    {uploaded ? <FaCheck /> : <FaCloudUploadAlt />}
  </div>
);

interface ApplicationStatusViewProps {
  verification: WtxVerificationData;
  farmLocation?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  } | null;
  verificationStatus: VerificationStatus;
}

export const ApplicationStatusView: React.FC<ApplicationStatusViewProps> = ({
  verification,
  farmLocation,
  verificationStatus,
}) => {
  const formatAddress = (location: ApplicationStatusViewProps['farmLocation']): string => {
    if (!location) return 'Address not available';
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

  const hasDocument = (document: any): boolean => {
    if (!document) return false;
    if (Array.isArray(document)) return document.length > 0;
    return Boolean(document);
  };

  const getDocumentCount = (documents: any[] | null | undefined): number => {
    if (!documents || !Array.isArray(documents)) return 0;
    return documents.length;
  };

  const formatDate = (dateValue?: string | number | null): string => {
    if (dateValue === null || dateValue === undefined || dateValue === '') {
      return 'N/A';
    }
    // The API returns epoch milliseconds as a string (e.g. "1785348735972"),
    // which Date cannot parse until it is converted to a number.
    const raw = typeof dateValue === 'string' ? dateValue.trim() : dateValue;
    const date =
      typeof raw === 'number' || /^\d+$/.test(raw)
        ? new Date(Number(raw))
        : new Date(raw);

    if (Number.isNaN(date.getTime())) return 'N/A';

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Labels and badge colours mirror the farm card on the profile page so the
  // status reads the same on both screens.
  const getStatusConfig = (): { label: string; badgeClass: string } => {
    switch (verificationStatus) {
      case VerificationStatus.PENDING:
        return { label: 'Pending', badgeClass: profileStyles.badgePending };
      case VerificationStatus.APPROVED:
        return { label: 'Approved', badgeClass: profileStyles.badgeVerified };
      case VerificationStatus.REJECTED:
        return { label: 'Rejected', badgeClass: profileStyles.badgeAlert };
      case VerificationStatus.REVOKED:
        return { label: 'Revoked', badgeClass: profileStyles.badgeAlert };
      case VerificationStatus.EXPIRED:
        return { label: 'Expired', badgeClass: profileStyles.badgeAlert };
      default:
        return { label: 'Not Applied', badgeClass: profileStyles.badgeAlert };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div className={styles.container}>
      {/* Farm Information Card */}
      <div className={styles.farmInfoCard}>
        <h2 className={styles.farmName}>{verification.farmName}</h2>
        <p className={styles.farmAddress}>{formatAddress(farmLocation)}</p>

        <div className={styles.statusGrid}>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Application Status:</span>
            <span className={styles.statusBadgeWrapper}>
              <span
                className={clsx(profileStyles.statusBadge, statusConfig.badgeClass)}
              >
                {statusConfig.label}
              </span>
            </span>
          </div>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Submitted On:</span>
            <span className={styles.statusValue}>
              {formatDate(verification.createdAt)}
            </span>
          </div>
          <div className={styles.statusItem}>
            <span className={styles.statusLabel}>Estimated Review:</span>
            <span className={styles.statusValue}>3-5 business days</span>
          </div>
        </div>
      </div>

      {/* Application Progress */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Application Progress</h3>
        <div className={styles.progressSteps}>
          <div className={styles.progressStep}>
            <div className={clsx(styles.stepIcon, styles.stepIconCompleted)}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M16.667 5L7.5 14.167 3.333 10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className={styles.stepContent}>
              <div className={styles.stepTitle}>Application Submitted</div>
              <div className={styles.stepDescription}>
                {formatDate(verification.createdAt)}
              </div>
            </div>
          </div>

          <div className={styles.progressStep}>
            <div className={clsx(styles.stepIcon, styles.stepIconActive)}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M10 6V10M10 14H10.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div className={styles.stepContent}>
              <div className={styles.stepTitle}>Under Review</div>
              <div className={styles.stepDescription}>
                WTX admin team is reviewing your application
              </div>
            </div>
          </div>

          <div className={styles.progressStep}>
            <div className={clsx(styles.stepIcon, styles.stepIconPending)}>
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <div className={styles.stepContent}>
              <div className={styles.stepTitle}>Decision Pending</div>
              <div className={styles.stepDescription}>
                You will receive notification once reviewed
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Submitted Documents */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Submitted Documents</h3>
        <div className={styles.documentsList}>
          {/* Ownership/Control Proof */}
          <div className={styles.documentItem}>
            <div className={styles.documentInfo}>
              <div className={styles.documentTitle}>Ownership/Control Proof</div>
              <div className={styles.documentDescription}>
                {hasDocument(verification.farmApplicationData?.ownerShipProof)
                  ? 'Land deed and ownership certificate'
                  : 'Not uploaded'}
              </div>
            </div>
            <DocumentStatusIcon
              uploaded={hasDocument(verification.farmApplicationData?.ownerShipProof)}
            />
          </div>

          {/* Compliance Certificates */}
          <div className={styles.documentItem}>
            <div className={styles.documentInfo}>
              <div className={styles.documentTitle}>Compliance Certificates</div>
              <div className={styles.documentDescription}>
                {hasDocument(verification.farmApplicationData?.complianceCertificate)
                  ? `${getDocumentCount(verification.farmApplicationData?.complianceCertificate)} certification document(s)`
                  : 'Not uploaded'}
              </div>
            </div>
            <DocumentStatusIcon
              uploaded={hasDocument(
                verification.farmApplicationData?.complianceCertificate
              )}
            />
          </div>

          {/* Farm Photos */}
          <div className={styles.documentItem}>
            <div className={styles.documentInfo}>
              <div className={styles.documentTitle}>Farm Photos</div>
              <div className={styles.documentDescription}>
                {hasDocument(verification.farmApplicationData?.otherDocuments)
                  ? `${getDocumentCount(verification.farmApplicationData?.otherDocuments)} photos of farm facilities and crops`
                  : '0 photos of farm facilities and crops'}
              </div>
            </div>
            <DocumentStatusIcon
              uploaded={hasDocument(verification.farmApplicationData?.otherDocuments)}
            />
          </div>

          {/* Farm Video */}
          <div className={styles.documentItem}>
            <div className={styles.documentInfo}>
              <div className={styles.documentTitle}>Farm Video (Optional)</div>
              <div className={styles.documentDescription}>
                {hasDocument(verification.farmApplicationData?.farmVideo)
                  ? 'Farm tour video'
                  : 'Not uploaded'}
              </div>
            </div>
            <DocumentStatusIcon
              uploaded={hasDocument(verification.farmApplicationData?.farmVideo)}
            />
          </div>
        </div>
      </div>

      {/* What Happens Next? */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>What Happens Next?</h3>
        <ol className={styles.nextStepsList}>
          <li>
            Our verification team will review all submitted documents and photos
          </li>
          <li>
            If needed, we may request additional documentation or clarification
          </li>
          <li>
            You will receive an email notification with the final decision
          </li>
          <li>
            If approved, your WTX Approved Farm badge will be activated immediately
          </li>
        </ol>
      </div>

      {/* Need to make changes? */}
      <div className={styles.infoBox}>
        <div className={styles.infoIcon}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="2" />
            <path
              d="M10 6V10M10 14H10.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className={styles.infoContent}>
          <p>
            If you need to update your application or add additional documents, please
            contact our support team. Note that making changes may restart the review
            process.
          </p>
        </div>
      </div>
    </div>
  );
};

