'use client';

import { useEffect } from 'react';
import { ExternalLink, ReceiptText, X } from 'lucide-react';
import styles from './seller-dsr-custody-modal.module.css';

type CustodyRowStatus = 'IN_TRANSIT' | 'READY_FOR_PICKUP' | 'DELIVERED';

interface CustodyRow {
  deliveryId: string;
  gox: string;
  currentCustodian: string;
  status: CustodyRowStatus;
}

interface SellerDsrCustodyModalProps {
  isOpen: boolean;
  onClose: () => void;
  buyerName?: string | null;
}

const STATUS_LABELS: Record<CustodyRowStatus, string> = {
  IN_TRANSIT: 'In Transit',
  READY_FOR_PICKUP: 'Ready for Pickup',
  DELIVERED: 'Delivered',
};

const buildSellerDsrPreview = (buyerName?: string | null) => ({
  owner: buyerName?.trim() ? `${buyerName.trim()} (Buyer)` : 'Mical Jordan (Buyer)',
  dsrId: '0x7f4a...8b9c',
  transferable: 'Yes',
  rows: [
    {
      deliveryId: 'D1',
      gox: 'GoX1',
      currentCustodian: 'Driver',
      status: 'IN_TRANSIT' as const,
    },
    {
      deliveryId: 'D2',
      gox: '--',
      currentCustodian: 'Seller',
      status: 'READY_FOR_PICKUP' as const,
    },
    {
      deliveryId: 'D3',
      gox: 'GoX2',
      currentCustodian: 'Buyer',
      status: 'DELIVERED' as const,
    },
  ] as CustodyRow[],
});

const getStatusClassName = (status: CustodyRowStatus) => {
  switch (status) {
    case 'IN_TRANSIT':
      return styles.statusInTransit;
    case 'READY_FOR_PICKUP':
      return styles.statusReadyForPickup;
    case 'DELIVERED':
      return styles.statusDelivered;
    default:
      return '';
  }
};

export default function SellerDsrCustodyModal({
  isOpen,
  onClose,
  buyerName,
}: SellerDsrCustodyModalProps) {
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

  const preview = buildSellerDsrPreview(buyerName);

  return (
    <div className={styles.overlay} role="presentation" onClick={onClose}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-dsr-custody-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <h2 id="seller-dsr-custody-title" className={styles.title}>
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
              <span className={styles.dsrIdChip}>{preview.dsrId}</span>
            </div>

            <div className={styles.infoBlock}>
              <span className={styles.infoLabel}>Transferable</span>
              <span className={styles.transferableChip}>{preview.transferable}</span>
            </div>
          </div>

          <button type="button" className={styles.explorerLink}>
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
                  <th>Delivery ID</th>
                  <th>GoX</th>
                  <th>Current Custodian</th>
                  <th>Status</th>
                  <th className={styles.actionHeader}>Action</th>
                </tr>
              </thead>
              <tbody>
                {preview.rows.map((row) => (
                  <tr key={row.deliveryId}>
                    <td>{row.deliveryId}</td>
                    <td>{row.gox}</td>
                    <td>{row.currentCustodian}</td>
                    <td>
                      <span className={`${styles.statusChip} ${getStatusClassName(row.status)}`}>
                        {STATUS_LABELS[row.status]}
                      </span>
                    </td>
                    <td className={styles.actionCell}>
                      <button type="button" className={styles.tableLink}>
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
