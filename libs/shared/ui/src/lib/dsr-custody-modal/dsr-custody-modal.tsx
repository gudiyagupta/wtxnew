'use client';

import { useEffect } from 'react';
import { ExternalLink, ReceiptText, X } from 'lucide-react';
import styles from './dsr-custody-modal.module.css';

export type DsrCustodyRowStatus =
  | 'IN_TRANSIT'
  | 'READY_FOR_PICKUP'
  | 'DELIVERED'
  | 'DELIVERED_TO_PPD'
  | 'PRODUCTION_IN_PROGRESS';

export interface DsrCustodyRow {
  poId: string;
  gox: string;
  currentCustodian: string;
  status: DsrCustodyRowStatus;
  explorerUrl: string;
}

export interface DsrCustodyPreview {
  owner: string;
  dsrId: string;
  mintedOn: string;
  transferable: string;
  mainExplorerUrl: string;
  rows: DsrCustodyRow[];
}

export interface DsrCustodyModalProps {
  isOpen: boolean;
  onClose: () => void;
  preview: DsrCustodyPreview;
  dialogIdPrefix?: string;
  overlayAlign?: 'top' | 'center';
  poIdLabel?: string;
}

const STATUS_LABELS: Record<DsrCustodyRowStatus, string> = {
  IN_TRANSIT: 'In Transit',
  READY_FOR_PICKUP: 'Ready for Pickup',
  DELIVERED: 'Delivered',
  DELIVERED_TO_PPD: 'Delivered to PPD',
  PRODUCTION_IN_PROGRESS: 'Production in Progress',
};

const formatDsrIdForDisplay = (value?: string | null) => {
  const normalizedValue = String(value || '').trim();

  if (!normalizedValue || normalizedValue === 'N/A') {
    return 'N/A';
  }

  if (normalizedValue.length <= 12) {
    return normalizedValue;
  }

  return `${normalizedValue.slice(0, 6)}...${normalizedValue.slice(-4)}`;
};

const getStatusClassName = (status: DsrCustodyRowStatus) => {
  switch (status) {
    case 'IN_TRANSIT':
      return styles.statusInTransit;
    case 'READY_FOR_PICKUP':
    case 'PRODUCTION_IN_PROGRESS':
      return styles.statusReadyForPickup;
    case 'DELIVERED':
    case 'DELIVERED_TO_PPD':
      return styles.statusDelivered;
    default:
      return '';
  }
};

const openExplorerLink = (url?: string) => {
  if (!url) {
    return;
  }

  window.open(url, '_blank', 'noopener,noreferrer');
};

export function DsrCustodyModal({
  isOpen,
  onClose,
  preview,
  dialogIdPrefix = 'dsr-custody',
  overlayAlign = 'top',
  poIdLabel = 'PO ID',
}: DsrCustodyModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const overlayClassName =
    overlayAlign === 'center'
      ? `${styles.overlay} ${styles.overlayCenter}`
      : `${styles.overlay} ${styles.overlayTop}`;

  return (
    <div className={overlayClassName} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${dialogIdPrefix}-title`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id={`${dialogIdPrefix}-title`} className={styles.title}>
            Digital Sellable Receipt (DSR) Custody
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close DSR custody details"
          >
            <X size={24} />
          </button>
        </div>

        <section className={styles.summaryCard}>
          <div className={styles.sectionTitleRow}>
            <ReceiptText size={20} className={styles.sectionIcon} />
            <h3 className={styles.sectionTitle}>Main DSR Details</h3>
          </div>

          <div className={styles.summaryGrid}>
            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Owner</span>
              <span className={styles.infoValue}>{preview.owner}</span>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>DSR ID</span>
              <span className={styles.dsrIdChip} title={preview.dsrId}>
                {formatDsrIdForDisplay(preview.dsrId)}
              </span>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Minted On</span>
              <span className={styles.infoValue}>{preview.mintedOn}</span>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Transferable</span>
              <span className={styles.transferableChip}>
                {preview.transferable}
              </span>
            </div>
          </div>

          <button
            type="button"
            className={styles.explorerLink}
            onClick={() => openExplorerLink(preview.mainExplorerUrl)}
            aria-disabled={!preview.mainExplorerUrl}
          >
            <span>View Main DSR in Explorer</span>
            <ExternalLink size={18} />
          </button>
        </section>

        <section className={styles.tableSection}>
          <h3 className={styles.tableTitle}>Delivery &amp; Custody Details</h3>

          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>{poIdLabel}</th>
                  <th>GoX</th>
                  <th>Current Custodian</th>
                  <th>Status</th>
                  <th className={styles.actionHeader}>Action</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={`${row.poId}-${row.gox}`}>
                    <td>{row.poId}</td>
                    <td>{row.gox}</td>
                    <td>{row.currentCustodian}</td>
                    <td>
                      <span
                        className={`${styles.statusChip} ${getStatusClassName(row.status)}`}
                      >
                        {STATUS_LABELS[row.status]}
                      </span>
                    </td>
                    <td className={styles.actionCell}>
                      <button
                        type="button"
                        className={styles.tableLink}
                        onClick={() => openExplorerLink(row.explorerUrl)}
                        aria-disabled={!row.explorerUrl}
                      >
                        <span>View in explorer</span>
                        <ExternalLink size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
