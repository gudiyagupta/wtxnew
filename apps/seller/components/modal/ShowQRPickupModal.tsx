'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import QRCode from 'react-qr-code';
import styles from './ShowQRPickupModal.module.css';

export interface PickupDetails {
  assignedDriver?: string;
  connectNumber?: string;
  vehicle?: string;
  poId?: string;
  expectedPickupDate?: string;
  expectedDeliveryDate?: string;
  qrCodeValue?: string;
}

interface ShowQRPickupModalProps {
  isOpen: boolean;
  onClose: () => void;
  details?: PickupDetails;
}

const ShowQRPickupModal: React.FC<ShowQRPickupModalProps> = ({
  isOpen,
  onClose,
  details,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isOpen) return null;

  // Default mock data
  const defaultDetails: PickupDetails = {
    assignedDriver: 'Maclain',
    connectNumber: '+01 39283 89323',
    vehicle: 'Transport Truck IL 318T92',
    poId: 'POI4783924',
    expectedPickupDate: '2025-01-25',
    expectedDeliveryDate: '2025-01-27',
    qrCodeValue: 'https://example.com/pickup/POI4783924',
  };

  const displayDetails = details || defaultDetails;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return createPortal(
    <div
      className={styles.modalOverlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className={styles.closeButton} onClick={onClose}>
          <X size={20} />
        </button>

        {/* QR Code Section */}
        <div className={styles.qrSection}>
          <div className={styles.qrCodeWrapper}>
            <QRCode
              value={displayDetails.qrCodeValue || ''}
              size={200}
              style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
            />
          </div>
          <h3 className={styles.qrTitle}>Show QR for pickup</h3>
        </div>

        {/* Details Section */}
        <div className={styles.detailsSection}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Assigned Drive:</span>
            <span className={styles.detailValue}>
              {displayDetails.assignedDriver || 'N/A'}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Connect Number:</span>
            <span className={styles.detailValue}>
              {displayDetails.connectNumber || 'N/A'}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Vehicle:</span>
            <span className={styles.detailValue}>
              {displayDetails.vehicle || 'N/A'}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>PO ID:</span>
            <span className={styles.detailValue}>
              {displayDetails.poId || 'N/A'}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Expected Pickup Date:</span>
            <span className={styles.detailValue}>
              {formatDate(displayDetails.expectedPickupDate)}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Expected Delivery Date:</span>
            <span className={styles.detailValue}>
              {formatDate(displayDetails.expectedDeliveryDate)}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ShowQRPickupModal;

