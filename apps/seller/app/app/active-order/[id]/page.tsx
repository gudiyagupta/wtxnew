'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import moment from 'moment';
import { GET_ORDER_DETAIL } from 'apps/seller/graphql/queries/order';
import CenteredLoader from 'apps/seller/components/spinner/CenteredLoader';
import OrderOverview from 'apps/seller/components/active-order/order-overview';
import RFQDetailsSection from 'apps/seller/components/rfq-components/rfq-details-section';
import RFQStatusTracker from 'apps/seller/components/rfq-components/rfq-status-tracker';
import TrackerInformation from 'apps/seller/components/active-order/tracker-information';
import styles from './page.module.css';
import RfqDetailsCard from '../../../../components/active-order/rfq-details-card';

interface OrderDetailsPageProps {
  params: { id: string };
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const router = useRouter();
  const [orderData, setOrderData] = useState<any>(null);
  const orderId = params.id;

  const { data, loading } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      orderId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (data?.getOrderDetailsById?.data) {
      setOrderData(data.getOrderDetailsById.data);
    }
  }, [data]);

  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.ppdPo?.poId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';

  // Calculate items ready (this would come from API in real scenario)
  const childOrders = orderData?.childOrder
    ? Array.isArray(orderData.childOrder)
      ? orderData.childOrder
      : [orderData.childOrder]
    : [];
  const totalItems = childOrders.length || 1;
  const readyItems =
    childOrders.filter(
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
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    estimateTime: orderData.pickupDate
    ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
    : undefined,
    buyerName: orderData.buyer?.name || orderData.buyer?.businessName || 'N/A',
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

          {/* Tracker Information */}

          {/* Show items ready section only when status is Processing */}
        </div>
        {/* <TrackerInformation /> */}
        <RfqDetailsCard rfqDetails ={rfqData}  />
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
