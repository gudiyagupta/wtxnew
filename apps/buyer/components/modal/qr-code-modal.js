'use client';
import CloseIcon from '../../assets/Close.png';
import React, { useMemo, useState } from 'react';
import QrScanner from 'react-qr-scanner';
import {
  CONFIRM_B2B_DELIVERY,
  CONFIRM_DELIVERY,
} from '../../graphql/queries/new-rfq/new-rfq';
import toast from 'react-hot-toast';
import { useLazyQuery } from '@apollo/client';
import styles from './qr.module.css';

const QRCodeModal = (props) => {
  const [scanned, setScanned] = useState(false);
  const {
    setshowNftReceivedCard,
    setFlyDown,
    type,
    displaydata,
    onConfirmSuccess,
  } = props;
  const [confirmDelivery] = useLazyQuery(CONFIRM_DELIVERY);
  const [confirmB2BDelivery] = useLazyQuery(CONFIRM_B2B_DELIVERY);
  const formatDate = (dateString) => {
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
  const callQuery = async (senderId, poId, mainOrderId) => {
    try {
      const { data } =
        type === 'b2b'
          ? await confirmB2BDelivery({
              variables: {
                transxOrderId: poId,
                senderId: senderId,
                ...(mainOrderId && { poId: mainOrderId }),
              },
            })
          : await confirmDelivery({
              variables: {
                poId: mainOrderId,
                senderId: senderId,
                transxOrderId: poId,
              },
            });

      if (data?.confirmDelivery?.success) {
        toast.dismiss(toastId);
        SuccessId = toast.loading('NFT is being transferred...');
        props.onClose();
        setshowNftReceivedCard(true);
        onConfirmSuccess?.();
        setTimeout(() => {
          toast.dismiss(SuccessId);
        }, 1000);
        setFlyDown(true);
        setTimeout(() => {
          setFlyDown(false);
        }, 500);
        setTimeout(() => {
          window.location.reload();
        }, 5000);
      } else {
        toast.error(data?.confirmDelivery?.message);
        props.onClose();
        toast.dismiss(toastId);
        setshowNftReceivedCard(false);
      }
    } catch (err) {
      console.log(err);
      toast.error(err.message);
      // setloading(false);
    }
  };
  let toastId;
  let SuccessId;

  const handleScan = (result) => {
    if (!result || scanned) return;

    // react-qr-scanner returns the decoded string, not an object.
    const qrText =
      typeof result === 'string' ? result : result?.text || result?.data || '';

    if (!qrText) {
      toast.error('Invalid QR code');
      return;
    }

    try {
      const urlObj = new URL(qrText);
      console.log('qrText', qrText);
      console.log('urlObj', urlObj);
      setScanned(true);
      toastId = toast.loading('QR scanning..');
      const params = new URLSearchParams(urlObj.search);
      console.log('params', params);
      const senderId = params.get('senderId');
      const poId = params.get('poId');
      const mainOrderId = params.get('mainOrderId');
      callQuery(senderId, poId, mainOrderId);
    } catch (error) {
      console.log('QR parse error', error);
      toast.error('Could not read QR code');
    }
  };

  const handleError = (err) => {
    console.log('error', err);
    toast.error(err);
    toast.dismiss(toastId);
  };

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="qrPickupModal"
      role="dialog"
      aria-labelledby="qrPickupModalTitle"
      aria-hidden="true"
      onClick={props.onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        role="document"
        onClick={(e) => e.stopPropagation()}
        style={{ width: '410px' }}
      >
        <div className="modal-content" style={{ borderRadius: '10px' }}>
          <div className="d-flex justify-content-end pt-2 pe-2 close_icon">
            <span
              className="cursor-pointer"
              onClick={props.onClose}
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
                    <QrScanner
                      delay={300}
                      constraints={{ video: { facingMode: 'environment' } }}
                      onError={handleError}
                      onScan={handleScan}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </div>

                  {/* Title */}
                  <div className="text-center">
                    <h3 className={styles.qrTitle}> Scan QR from Driver App</h3>
                  </div>

                  {/* Details Section */}
                  <div className={styles.detailsSection}>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        Assigned Driver:
                      </span>
                      <span className={styles.detailValue}>
                        {displaydata?.assignedDriver || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        Connect Number:
                      </span>
                      <span className={styles.detailValue}>
                        {displaydata?.assignedDriverContactNumber || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>Vehicle:</span>
                      <span className={styles.detailValue}>
                        {displaydata?.assignedVehicleNo || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>PO ID:</span>
                      <span className={styles.detailValue}>
                        {displaydata?.id || 'N/A'}
                      </span>
                    </div>
                    {/* {displayDetails.expectedDeliveryDate && ( */}
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        Expected Pickup Date:
                      </span>
                      <span className={styles.detailValue}>
                        {formatDate(displaydata?.pickupDate) || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailRow}>
                      <span className={styles.detailLabel}>
                        Expected Delivery Date:
                      </span>
                      <span className={styles.detailValue}>
                        {formatDate(displaydata?.expectedDeliveryDate) || 'N/A'}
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

export default QRCodeModal;
