'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import styles from './ShowQRPickupModal.module.css';

export interface PickupDetails {
  assignedDriver?: string;
  connectNumber?: string;
  vehicle?: string;
  poId?: string;
  expectedPickupDate?: string;
  expectedDeliveryDate?: string;
  generateData?: {
    id?: string;
    senderId?: string;
  };
}

interface ShowQRPickupModalProps {
  isOpen: boolean;
  onClose: () => void;
  details?: PickupDetails;
  transxDetail?: any;
}

const ShowQRPickupModal: React.FC<ShowQRPickupModalProps> = ({
  isOpen,
  onClose,
  details,
  transxDetail,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  console.log(transxDetail, 'transxDetail');
  if (!mounted || !isOpen) return null;

  // Default mock data
  const defaultDetails: PickupDetails = {
    assignedDriver: 'Maclain',
    connectNumber: '+01 39283 89323',
    vehicle: 'Transport Truck IL 318T92',
    poId: 'POI4783924',
    expectedPickupDate: '2025-01-25',
    expectedDeliveryDate: '2025-01-27',
    generateData: {
      id: 'POI4783924',
      senderId: 'sender123',
    },
  };

  const displayDetails = details || defaultDetails;

  // Generate QR code URL following ViewQRModal pattern
  const baseURL = process.env.NEXT_PUBLIC_QR_BASE_URL || 'https://www.npmjs.com/package/chart.js?activeTab=readme';
  const qrCodeURL = displayDetails.generateData?.id && displayDetails.generateData?.senderId
    ? `${baseURL}&senderId=${displayDetails.generateData.senderId}&poId=${displayDetails.generateData.id}`
    : displayDetails.poId
    ? `${baseURL}&poId=${displayDetails.poId}`
    : '';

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

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="qrPickupModal"
      role="dialog"
      aria-labelledby="qrPickupModalTitle"
      aria-hidden="true"
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" role="document" onClick={(e) => e.stopPropagation()} style={{width: '410px'}}>
        <div className="modal-content" style={{borderRadius: '10px'}}>
          <div className="d-flex justify-content-end pt-2 pe-2 close_icon">
            <span
              className="cursor-pointer"
              onClick={onClose}
              style={{ fontSize: '24px', color: '#667085', padding: '4px 8px' }}
            >
              ×
            </span>
          </div>
          <div className="modal-body">
            <div className="col-lg-3 col-md-4 col-12 mb-lg-0 w-100">
              <div className="container">
                <div className="row">
                  {/* QR Code Section */}
                  <div className="d-flex justify-content-center mb-3">
                    <QRCode value={qrCodeURL} />
                  </div>
                  
                  {/* Title */}
                  <div className="text-center">
                    <h3 className={styles.qrTitle}>Show QR for pickup</h3>
                  </div>

                  {/* Details Section */}
                  <div className={styles.detailsSection}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Assigned Driver:</span>
                      <span className={styles.detailValue}>
                        {transxDetail?.assignedDriver || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Connect Number:</span>
                      <span className={styles.detailValue}>
                        {transxDetail?.assignedDriverContactNumber || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Vehicle:</span>
                      <span className={styles.detailValue}>
                        {transxDetail?.assignedVehicleNo || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>PO ID:</span>
                      <span className={styles.detailValue}>
                        {transxDetail?.id || 'N/A'}
                      </span>
                    </div>
                    {/* {displayDetails.expectedDeliveryDate && ( */}
                    <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>Expected Pickup Date:</span>
                        <span className={styles.detailValue}>
                          {formatDate(transxDetail?.pickupDate) || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailRow}>
                        <span className={styles.detailLabel}>Expected Delivery Date:</span>
                        <span className={styles.detailValue}>
                          {formatDate(transxDetail?.expectedDeliveryDate) || 'N/A'}
                        </span>
                      </div>
                    {/* )} */}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowQRPickupModal;

