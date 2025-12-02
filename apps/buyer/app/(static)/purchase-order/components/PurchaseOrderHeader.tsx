'use client';

import { Card } from 'react-bootstrap';
import Image from 'next/image';
import wtxLogo from '../../../../assets/rfq/wtx-logo.png';
import styles from '../page.module.css';

interface PurchaseOrderHeaderProps {
  poId: string;
}

export default function PurchaseOrderHeader({ poId }: PurchaseOrderHeaderProps) {
  return (
    <Card className={`mb-4 ${styles.poCard} ${styles.poHeaderCard}`}>
      <Card.Body className={`p-3 ${styles.poHeaderBody}`}>
        <div className={styles.poHeaderContent}>
          {/* Logo Section */}
          <div className={styles.poHeaderLogo}>
            <Image
              src={wtxLogo}
              alt="WTX Logo"
              width={192}
              height={44}
              className={styles.poLogoImage}
            />
          </div>
          
          {/* Purchase Order ID */}
          <div className={styles.poHeaderId}>
            Purchase Order {poId}
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}

