'use client';

import React from 'react';
import { FileText, Receipt, ShoppingCart, Download } from 'lucide-react';
import styles from './documents-section.module.css';

interface DocumentItem {
  type: 'invoice' | 'purchase-order' | 'receipt';
  name: string;
  date?: string;
  metadata?: string;
  onClick?: () => void;
}

interface DocumentsSectionProps {
  documents: DocumentItem[];
  className?: string;
  onDownloadDocument?: (doc: DocumentItem, index: number) => void;
  isDownloading?: boolean;
  downloadingIndex?: number;
}

const documentIcons = {
  invoice: {
    icon: FileText,
    color: '#3b82f6',
    bgColor: '#eff6ff',
    label: 'Invoice',
  },
  'purchase-order': {
    icon: ShoppingCart,
    color: '#10b981',
    bgColor: '#ecfdf5',
    label: 'Purchase Order',
  },
  receipt: {
    icon: Receipt,
    color: '#8b5cf6',
    bgColor: '#f5f3ff',
    label: 'Payment Receipt',
  },
};

export const DocumentsSection: React.FC<DocumentsSectionProps> = ({
  documents,
  className = '',
  onDownloadDocument,
  isDownloading = false,
  downloadingIndex = -1,
}) => {
  if (!documents || documents.length === 0) return null;

  return (
    <div className={`${styles.card} ${className}`}>
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>Documents</h3>
        <span className={styles.documentCount}>{documents.length} files</span>
      </div>
      <div className={styles.documentGrid}>
        {documents.map((doc, index) => {
          const config = documentIcons[doc.type] || documentIcons.invoice;
          const IconComponent = config.icon;
          const isCurrentlyDownloading = downloadingIndex === index;

          return (
            <div key={index} className={styles.documentCard}>
              <div
                className={styles.iconContainer}
                style={{
                  backgroundColor: config.bgColor,
                  color: config.color,
                }}
              >
                <IconComponent size={24} strokeWidth={1.5} />
              </div>
              <div className={styles.cardContent}>
                <span className={styles.cardTitle}>{config.label}</span>
                <span className={styles.cardMetadata}>
                  PDF · {doc.metadata || doc.date || 'N/A'}
                </span>
              </div>
              <button
                type="button"
                className={styles.downloadButton}
                onClick={() => onDownloadDocument?.(doc, index)}
                disabled={isCurrentlyDownloading}
              >
                {isCurrentlyDownloading ? (
                  <span className={styles.spinner} />
                ) : (
                  <Download size={16} />
                )}
                <span>Download</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DocumentsSection;