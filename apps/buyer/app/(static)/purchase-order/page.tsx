'use client';

import { useState } from 'react';
import { Card, Button } from 'react-bootstrap';
import PurchaseOrderHeader from './components/PurchaseOrderHeader';
import ToFromSection from './components/ToFromSection';
import OrderDetailsSection, { POType } from './components/OrderDetailsSection';
import PaymentSection from './components/PaymentSection';
import TrackerInfoTable from './components/TrackerInfoTable';
import SellerRatingSection from './components/SellerRatingSection';
import styles from './page.module.css';

// Dummy data based on the image
const dummyData = {
  gox: {
    title: 'COMPLETED ORDER GOX PO',
    to: {
      name: 'GOXSM GOXN',
      address: '55 Water Street, PEOB 3LB New York, 10004 US',
      phoneNumber: '+1680007573',
      emailAddress: 'simgoxsm1@goxmail.com',
    },
    from: {
      name: 'BIKSM Buyer',
      address: '0309 Airport Boulevard Manhattan, Austin, Texas,',
      phoneNumber: '9876543210',
      emailAddress: 'simbuyersm1@goxmail.com',
    },
    orderDetails: {
      poId: 'PG000004',
      pickupDate: '04 Feb 2025',
      deliveryDate: '09 Feb 2025',
      productQuality: '10/100',
      noOfItems: 546,
      goq: {
        name: 'Translimata Logistics',
        address: 'James Bond Road 4 (332) 470-3343',
        phone: '(332) 470-3343',
        containerLevy: 'Container Levy ABC 478',
      },
      pickup: {
        address: '950 Canyon Manor Smart pickup',
        city: 'United States Breakroom, Rose Port 1050',
        contact: 'David Miller',
        phone: '+001 49891 7692',
      },
      delivery: {
        address: '452 Maple Ridge, Jonesville Road, Jones, Jales',
        city: 'New York 1090 United States',
        contact: 'David Miller',
        phone: '+001 49891 3450',
      },
    },
    paymentData: {
      status: 'Full payment (USD 586.07)',
      paymentMethod: 'Credit/Debit card',
      paidOn: '2025-05-09 (04:05:46)',
      itemSubtotal: 900.00,
      platformFee: 62.00,
      taxFee: 0.00,
      subtotal: 962.00,
      total: 962.00,
      currency: 'USD',
    },
    trackerItems: [
      {
        box: 'CARGOBOX09-01',
        tenderInfo: 'TM029020039344',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-02',
        tenderInfo: 'TM029020039347',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-03',
        tenderInfo: 'TM029020039343',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-04',
        tenderInfo: 'TM029020039341',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-05',
        tenderInfo: 'TM029020039340',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-06',
        tenderInfo: 'TM029020039342',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-07',
        tenderInfo: 'TM029020039346',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
      {
        box: 'CARGOBOX09-08',
        tenderInfo: 'TM029020039345',
        lastTempHumidity: '33 °C 49.65%',
        lastUpdate: '9:30:00 PM 24 Jan 2025',
      },
    ],
  },
  seller: {
    title: 'COMPLETED ORDER SELLER PO',
    to: {
      name: 'GOXSM GOXN',
      address: '55 Water Street, PEOB 3LB New York, 10004 US',
      phoneNumber: '+1680007573',
      emailAddress: 'simgoxsm1@goxmail.com',
    },
    from: {
      name: 'BIKSM Buyer',
      address: '0309 Airport Boulevard Manhattan, Austin, Texas,',
      phoneNumber: '9876543210',
      emailAddress: 'simbuyersm1@goxmail.com',
    },
    orderDetails: {
      hsCode: '1006',
      category: 'Grains Goods',
      subCategory: 'Wheat-Based Goods',
      productName: 'Basmati Rice',
      qtyForQuote: '150 PQN',
      integrityTrackerRequired: 'NO',
      sellerContact: {
        name: 'Michael Jackson',
        phone: '+00 28380 38000',
        email: 'michaelj478@goxmail.com',
      },
    },
    paymentData: {
      status: 'Full payment (USD 586.07)',
      paymentMethod: 'Credit/Debit card',
      paidOn: '2025-05-09 (04:05:46)',
      itemSubtotal: 900.00,
      platformFee: 62.00,
      taxFee: 0.00,
      subtotal: 962.00,
      total: 962.00,
      currency: 'USD',
    },
  },
  ppd: {
    title: 'COMPLETED ORDER PPD PO',
    to: {
      name: 'GOXSM GOXN',
      address: '55 Water Street, PEOB 3LB New York, 10004 US',
      phoneNumber: '+1680007573',
      emailAddress: 'simgoxsm1@goxmail.com',
    },
    from: {
      name: 'BIKSM Buyer',
      address: '0309 Airport Boulevard Manhattan, Austin, Texas,',
      phoneNumber: '9876543210',
      emailAddress: 'simbuyersm1@goxmail.com',
    },
    orderDetails: {
      hsCode: '1006',
      category: 'Grains Goods',
      subCategory: 'Wheat-Based Goods',
      serviceName: 'Packaging/Boxes/Bags',
      qtyForQuote: '150 PQN',
      integrityTrackerRequired: 'NO',
      sellerContact: {
        name: 'Michael Jackson',
        phone: '+00 28380 38000',
        email: 'michaelj478@goxmail.com',
      },
    },
    paymentData: {
      status: 'Full payment (USD 586.07)',
      paymentMethod: 'Credit/Debit card',
      paidOn: '2025-05-09 (04:05:46)',
      itemSubtotal: 900.00,
      platformFee: 62.00,
      taxFee: 0.00,
      subtotal: 962.00,
      total: 962.00,
      currency: 'USD',
    },
  },
};

export default function PurchaseOrderPage() {
  const [poType, setPoType] = useState<POType>('GOX');

  const currentData =  dummyData.gox 

  return (
    <div className={styles.container}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>{currentData.title}</h1>
        <Button className={styles.downloadButton}>Download</Button>
      </div>

      {/* Purchase Order Header */}
      <PurchaseOrderHeader poId={currentData.orderDetails.poId || 'N/A'} />

      {/* To/From Section - Common for all PO types */}
      <ToFromSection to={currentData.to} from={currentData.from} />

      {/* Order Details Section with Header */}
      <Card className={`mb-4 ${styles.poCard}`}>
        <Card.Body className="p-4">
          <h6 className={`mb-4 fw-bold ${styles.sectionTitle}`}>Order Details</h6>
          <div className={styles.sectionDivider}></div>
          
          {/* Order Information - Full Row */}
          {poType === 'GOX' && (
            <div className={`${styles.orderInfoHorizontal} mt-3`}>
              {currentData.orderDetails.poId && (
                <div className={styles.orderInfoItem}>
                  <span className={styles.orderInfoLabel}>PO ID</span>
                  <span className={styles.orderInfoValue}>{currentData.orderDetails.poId}</span>
                </div>
              )}
              {currentData.orderDetails.pickupDate && (
                <div className={styles.orderInfoItem}>
                  <span className={styles.orderInfoLabel}>Pickup Date</span>
                  <span className={styles.orderInfoValue}>{currentData.orderDetails.pickupDate}</span>
                </div>
              )}
              {currentData.orderDetails.deliveryDate && (
                <div className={styles.orderInfoItem}>
                  <span className={styles.orderInfoLabel}>Delivery Date</span>
                  <span className={styles.orderInfoValue}>{currentData.orderDetails.deliveryDate}</span>
                </div>
              )}
              {currentData.orderDetails.productQuality && (
                <div className={styles.orderInfoItem}>
                  <span className={styles.orderInfoLabel}>Product Quality</span>
                  <span className={styles.orderInfoValue}>{currentData.orderDetails.productQuality}</span>
                </div>
              )}
              {currentData.orderDetails.noOfItems !== undefined && (
                <div className={styles.orderInfoItem}>
                  <span className={styles.orderInfoLabel}>No of Items</span>
                  <span className={styles.orderInfoValue}>{currentData.orderDetails.noOfItems}</span>
                </div>
              )}
            </div>
          )}
          
          {/* Address and Payment Sections - Side by Side */}
          <div className={styles.orderPaymentWrapper}>
            <div className={styles.orderDetailsColumn}>
              <OrderDetailsSection poType={poType} orderData={currentData.orderDetails} />
            </div>
            <div className={styles.paymentColumn}>
              <PaymentSection paymentData={currentData.paymentData} />
            </div>
          </div>

          {/* Seller Rating Section - Only for GOX PO */}
          {/* {poType === 'GOX' && 'trackerItems' in currentData && (
            <SellerRatingSection />
          )} */}

          {/* Tracker Info Table - Only for GOX PO */}
          {poType === 'GOX' && 'trackerItems' in currentData && (
            <TrackerInfoTable trackerItems={currentData.trackerItems} />
          )}
        </Card.Body>
      </Card>

    
    </div>
  );
}

