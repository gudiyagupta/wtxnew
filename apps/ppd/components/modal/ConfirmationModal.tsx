'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './ConfirmationModal.module.css';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onDownloadLabel: any;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onDownloadLabel,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !isOpen) return null;

  return createPortal(
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="qrPickupModal"
      role="dialog"
      aria-labelledby="qrPickupModalTitle"
      aria-hidden="true"
      onClick={onClose}
    >
      <div className="modal-dialog modal-dialog-centered" role="document" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content position-relative">
          <button className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>

          <div className="modal-body" style={{ padding: '40px 24px 24px' }}>
            <h2 className={styles.title}>Please Confirm Before Proceeding</h2>
            <p className={styles.message}>
              Make sure you have downloaded the shipping label and securely attached it to your package before continuing.
            </p>
          </div>

          <div className={styles.modalFooter}>
            <button
              className={styles.yesButton}
              onClick={onConfirm}
            >
              Yes, Done
            </button>
            <button
              className={styles.downloadButton}
              onClick={onDownloadLabel}
            >
              Download Label
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmationModal;

