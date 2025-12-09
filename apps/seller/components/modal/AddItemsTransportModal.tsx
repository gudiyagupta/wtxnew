'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Thermometer, Droplets } from 'lucide-react';
import moment from 'moment';
import styles from './AddItemsTransportModal.module.css';

export interface PackageItem {
  unit: string;
  transxId: string;
  length: number;
  width: number;
  weight: number;
  isDeliveredToBuyer: boolean;
  packageName: string;
  measurementUnit: string;
  height: number;
}

interface AddItemsTransportModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages?: PackageItem[];
  items?: any[]; // Keep for backward compatibility
  onConfirm?: (selectedBoxes: string[]) => void;
}

const AddItemsTransportModal: React.FC<AddItemsTransportModalProps> = ({
  isOpen,
  onClose,
  packages = [],
  items = [],
  onConfirm,
}) => {
  const [mounted, setMounted] = useState(false);
  const [selectedBoxes, setSelectedBoxes] = useState<Set<string>>(new Set());

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      // Clear selection when modal opens - user will select boxes themselves
      setSelectedBoxes(new Set());
    }
  }, [isOpen]);

  const handleCheckboxChange = (box: string) => {
    setSelectedBoxes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(box)) {
        newSet.delete(box);
      } else {
        newSet.add(box);
      }
      return newSet;
    });
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm(Array.from(selectedBoxes));
    }
    onClose();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '--';
    try {
      return moment(dateString).format('h:mm:ss A D MMM YYYY');
    } catch {
      return '--';
    }
  };

  if (!mounted || !isOpen) return null;

  // Use packages if available, otherwise fall back to items
  const displayPackages = packages.length > 0 ? packages : [];
  const selectedCount = selectedBoxes.size;

  return createPortal(
    <div
      className={styles.modalOverlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Add Items with this transport</h3>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className={styles.modalBody}>
          {displayPackages.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: '#667085' }}>
              No packages available
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Box</th>
                    <th>Transx ID</th>
                    <th>Dimensions</th>
                    <th>Weight</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPackages.map((pkg, index) => (
                    <tr key={index} className={styles.tableRow}>
                      <td className={styles.boxCell}>
                        <label className={styles.checkboxLabel}>
                          <input
                            type="checkbox"
                            checked={selectedBoxes.has(pkg.packageName)}
                            onChange={() => handleCheckboxChange(pkg.packageName)}
                            className={styles.checkbox}
                          />
                          <span>{pkg.packageName}</span>
                        </label>
                      </td>
                      <td className={styles.trackerInfoCell}>
                        {pkg.transxId || '--'}
                      </td>
                      <td className={styles.temperatureCell}>
                        <div className={styles.temperatureData}>
                          <div className={styles.tempItem}>
                            <span>
                              {pkg.length} × {pkg.width} × {pkg.height} {pkg.measurementUnit}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className={styles.lastUpdateCell}>
                        {pkg.weight} {pkg.unit}
                      </td>
                      <td className={styles.statusCell}>
                        <span
                          className={`${styles.statusBadge} ${
                            !pkg.isDeliveredToBuyer
                              ? styles.statusActive
                              : styles.statusNotFound
                          }`}
                        >
                          {pkg.isDeliveredToBuyer ? 'Delivered' : 'Active'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            className={styles.confirmButton}
            onClick={handleConfirm}
            disabled={selectedCount === 0}
          >
            {selectedCount} Box{selectedCount !== 1 ? 'es' : ''} Selected
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default AddItemsTransportModal;

