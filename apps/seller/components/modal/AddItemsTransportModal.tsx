'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Thermometer, Droplets } from 'lucide-react';
import moment from 'moment';
import styles from './AddItemsTransportModal.module.css';

export interface TransportItem {
  box: string;
  trackerInfo: string | null;
  temperature: number | null;
  humidity: number | null;
  lastUpdate: string | null;
  status: 'Active' | 'Not Found';
}

interface AddItemsTransportModalProps {
  isOpen: boolean;
  onClose: () => void;
  items?: TransportItem[];
  onConfirm?: (selectedBoxes: string[]) => void;
}

const AddItemsTransportModal: React.FC<AddItemsTransportModalProps> = ({
  isOpen,
  onClose,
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
      // Pre-select first two items by default
      const defaultSelected = items.slice(0, 2).map((item) => item.box);
      setSelectedBoxes(new Set(defaultSelected));
    }
  }, [isOpen, items]);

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

  // Default mock data if no items provided
  const defaultItems: TransportItem[] = [
    {
      box: 'CARGO93839-01',
      trackerInfo: 'TM38293383923844',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
    {
      box: 'CARGO93839-02',
      trackerInfo: 'TM38293383923842',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
    {
      box: 'CARGO93839-03',
      trackerInfo: 'TM38293383923845',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
    {
      box: 'CARGO93839-04',
      trackerInfo: 'TM38293383923846',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
    {
      box: 'CARGO93839-05',
      trackerInfo: 'TM38293383923847',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
    {
      box: 'CARGO93839-06',
      trackerInfo: 'TM38293383923848',
      temperature: 32,
      humidity: 65.03,
      lastUpdate: '2023-01-29T21:30:32',
      status: 'Active',
    },
  ];

  const displayItems = items.length > 0 ? items : defaultItems;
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
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Box</th>
                  <th>Tracker Info</th>
                  <th>Temperate Date</th>
                  <th>Last Update</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {displayItems.map((item, index) => (
                  <tr key={index} className={styles.tableRow}>
                    <td className={styles.boxCell}>
                      <label className={styles.checkboxLabel}>
                        <input
                          type="checkbox"
                          checked={selectedBoxes.has(item.box)}
                          onChange={() => handleCheckboxChange(item.box)}
                          className={styles.checkbox}
                        />
                        <span>{item.box}</span>
                      </label>
                    </td>
                    <td className={styles.trackerInfoCell}>
                      {item.trackerInfo || '--'}
                    </td>
                    <td className={styles.temperatureCell}>
                      <div className={styles.temperatureData}>
                        <div className={styles.tempItem}>
                          <Thermometer className={styles.tempIcon} size={16} />
                          <span>
                            {item.temperature !== null
                              ? `${item.temperature} °C`
                              : '--'}
                          </span>
                        </div>
                        <div className={styles.tempItem}>
                          <Droplets className={styles.humidityIcon} size={16} />
                          <span>
                            {item.humidity !== null
                              ? `${item.humidity}%`
                              : '--'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className={styles.lastUpdateCell}>
                      {formatDate(item.lastUpdate)}
                    </td>
                    <td className={styles.statusCell}>
                      <span
                        className={`${styles.statusBadge} ${
                          item.status === 'Active'
                            ? styles.statusActive
                            : styles.statusNotFound
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

