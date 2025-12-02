'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Bell, MoreVertical, MessageCircle } from 'lucide-react';
import moment from 'moment';
import { GET_ORDER_DETAILS } from '../../../../graphql/queries';
import { CenteredLoader } from 'apps/buyer/components';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import RFQStatusTracker from 'apps/buyer/components/rfq-components/rfq-status-tracker';
import {
  QuoteCard,
  QuoteCardData,
} from 'apps/buyer/components/new-rfq/quote-card';
import { OrderOverview } from 'apps/buyer/components/active-order';
import { useMemo } from 'react';
import styles from './page.module.css';

interface OrderDetailsPageProps {
  params: { id: string };
}

// Format amount without dollar sign since we add currency prefix
const formatAmount = (amount: number): string => {
  if (!amount) return '0.00';
  if (Number.isInteger(amount)) return amount.toString();
  return amount.toFixed(2);
};

// Map order data to QuoteCardData format - moved outside component
const mapToQuoteCardData = (order: any): QuoteCardData | null => {
  if (!order) return null;

  // Format address from pickupAddress or deliveryAddress
  let address = 'N/A';
  if (order.pickupAddress) {
    const addr = order.pickupAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  } else if (order.deliveryAddress) {
    const addr = order.deliveryAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }

  // Get vendor information
  const vendor = order.seller || order.ppd || order.transx;

  return {
    id: order.id || '',
    productName: order.item?.name || order.productName || 'N/A',
    productId: order.item?.id || order.id || '',
    productImage: order.item?.image || '',
    sellerName: vendor?.businessName || 'N/A',
    sellerImage: vendor?.image || '',
    isVerified: false, // This would come from vendor data
    rating: 4.7, // This would come from vendor/order data
    address: address,
    farmName: vendor?.farmName || order.farmName || '',
    aiMatch: 80, // This could be calculated or come from API
    estimatedDays: order.pickupDate
      ? moment(order.pickupDate).diff(moment(order.createdAt), 'days')
      : 5,
    productQuotePrice: order.item?.price || order.subTotal || 0,
    overallInvoiceAmount: order.total || 0,
    currency: order.currency || '$',
    hsCode: order.item?.HSNCode || 'N/A',
    category: order.categoryName || order.item?.categoryName || 'N/A',
    subCategory: order.subcategoryName || order.item?.subCategoryName || 'N/A',
    isHighlighted: false,
    isSelectedForPayment: false,
    quotationDate: order.createdAt || order.quoteCreatedAt || '',
  };
};

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const router = useRouter();
  const [orderData, setOrderData] = useState<any>(null);
  const orderId = params.id;

  const { data, loading } = useQuery(GET_ORDER_DETAILS, {
    variables: {
      getOrderId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (data?.getOrder?.data) {
      setOrderData(data.getOrder.data);
    }
  }, [data]);

  // Map to QuoteCardData - MUST be called before any conditional returns
  const quoteCardData = useMemo(() => {
    if (!orderData) return null;
    return mapToQuoteCardData(orderData);
  }, [orderData]);

  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.ppdPo?.poId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';

  // Calculate items ready (this would come from API in real scenario)
  const totalItems = orderData?.subOrders?.length || 1;
  const readyItems =
    orderData?.subOrders?.filter(
      (sub: any) =>
        sub.orderStatus === 'READY_FOR_PICKUP_BUYER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_PPD'
    ).length || totalItems;

  // Now safe to do conditional returns after all hooks
  if (loading && !orderData) {
    return (
      <div className={styles.container}>
        <CenteredLoader />
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>Order not found</div>
      </div>
    );
  }

  // Prepare RFQ data for RFQDetailsSection
  const rfqData = {
    id: orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || orderData.id,
    productName: orderData.item?.name || orderData.productName || 'N/A',
    createdAt: orderData.createdAt,
    quantity: orderData.item?.quantity,
    unit: orderData.item?.unit,
    integrityTracker: orderData.integrityTracker || false,
    additionalNotes: orderData.notes,
  };

  const quoteData = {
    id: orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || 'N/A',
    productName: orderData.item?.name || orderData.productName,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    overallPrice: orderData.total,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    additionalNotes: orderData.notes,
    pickUpAddress: orderData.pickupAddress,
    packageDimensions: orderData.packageDimensions
      ? orderData.packageDimensions
      : undefined,
    trackerData: orderData.trackerData,
  };

  // Get vendor information
  const vendor = orderData.seller || orderData.ppd || orderData.transx;

  // Payment information
  const paymentMethod = orderData.paymentMethod || 'Credit/debit card';
  const currency = orderData.currency || 'USD';

  const paymentStatus =
    orderData.orderStatus === 'PAYMENT_INITIATED' ||
    orderData.orderStatus === 'PAYMENT_VERIFIED'
      ? 'Paid'
      : 'Pending';

  // Payment date - use updatedAt if payment was made, otherwise createdAt
  const paymentDate = orderData.updatedAt || orderData.createdAt;

  // Check if status is Processing
  const isProcessingStatus =
    orderData.orderStatus === 'OPEN' ||
    orderData.orderStatus === 'PROCESSING';

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Header Section */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button className={styles.backButton} onClick={() => router.back()}>
              <ArrowLeft size={20} />
            </button>
            <h1 className={styles.pageTitle}>
              {orderData.item?.name || orderData.productName || 'Order Details'}
            </h1>
          </div>
        </header>

        {/* Status Tabs */}
        <div className={styles.statusTabs}>
          <button className={`${styles.tab} ${styles.tabActive}`}>
            Active
          </button>
          <button className={styles.tab}>Open RFQ</button>
          <button className={styles.tab}>For Seller</button>
        </div>

        {/* Choose Next Step Section */}
        <div className={styles.workflowSection}>
          <div className={styles.workflowHeader}>
            <h2 className={styles.sectionTitle}>Choose next Step</h2>
            <div className={styles.currentOwner}>
              <span>Current Owner - You</span>
            </div>
          </div>

          {/* RFQ Status Tracker */}
          <RFQStatusTracker
            currentStatus={orderData.orderStatus}
            orderId={orderData.id}
            rfqType={rfqType}
            poId={poId}
            onPostSecondaryMarket={() => {
              window.location.href = '/app/secondary-market';
            }}
            onStatusUpdate={() => {
              // Refetch order details if needed
            }}
          />

          {/* Show items ready section only when status is Processing */}
          {isProcessingStatus && (
            <div className={styles.itemsReadyRow}>
              <div className={styles.itemsReady}>
                <span>
                  {readyItems} of {totalItems} Items Ready for Delivery
                </span>
              </div>
              <div className={styles.actionButtons}>
                <button className={styles.primaryButton}>
                  Arrange Transport
                </button>
                <button className={styles.secondaryButton}>
                  + Create New RFQ
                </button>
                <button className={styles.confirmButton}>Confirm</button>
              </div>
            </div>
          )}
        </div>

        {/* PO/RFQ Listings */}

        {isProcessingStatus && (
          <div className={styles.poRfqSection}>
            <div className={styles.poRfqCard}>
              <div className={styles.poRfqHeader}>
                <h3 className={styles.poRfqTitle}>
                  PO{orderData.id?.slice(-12)} -{' '}
                  {orderData.item?.name || 'Product'}
                </h3>
                <button className={styles.disconnectButton}>Disconnect</button>
              </div>
              <p className={styles.poRfqDescription}>
                I am looking for a vendor who can handle packaging work. Please
                find the attached document.
              </p>
              <div className={styles.poRfqTags}>
                <span className={styles.tag}>
                  For Seller {vendor?.businessName || 'Food Chain'}
                </span>
                <span className={`${styles.tag} ${styles.tagActive}`}>
                  Active
                </span>
                <span className={styles.tag}>29 Viewed</span>
                <span className={styles.tag}>02 Replies</span>
                <span className={styles.tag}>02 New Quotations</span>
              </div>
            </div>
            <div className={styles.viewAllLink}>
              <a href="/app/active-order">View All PO and RFQs</a>
            </div>
          </div>
        )}

        {/* Quote Card */}
        {quoteCardData && (
          <div className={styles.quoteCardWrapper}>
            <QuoteCard
              quote={quoteCardData}
              handlequoteclick={(quote: any) => {
                // Handle quote click if needed
              }}
              onPayClick={() => {
                // Handle pay click if needed
              }}
              showpay={false}
            />
          </div>
        )}

        {/* Order Overview Section */}
        <OrderOverview orderData={orderData} />

        {/* RFQ Details Section */}
        <div className={styles.rfqDetailsWrapper}>
          <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
        </div>

     
      </div>
    </div>
  );
}
