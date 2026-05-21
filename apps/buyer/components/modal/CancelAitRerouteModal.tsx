'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertTriangle } from 'lucide-react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { CANCEL_AIT_PURCHASE_REQUEST } from 'apps/buyer/graphql/mutation/secondary-market';
import styles from './CancelAitRerouteModal.module.css';

interface CancelAitRerouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  listingId: string;
  productName?: string | null;
  onSuccess?: () => void;
}

const CancelAitRerouteModal: React.FC<CancelAitRerouteModalProps> = ({
  isOpen,
  onClose,
  listingId,
  productName,
  onSuccess,
}) => {
  const [mounted, setMounted] = useState(false);
  const [reason, setReason] = useState('');

  const [cancelRequest, { loading }] = useMutation(CANCEL_AIT_PURCHASE_REQUEST);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setReason('');
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    const toastId = toast.loading('Cancelling reroute request...');

    try {
      const { data } = await cancelRequest({
        variables: {
          input: {
            listingId,
            reason: reason.trim() || null,
          },
        },
      });

      if (data?.cancelAitPurchaseRequest?.success) {
        toast.success(data.cancelAitPurchaseRequest.message || 'Reroute request cancelled successfully', { id: toastId });
        onSuccess?.();
        onClose();
      } else {
        toast.error(data?.cancelAitPurchaseRequest?.message || 'Failed to cancel reroute request', { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred', { id: toastId });
    }
  };

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className={styles.modalOverlay}
      onClick={onClose}
    >
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
      >
        <button className={styles.closeButton} onClick={onClose}>
          <X size={20} />
        </button>

        <div className={styles.modalBody}>
          <div className={styles.iconWrapper}>
            <AlertTriangle size={32} className={styles.warningIcon} />
          </div>

          <h2 className={styles.title}>Decline Reroute Request</h2>

          {productName && (
            <p className={styles.productName}>{productName}</p>
          )}

          <p className={styles.message}>
            Are you sure you want to decline this reroute request? Your intent fee will be refunded.
          </p>

          <div className={styles.inputWrapper}>
            <label className={styles.inputLabel} htmlFor="cancel-reason">
              Reason (Optional)
            </label>
            <textarea
              id="cancel-reason"
              className={styles.textarea}
              placeholder="Enter your reason for declining..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.confirmButton}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CancelAitRerouteModal;
