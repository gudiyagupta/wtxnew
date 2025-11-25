'use client';

import { Card, Row, Col } from 'react-bootstrap';
import styles from '../page.module.css';

interface OrderInfoCardProps {
  orderData: {
    rfqId: string;
    poId: string;
    quoteId: string;
    sellerPartner: string;
    startedDate: string;
    deliveryAt: string;
    transportPartner: string;
  };
}

export default function OrderInfoCard({ orderData }: OrderInfoCardProps) {
  return (
    <Card className={`mb-3 ${styles.orderInfoCard}`}>
      <Card.Body>
        <Row className="g-0">
          <Col xs={12} md={6} className={styles.orderInfoColumn}>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>RFQ Id</span>
              <span className={styles.orderInfoValue}>{orderData.rfqId}</span>
            </div>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>PO Id</span>
              <span className={styles.orderInfoValue}>{orderData.poId}</span>
            </div>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>Quote ID</span>
              <span className={styles.orderInfoValue}>{orderData.quoteId}</span>
            </div>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>Seller Partner</span>
              <span className={styles.orderInfoValue}>{orderData.sellerPartner}</span>
            </div>
          </Col>
          <Col xs={12} md={6} className={styles.orderInfoColumn}>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>Started Date</span>
              <span className={styles.orderInfoValue}>{orderData.startedDate}</span>
            </div>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>Delivery at</span>
              <span className={styles.orderInfoValue}>{orderData.deliveryAt}</span>
            </div>
            <div className={styles.orderInfoItem}>
              <span className={styles.orderInfoLabel}>Transport Partner</span>
              <span className={styles.orderInfoValue}>{orderData.transportPartner}</span>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}

