'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import styles from './PackageSelectionModal.module.css';

interface PackageItem {
  packageName: string;
  transxId?: string;
}

interface PackageSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: PackageItem[];
  onSelect: (packageName: string) => void;
}

const PackageSelectionModal: React.FC<PackageSelectionModalProps> = ({
  isOpen,
  onClose,
  packages,
  onSelect,
}) => {
  const [mounted, setMounted] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && packages.length > 0) {
      setSelectedPackage(packages[0].packageName);
    }
  }, [isOpen, packages]);

  if (!mounted || !isOpen) return null;

  const handleConfirm = () => {
    if (selectedPackage) {
      onSelect(selectedPackage);
      onClose();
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
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Select Package</h3>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className={styles.modalBody}>
          {packages.length === 0 ? (
            <div className={styles.emptyState}>No packages available</div>
          ) : (
            <div className={styles.packageList}>
              {packages.map((pkg, index) => (
                <label key={index} className={styles.packageOption}>
                  <input
                    type="radio"
                    name="package"
                    value={pkg.packageName}
                    checked={selectedPackage === pkg.packageName}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                    className={styles.radioInput}
                  />
                  <span className={styles.packageName}>{pkg.packageName}</span>
                  {pkg.transxId && (
                    <span className={styles.transxId}>Transx ID: {pkg.transxId}</span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          <button
            className={styles.cancelButton}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className={styles.confirmButton}
            onClick={handleConfirm}
            disabled={!selectedPackage}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default PackageSelectionModal;

