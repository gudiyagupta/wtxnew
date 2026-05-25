'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronDown } from 'lucide-react';
import styles from './ConfirmationModal.module.css';

interface PackageItem {
  packageName: string;
  transxId?: string;
}

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  onDownloadLabel: (packageName?: string) => void;
  packages?: PackageItem[];
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  onDownloadLabel,
  packages = [],
}) => {
  const [mounted, setMounted] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen && packages.length > 0) {
      setSelectedPackage(packages[0].packageName);
    } else {
      setSelectedPackage('');
    }
  }, [isOpen, packages]);

  if (!mounted || !isOpen) return null;

  const hasMultiplePackages = packages.length > 1;
  const handleDownloadClick = () => {
    if (hasMultiplePackages && selectedPackage) {
      onDownloadLabel(selectedPackage);
    } else {
      onDownloadLabel();
    }
  };

  const selectedPackageData = packages.find(p => p.packageName === selectedPackage);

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

            {hasMultiplePackages && (
              <div className={styles.packageSelection}>
                <label className={styles.packageLabel}>Select Package</label>
                <div className={styles.dropdownWrapper}>
                  <button
                    type="button"
                    className={styles.dropdownButton}
                    onClick={() => setShowDropdown(!showDropdown)}
                  >
                    <span className={styles.selectedText}>
                      {selectedPackageData ? selectedPackageData.packageName : 'Select a package'}
                    </span>
                    <ChevronDown size={16} className={showDropdown ? styles.chevronUp : ''} />
                  </button>
                  {showDropdown && (
                    <div className={styles.dropdownMenu}>
                      {packages.map((pkg) => (
                        <button
                          key={pkg.packageName}
                          type="button"
                          className={`${styles.dropdownItem} ${selectedPackage === pkg.packageName ? styles.dropdownItemSelected : ''}`}
                          onClick={() => {
                            setSelectedPackage(pkg.packageName);
                            setShowDropdown(false);
                          }}
                        >
                          <span className={styles.packageName}>{pkg.packageName}</span>
                          {pkg.transxId && (
                            <span className={styles.transxId}>Transx ID: {pkg.transxId}</span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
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
              onClick={handleDownloadClick}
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