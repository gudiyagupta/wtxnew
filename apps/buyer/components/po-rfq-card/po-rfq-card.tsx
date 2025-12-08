'use client';

import parse from 'html-react-parser';
import styles from './po-rfq-card.module.css';

export interface PoRfqCardData {
  id: string;
  rfqId: string;
  isActive: boolean;
  title: string;
  sellerInfo?: string;
  description: string;
  status?: string;
  views: number;
  replies: number;
  quotations: number;
  isConnected?: boolean;
}

interface PoRfqCardProps {
  data: PoRfqCardData;
  onConnect?: (rfqId: string) => void;
  buttonText?: 'Connect' | 'Select';
  showSellerInfo?: boolean;
  showConnectButton?: boolean;
  isLoading?: boolean;
}

export const PoRfqCard = ({
  data,
  onConnect,
  buttonText = 'Connect',
  showSellerInfo = true,
  showConnectButton = true,
  isLoading = false,
}: PoRfqCardProps) => {
  const handleButtonClick = () => {
    if (onConnect) {
      onConnect(data.rfqId);
    }
  };
  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{data.title}</h3>
          {showSellerInfo && data.sellerInfo && (
            <p className={styles.sellerInfo}>{data.sellerInfo}</p>
          )}
        </div>
        {showConnectButton && (
          <button
            className={`${styles.actionButton} ${
              data.isConnected ? styles.actionButtonConnected : styles.actionButtonDefault
            }`}
            onClick={handleButtonClick}
            disabled={isLoading}
          >
            {isLoading ? 'Connecting...' : buttonText}
          </button>
        )}
      </div>
      <div className={styles.description}>
        {parse(data.description)}
      </div>
      <div className={styles.tags}>
        {data.isActive && (
          <span className={`${styles.tag} ${styles.tagActive}`}>Active</span>
        )}
        <span className={styles.tag}>{data.views} Viewed</span>
        <span className={styles.tag}>{data.replies} Replies</span>
        <span className={styles.tag}>{data.quotations} New Quotations</span>
      </div>
    </div>
  );
};

