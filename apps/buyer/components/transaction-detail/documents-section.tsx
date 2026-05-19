'use client';

import React from 'react';
import { FileText, Receipt, ShoppingCart } from 'lucide-react';
import styles from './documents-section.module.css';

interface DocumentItem {
  type: 'invoice' | 'purchase-order' | 'receipt';
  name: string;
  date?: string;
  onClick?: () => void;
}

interface DocumentsSectionProps {
  documents: DocumentItem[];
  className?: string;
}

const documentIcons = {
  invoice: {
    icon: FileText,
    color: '#3b82f6',
    bgColor: '#eff6ff',
  },
  'purchase-order': {
    icon: ShoppingCart,
    color: '#10b981',
    bgColor: '#ecfdf5',
  },
  receipt: {
    icon: Receipt,
    color: '#8b5cf6',
    bgColor: '#f5f3ff',
  },
};

export const DocumentsSection: React.FC<DocumentsSectionProps> = ({
  documents,
  className = '',
}) => {
  if (!documents || documents.length === 0) return null;

  return (
    <div className={`${styles.card} ${className}`}>
      <h3 className={styles.cardTitle}>
        Documents
        <span className={styles.documentCount}>{documents.length} files</span>
      </h3>
      <div className={styles.documentList}>
        {documents.map((doc, index) => {
          const config = documentIcons[doc.type] || documentIcons.invoice;
          const IconComponent = config.icon;

          return (
            <button
              key={index}
              type="button"
              className={styles.documentItem}
              onClick={doc.onClick}
            >
              <div
                className={styles.iconContainer}
                style={{
                  backgroundColor: config.bgColor,
                  color: config.color,
                }}
              >
                <IconComponent size={20} />
              </div>
              <div className={styles.documentInfo}>
                <span className={styles.documentName}>{doc.name}</span>
                {doc.date && (
                  <span className={styles.documentDate}>{doc.date}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DocumentsSection;