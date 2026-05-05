'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import Cookies from 'js-cookie';
import {
  StatusTimeline,
  OrderOverviewCard,
  ActionsPanel,
  TransactionInfoPanel,
  DocumentsSection,
} from '@wtx/shared/ui';
import {
  GET_PAYMENT_DETAILS_BY_ID,
  GENERATE_INVOICE_PDF,
  DOWNLOAD_PO,
} from 'apps/seller/graphql/queries/payment';
import { GET_ORDER_DETAIL } from 'apps/seller/graphql/queries/order';
import { GET_ORDER_DOCUMENTS_LIST } from 'apps/seller/graphql/queries/order-documents';
import styles from './transaction-detail.module.css';

interface DocumentItem {
  type: 'invoice' | 'purchase-order' | 'receipt';
  name: string;
  date?: string;
  metadata?: string;
  poId?: string;
  orderId?: string;
  paymentId?: string;
}

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const router = useRouter();
  const TransactionId = params.id;
  const [downloadingIndex, setDownloadingIndex] = useState<number>(-1);

  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
  const sellerID = getUserId();

  const [generateInvoicePDF] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(DOWNLOAD_PO);

  const { data: paymentData, loading: transactionLoader } = useQuery(
    GET_PAYMENT_DETAILS_BY_ID,
    {
      variables: {
        sellerId: sellerID,
        paymentId: TransactionId,
      },
    }
  );

  const paymentDetail = paymentData?.getPaymentDetailsById?.data?.[0]?.payment;  
  const orderId = paymentDetail?.orderNumber;
  
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      orderId: orderId,
    },
    skip: !orderId,
  });
  
  const buyerData = orderDetailData?.getOrderDetailsById?.data?.buyer;
  const orderDetail = orderDetailData?.getOrderDetailsById?.data;

  const { data: documentsData } = useQuery(GET_ORDER_DOCUMENTS_LIST, {
    variables: {
      mainOrderId: orderId,
    },
    skip: !orderId,
  });

  const allPurchaseOrders: Array<{
    poId: string;
    displayId?: string;
    createdAt?: string;
    poType: string;
    orderId: string;
  }> = documentsData?.getOrderDocumentsList?.purchaseOrders || [];

  const allPaymentReceipts: Array<{
    paymentId: string;
    displayId?: string;
    createdAt?: string;
    poType: string;
    orderId: string;
    amount?: number;
  }> = documentsData?.getOrderDocumentsList?.paymentReceipts || [];

  // Filter for Seller documents only - poType === 'Seller' and matching orderId
  const filteredPurchaseOrders = allPurchaseOrders.filter(
    (po) => po.poType === 'Seller' && po.poId === orderId
  );

  const filteredPaymentReceipts = allPaymentReceipts.filter(
    (pr) => pr.poType === 'Seller' && pr.orderId === orderId
  );

  const handleDownloadDocument = async (doc: DocumentItem, index: number) => {
    setDownloadingIndex(index);
    try {
      if (doc.type === 'purchase-order' && doc.poId) {
        const { data: poData } = await downloadPo({
          variables: { poId: doc.poId },
        });
        if (poData?.downloadPo?.pdfUrl) {
          window.open(poData.downloadPo.pdfUrl, '_blank');
        }
      } else if (doc.type === 'receipt' && doc.orderId) {
        const { data: receiptData } = await generateInvoicePDF({
          variables: { orderId: doc.orderId },
        });
        if (receiptData?.generateInvoicePDF?.invoiceUrl) {
          window.open(receiptData.generateInvoicePDF.invoiceUrl, '_blank');
        }
      }
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setDownloadingIndex(-1);
    }
  };

  // Build timeline steps
  const transactionStatus = paymentDetail?.transactionStatus;
  const timelineSteps = [
    {
      label: 'Payment Initiated',
      date: paymentDetail?.createdAt
        ? moment(paymentDetail.createdAt).format('MMM D, h:mm A')
        : undefined,
      completed: ['IN_ESCROW', 'PAID', 'PROCESSING', 'REFUNDED'].includes(transactionStatus),
      active: transactionStatus === 'INITIATED' || transactionStatus === 'PENDING',
    },
    {
      label: 'In Escrow',
      date: paymentDetail?.updatedAt
        ? moment(paymentDetail.updatedAt).format('MMM D, h:mm A')
        : undefined,
      completed: ['PAID', 'PROCESSING', 'REFUNDED'].includes(transactionStatus),
      active: transactionStatus === 'IN_ESCROW' || transactionStatus === 'PROCESSING',
    },
    {
      label: 'Paid',
      date: 'Pending release',
      completed: transactionStatus === 'PAID',
      active: ['IN_ESCROW', 'PROCESSING'].includes(transactionStatus) && transactionStatus !== 'PAID',
    },
  ];

  // Build filtered documents from API (Seller only)
  const documents: DocumentItem[] = [
    ...filteredPurchaseOrders.map((po) => ({
      type: 'purchase-order' as const,
      name: 'Purchase Order',
      date: po.createdAt ? moment(po.createdAt).format('MMM D, YYYY') : undefined,
      metadata: `PDF · ${po.displayId || po.poId}`,
      poId: po.poId,
      orderId: po.orderId,
    })),
    ...filteredPaymentReceipts.map((pr) => ({
      type: 'receipt' as const,
      name: 'Payment Receipt',
      date: pr.createdAt ? moment(pr.createdAt).format('MMM D, h:mm A') : undefined,
      metadata: `PDF · ${pr.createdAt ? moment(pr.createdAt).format('MMM D, h:mm A') : 'N/A'}`,
      orderId: pr.orderId,
      paymentId: pr.paymentId,
    })),
  ];

  return (
    <Spinner show={transactionLoader}>
      <div className={styles.pageWrapper}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
          >
            <span className={styles.backIcon} aria-hidden="true">
              ←
            </span>
            <span className={styles.headerText}>
              Transaction Detail
              <span className={styles.poId}>
                PO ID: {orderId || 'N/A'}
              </span>
            </span>
          </button>
        </header>

        {/* Status Timeline */}
        <StatusTimeline steps={timelineSteps} />

        {/* Main Content Grid */}
        <div className={styles.mainContent}>
          {/* Left Column - Order Overview */}
          <div className={styles.leftColumn}>
            <OrderOverviewCard
              title={orderDetail?.title || 'Order'}
              category={orderDetail?.categoryName ? `${orderDetail.categoryName}${orderDetail.subcategoryName ? ` - ${orderDetail.subcategoryName}` : ''}` : undefined}
              image={orderDetail?.item?.image}
              rating={orderDetail?.productRating || 0}
              buyerName={buyerData?.fullName || 'N/A'}
              buyerId={buyerData?.id}
              vendorName={buyerData?.businessName || buyerData?.fullName || 'N/A'}
              isVendorVerified={false}
              transactionId={paymentDetail?.referenceId || 'N/A'}
              poId={orderDetail?.id || 'N/A'}
              transactionDate={
                paymentDetail?.createdAt
                  ? moment(paymentDetail.createdAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              paymentConfirmedDate={
                paymentDetail?.paymentConfirmedAt
                  ? moment(paymentDetail.paymentConfirmedAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              escrowReleaseDate={
                paymentDetail?.escrowAutoReleaseDate
                  ? moment(paymentDetail.escrowAutoReleaseDate).format('MMM D, YYYY')
                  : undefined
              }
              productQuotePrice={Number(orderDetail?.subTotal || paymentDetail?.amount || 0)}
              totalEstimatedValue={Number(orderDetail?.deliveryTotal || paymentDetail?.amount || 0)}
              paymentStatus={`Full payment (USD ${Number(paymentDetail?.amount || 0).toFixed(2)}), via ${paymentDetail?.paymentBy || 'PayX'}`}
              itemSubtotal={Number(orderDetail?.subTotal || paymentDetail?.amount || 0)}
              platformFee={Number(paymentDetail?.fees || 0)}
              trackerFee={Number(orderDetail?.trackerFee)}
              subTotal={Number(orderDetail?.deliveryTotal || paymentDetail?.amount || 0)}
              total={Number(paymentDetail?.amount || 0)}
            />
          </div>

          {/* Right Column - Actions & Info */}
          <div className={styles.rightColumn}>
            <ActionsPanel
              onRaiseDispute={() => console.log('Raise dispute clicked')}
              onMessageVendor={() => console.log('Message vendor clicked')}
              onViewProfile={() => console.log('View profile clicked')}
            />
            <TransactionInfoPanel
              transactionId={paymentDetail?.referenceId || 'N/A'}
              poId={orderId || 'N/A'}
              date={
                paymentDetail?.createdAt
                  ? moment(paymentDetail.createdAt).format('MMM D, YYYY')
                  : undefined
              }
              totalPaid={Number(paymentDetail?.amount || 0)}
            />
          </div>
        </div>

        {/* Documents Section */}
        <DocumentsSection
          documents={documents}
          onDownloadDocument={handleDownloadDocument}
          isDownloading={downloadingIndex >= 0}
          downloadingIndex={downloadingIndex}
        />
      </div>
    </Spinner>
  );
}