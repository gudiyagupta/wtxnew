'use client';

import { Card, Row, Col, Button } from 'react-bootstrap';
import styles from '../page.module.css';

interface TransportDetailsSectionProps {
  transportData: {
    pickupDate: string;
    deliveryDate: string;
    productQuality: string;
    noOfItems: number;
    status: string;
    carrier: {
      name: string;
      company?: string;
      contact: string;
      phone: string;
      containerLorry: string;
    };
    pickup: {
      address: string;
      city: string;
      contact: string;
      phone: string;
    };
    delivery: {
      address: string;
      city: string;
      contact: string;
      phone: string;
    };
  };
  paymentData: {
    status: string;
    paidOn: string;
    itemSubtotal: number;
    platformFee: number;
    tracker: number | null;
    subtotal: number;
    total: number;
    currency: string;
    paymentMethod: string;
  };
  onShowItemsList?: () => void;
}

export default function TransportDetailsSection({
  transportData,
  paymentData,
  onShowItemsList,
}: TransportDetailsSectionProps) {
  return (
    <Card className={`mb-4 ${styles.transportCard}`}>
      <Card.Body className="p-4">
        <div className={`d-flex justify-content-between align-items-center mb-4 ${styles.transportHeader}`}>
          <h5 className={`mb-0 fw-bold ${styles.transportHeaderTitle}`}>Transport Details</h5>
          <Button variant="dark" size="sm" className={styles.transportPostReviewButton}>Post Review</Button>
        </div>

        {/* Top Info Row */}
        <div className={`${styles.transportInfoRow} mb-4 pb-3`}>
          <Row className="g-3 align-items-end">
            <Col xs={6} sm={3}>
              <div className="text-muted small mb-1">Pickup Date:</div>
              <div className="fw-semibold">{transportData.pickupDate}</div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="text-muted small mb-1">Delivery Date:</div>
              <div className="fw-semibold">{transportData.deliveryDate}</div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="text-muted small mb-1">Product Quality:</div>
              <div className="fw-semibold">{transportData.productQuality}</div>
            </Col>
            <Col xs={6} sm={3}>
              <div className="d-flex justify-content-between align-items-end gap-2">
                <div>
                  <div className="text-muted small mb-1">No of Items:</div>
                  <div className="fw-semibold">{transportData.noOfItems}</div>
                </div>
                {onShowItemsList && (
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={onShowItemsList}
                    className={styles.itemsListButton}
                  >
                    20 Item List
                  </Button>
                )}
              </div>
            </Col>
          </Row>
        </div>

        <Row className="g-0">
          {/* Left Column - Transport Info */}
          <Col lg={8} className={styles.transportInfoColumn}>
            {/* Carrier Section */}
            <div className={`${styles.transportSection} mb-4`}>
              <h6 className={`mb-3 fw-bold ${styles.sectionHeader}`}>
                {transportData.carrier.name || 'Carrier'}
              </h6>
              <div className={styles.sectionContent}>
                {transportData.carrier.company && (
                  <div className={`${styles.infoLine} mb-2`}>
                    {transportData.carrier.company}
                  </div>
                )}
                <div className={`${styles.infoLine} mb-2`}>
                  {transportData.carrier.contact} {transportData.carrier.phone}
                </div>
                <div className={styles.infoLine}>
                  {transportData.carrier.containerLorry}
                </div>
              </div>
            </div>

            {/* Pickup Section */}
            <div className={`${styles.transportSection} mb-4 border-top pt-4`}>
              <h6 className={`mb-3 fw-bold ${styles.sectionHeader}`}>Pickup</h6>
              <div className={styles.sectionContent}>
                <div className={`${styles.infoLine} mb-2`}>
                  {transportData.pickup.address}
                </div>
                <div className={`${styles.infoLine} mb-2`}>
                  {transportData.pickup.city}
                </div>
                <div className={styles.infoLine}>
                  {transportData.pickup.contact} {transportData.pickup.phone}
                </div>
              </div>
            </div>

            {/* Delivery Section */}
            <div className={`${styles.transportSection} border-top pt-4`}>
              <h6 className={`mb-3 fw-bold ${styles.sectionHeader}`}>Delivery</h6>
              <div className={styles.sectionContent}>
                <div className={`${styles.infoLine} mb-2`}>
                  {transportData.delivery.address}
                </div>
                <div className={`${styles.infoLine} mb-2`}>
                  {transportData.delivery.city}
                </div>
                <div className={styles.infoLine}>
                  {transportData.delivery.contact} {transportData.delivery.phone}
                </div>
              </div>
            </div>
          </Col>

          {/* Right Column - Payment Info */}
          <Col lg={4} className={styles.transportPaymentColumn}>
            <div className={styles.transportPaymentCard}>
              <div className={`${styles.transportSection} mb-4`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionHeader}`}>Payment status</h6>
                <div className={styles.sectionContent}>
                  <div className={`${styles.infoLine} mb-2 fw-semibold`}>{paymentData.status}</div>
                  <div className={`${styles.infoLine} mb-2`}>{paymentData.paymentMethod}</div>
                  <div className={styles.infoLine}>Paid on {paymentData.paidOn}</div>
                </div>
              </div>

              <div className={`${styles.transportSection} border-top pt-4`}>
                <h6 className={`mb-3 fw-bold ${styles.sectionHeader}`}>Payment Summery</h6>
                <div className={styles.paymentSummaryList}>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Item subtotal:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.itemSubtotal.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Platform Fee:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.platformFee.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryItem}>
                    <span className={styles.paymentSummaryLabel}>Tracker:</span>
                    <span className={styles.paymentSummaryAmount}>---</span>
                  </div>
                  <div className={`${styles.paymentSummaryItem} border-top pt-2 mt-2`}>
                    <span className={styles.paymentSummaryLabel}>Subtotal:</span>
                    <span className={styles.paymentSummaryAmount}>{paymentData.currency} {paymentData.subtotal.toFixed(2)}</span>
                  </div>
                  <div className={styles.paymentSummaryTotal}>
                    <span className={styles.paymentSummaryTotalLabel}>Total:</span>
                    <span className={styles.paymentSummaryTotalAmount}>{paymentData.currency} {paymentData.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
}

