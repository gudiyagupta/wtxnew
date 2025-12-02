'use client';

import { Card } from 'react-bootstrap';
import styles from '../page.module.css';

interface AddressInfo {
  name: string;
  address: string;
  phoneNumber: string;
  emailAddress: string;
}

interface ToFromSectionProps {
  to: AddressInfo;
  from: AddressInfo;
}

export default function ToFromSection({ to, from }: ToFromSectionProps) {
  return (
    <Card className={`mb-4 ${styles.poCard}`}>
      <Card.Body className="p-0">
        <div className={styles.toFromTable}>
          {/* To Section */}
          <div className={styles.toFromColumn}>
            <div className={styles.toFromHeader}>To</div>
            <div className={styles.toFromContent}>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>GoX Name:</span>
                <span className={styles.toFromValue}>{to.name}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Address:</span>
                <span className={styles.toFromValue}>{to.address}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Phone Number:</span>
                <span className={styles.toFromValue}>{to.phoneNumber}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Email Address:</span>
                <span className={styles.toFromValue}>{to.emailAddress}</span>
              </div>
            </div>
          </div>

          {/* From Section */}
          <div className={styles.toFromColumn}>
            <div className={styles.toFromHeader}>From</div>
            <div className={styles.toFromContent}>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Buyer name:</span>
                <span className={styles.toFromValue}>{from.name}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Address:</span>
                <span className={styles.toFromValue}>{from.address}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Phone Number:</span>
                <span className={styles.toFromValue}>{from.phoneNumber}</span>
              </div>
              <div className={styles.toFromRow}>
                <span className={styles.toFromLabel}>Email Address:</span>
                <span className={styles.toFromValue}>{from.emailAddress}</span>
              </div>
            </div>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

