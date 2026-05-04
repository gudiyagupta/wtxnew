'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import {
  StatusTimeline,
  OrderOverviewCard,
  ActionsPanel,
  TransactionInfoPanel,
  DocumentsSection,
} from '@wtx/shared/ui';
import {
  GET_TRANSACTION_DETAIL,
  GET_ORDER_DOCUMENTS_LIST,
  VIEW_RFQ_ORDER_HISTORY,
  GET_DOWNLOAD_PO,
  GENERATE_INVOICE_PDF,
} from 'apps/ppd/graphql/queries';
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

  const [generateInvoicePDF] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(GET_DOWNLOAD_PO);

  const { data, loading: transactionLoader } = useQuery(
    GET_TRANSACTION_DETAIL,
    {
      variables: {
        transactionId: TransactionId,
      },
    }
  );

  const transactionDetail = data?.getTransactionById?.items;

  const orderId = transactionDetail?.orderId;

  const { data: orderHistoryData } = useQuery(VIEW_RFQ_ORDER_HISTORY, {
    variables: {
      viewOrderHistoryId: orderId,
    },
    skip: !orderId,
  });

  const orderHistory = orderHistoryData?.viewOrderHistory?.data;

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

  // Filter for PPD documents only - poType === 'Ppd' and matching orderId
  const filteredPurchaseOrders = allPurchaseOrders.filter(
    (po) => po.poType === 'Ppd' && po.poId === orderId
  );

  const filteredPaymentReceipts = allPaymentReceipts.filter(
    (pr) => pr.poType === 'Ppd' && pr.orderId === orderId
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
  const transactionStatus = transactionDetail?.transactionStatus;
  const timelineSteps = [
    {
      label: 'Payment Initiated',
      date: transactionDetail?.createdAt
        ? moment(transactionDetail.createdAt).format('MMM D, h:mm A')
        : undefined,
      completed: ['IN_ESCROW', 'PAID', 'PROCESSING', 'REFUNDED'].includes(transactionStatus),
      active: transactionStatus === 'INITIATED' || transactionStatus === 'PENDING',
    },
    {
      label: 'In Escrow',
      date: transactionDetail?.updatedAt
        ? moment(transactionDetail.updatedAt).format('MMM D, h:mm A')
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

  // Build filtered documents from API (PPD only)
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
                PO ID: {transactionDetail?.orderId || 'N/A'}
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
              title={orderHistory?.productData?.productName || 'Seafood Bulk Order'}
              category={orderHistory?.categoryName ? `${orderHistory.categoryName}${orderHistory.subcategoryName ? ` - ${orderHistory.subcategoryName}` : ''}` : undefined}
              rating={0}
              buyerId={orderHistory?.buyerId}
              vendorName={orderHistory?.seller?.businessName || 'N/A'}
              isVendorVerified={false}
              transactionId={transactionDetail?.referenceId || 'N/A'}
              poId={transactionDetail?.orderId || 'N/A'}
              transactionDate={
                transactionDetail?.createdAt
                  ? moment(transactionDetail.createdAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              paymentConfirmedDate={
                transactionDetail?.paymentConfirmedAt
                  ? moment(transactionDetail.paymentConfirmedAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              escrowReleaseDate={
                transactionDetail?.escrowAutoReleaseDate
                  ? moment(transactionDetail.escrowAutoReleaseDate).format('MMM D, YYYY')
                  : undefined
              }
              productQuotePrice={orderHistory?.subTotal || transactionDetail?.amount || 0}
              totalEstimatedValue={orderHistory?.deliveryTotal || transactionDetail?.amount || 0}
              paymentStatus={`Full payment (USD ${(transactionDetail?.amount || 0).toFixed(2)}), via ${transactionDetail?.paymentBy || 'PayX'}`}
              itemSubtotal={orderHistory?.subTotal || transactionDetail?.amount || 0}
              platformFee={transactionDetail?.fees || 0}
              trackerFee={undefined}
              subTotal={orderHistory?.deliveryTotal || transactionDetail?.amount || 0}
              total={transactionDetail?.amount || 0}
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
              transactionId={transactionDetail?.referenceId || 'N/A'}
              poId={transactionDetail?.orderId || 'N/A'}
              date={
                transactionDetail?.createdAt
                  ? moment(transactionDetail.createdAt).format('MMM D, YYYY')
                  : undefined
              }
              totalPaid={transactionDetail?.amount || 0}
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