import React from 'react';
import { ArrowLeft } from 'lucide-react';
import styles from '../rfq-quote.module.css';

interface RfqHeaderProps {
  onBack?: () => void;
}

const RfqHeader: React.FC<RfqHeaderProps> = ({ onBack }) => {
  return (
    <header className={styles.pageHeader}>
      {onBack && (
        <button
          onClick={onBack}
          className={styles.backButton}
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
        </button>
      )}
      <div>
        <h1 className={styles.pageTitle}>Post your Quotation</h1>
      </div>
    </header>
  );
};

export default RfqHeader;
