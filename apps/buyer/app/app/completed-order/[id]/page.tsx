'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, Download, Globe, Check, Printer, ChevronDown } from 'lucide-react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import StatusProgressBar from './components/StatusProgressBar';
import OrderInfoCard from './components/OrderInfoCard';
import ProductDetailsSection from './components/ProductDetailsSection';
import TransportDetailsSection from './components/TransportDetailsSection';
import ItemsListModal from './components/ItemsListModal';
import { dummyOrderData } from './data/dummyData';
import styles from './page.module.css';

interface CompletedOrderPageProps {
  params: { id: string };
}

export default function CompletedOrderPage({ params }: CompletedOrderPageProps) {
  const router = useRouter();
  const [showItemsListModal, setShowItemsListModal] = useState(false);

  const orderData = dummyOrderData;

  const handleShowItemsList = () => {
    setShowItemsListModal(true);
  };

  const handleCloseItemsListModal = () => {
    setShowItemsListModal(false);
  };

  return (
    <div className={styles.container}>
      <Container fluid className="px-3 px-md-4">
        {/* Header Section */}
        <div className={`d-flex justify-content-between align-items-center mb-3 mb-md-4 ${styles.pageHeader}`}>
          <div className="d-flex align-items-center gap-3">
            <button className={styles.backButton} onClick={() => router.back()}>
              <ArrowLeft size={20} />
            </button>
            <h1 className={`${styles.pageTitle} mb-0`}>Completed Order</h1>
          </div>
      
        </div>

        {/* Completion Banner */}
        <div className={`d-flex align-items-center gap-2 mb-3 mb-md-4 ${styles.completionBanner}`}>
          <Check size={18} className={styles.completionCheck} />
          <span>Thank you for Support us we are closing your requirement mark as completed</span>
        </div>

        {/* Navigation Tabs */}
        <div className={`d-flex flex-wrap align-items-center gap-2 mb-3 mb-md-4 ${styles.navTabs}`}>
          <button className={`btn ${styles.tab} ${styles.tabActive}`}>Completed</button>
          <button className={`btn ${styles.tab}`}>Open RFQ</button>
          <button className={`btn ${styles.tab}`}>For Seller</button>
          <button className={`btn ${styles.tab}`}>80% AI Match</button>
          <div className="ms-auto d-flex gap-2">
            <button className={`btn ${styles.actionButton} ${styles.iconOnlyButton}`}>
              <Printer size={18} />
            </button>
            <button className={`btn ${styles.actionButton} d-flex align-items-center gap-1`}>
              <span>Download</span>
              <ChevronDown size={14} />
            </button>
            <button className={`btn ${styles.actionButton} d-flex align-items-center gap-1`}>
              <span>View DSR</span>
            </button>
          </div>
        </div>

        {/* Status Section */}
        <Card className={`mb-4 ${styles.statusCard}`}>
          <Card.Body className="p-4">
            <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap gap-2">
              <h5 className="mb-0 fw-semibold">Status</h5>
              <div className="text-muted small">Current Owner - You</div>
            </div>
            
            <StatusProgressBar currentStep="On Hold" />
          </Card.Body>
        </Card>

        {/* Order Information Card */}
        <OrderInfoCard orderData={orderData} />

        {/* Product Details and Payment Section */}
        <ProductDetailsSection 
          productData={orderData.productDetails}
          paymentData={orderData.paymentSummary}
        />

        {/* Transport Details Section */}
        <TransportDetailsSection 
          transportData={orderData.transportDetails}
          paymentData={orderData.paymentSummary}
          onShowItemsList={handleShowItemsList}
        />
      </Container>

      {/* Items List Modal */}
      <ItemsListModal
        items={orderData.transportItems}
        show={showItemsListModal}
        onClose={handleCloseItemsListModal}
      />
    </div>
  );
}
