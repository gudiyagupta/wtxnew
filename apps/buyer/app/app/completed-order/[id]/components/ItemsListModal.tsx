'use client';

import { X, Thermometer } from 'lucide-react';
import styles from '../page.module.css';

interface TransportItem {
  sku: string;
  trackerInfo: string;
  temperature: number;
  humidity: number;
  lastUpdate: string;
  status: string;
}

interface ItemsListModalProps {
  items: TransportItem[];
  show: boolean;
  onClose: () => void;
}

export default function ItemsListModal({
  items,
  show,
  onClose,
}: ItemsListModalProps) {
  if (!show) return null;

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080', zIndex: 1050 }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`modal-content ${styles.itemsListModalContent}`}>
          <div className={`modal-header ${styles.modalHeader}`}>
            <h5 className="modal-title">Items List ({items.length} Items)</h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              aria-label="Close"
              style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>
          </div>
          <div className={`modal-body ${styles.itemsListModalBody}`}>
            <div className={styles.itemsListTableWrapper}>
              <table className={`table ${styles.itemsListTable}`}>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Tracker Info</th>
                    <th>Temperature Data</th>
                    <th>Last Update</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index} className={styles.itemsListTableRow}>
                      <td className={styles.itemsListTableCell}>{item.sku}</td>
                      <td className={styles.itemsListTableCell}>{item.trackerInfo}</td>
                      <td className={styles.itemsListTableCell}>
                        <div className="d-flex align-items-center gap-2">
                          <Thermometer size={16} />
                          <span>
                            {item.temperature} °C, {item.humidity}%
                          </span>
                        </div>
                      </td>
                      <td className={styles.itemsListTableCell}>{item.lastUpdate}</td>
                      <td className={styles.itemsListTableCell}>
                        <span className={`badge ${styles.statusBadge}`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className={`modal-footer ${styles.modalFooter}`}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

