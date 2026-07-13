'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { SkeletonBone, PageHeaderSkeleton, DetailCardSkeleton } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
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
import {
  type DocumentItem,
  type PurchaseOrderEntry,
  type PaymentReceiptEntry,
  mapOrderToDetails,
  buildTimelineSteps,
  buildDocumentItems,
  formatDate,
} from './transaction-config';

// ============================================================================
// Component
// ============================================================================

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function PPDTransactionDetailPage({ params }: Props) {
  const router = useRouter();
  const [downloadingIndex, setDownloadingIndex] = useState(-1);

  const [generateInvoicePDF] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(GET_DOWNLOAD_PO);

  // Transaction query
  const { data: transactionData, loading: transactionLoader } = useQuery(
    GET_TRANSACTION_DETAIL,
    { variables: { transactionId: params.id } }
  );

  const transactionDetail = transactionData?.getTransactionById?.items;
  const orderId = transactionDetail?.orderId;

  // Order history query
  const { data: orderHistoryData } = useQuery(VIEW_RFQ_ORDER_HISTORY, {
    variables: { viewOrderHistoryId: orderId },
    skip: !orderId,
  });

  const orderHistory = orderHistoryData?.viewOrderHistory?.data;

  // Documents query
  const { data: documentsData } = useQuery(GET_ORDER_DOCUMENTS_LIST, {
    variables: { mainOrderId: orderId },
    skip: !orderId,
  });

  // ============================================================================
  // Memoized derived state
  // ============================================================================

  const mappedOrder = useMemo(() => {
    if (!orderHistory || !transactionDetail) return null;
    return mapOrderToDetails(orderHistory, transactionDetail);
  }, [orderHistory, transactionDetail]);

  const { filteredPurchaseOrders, filteredPaymentReceipts } = useMemo(() => {
    const purchaseOrders = (documentsData?.getOrderDocumentsList
      ?.purchaseOrders ?? []) as PurchaseOrderEntry[];
    const paymentReceipts = (documentsData?.getOrderDocumentsList
      ?.paymentReceipts ?? []) as PaymentReceiptEntry[];

    return {
      filteredPurchaseOrders: purchaseOrders.filter(
        (po) => po.poType === 'Ppd' && po.poId === orderId
      ),
      filteredPaymentReceipts: paymentReceipts.filter(
        (pr) => pr.poType === 'Ppd' && pr.orderId === orderId
      ),
    };
  }, [documentsData, orderId]);

  const timelineSteps = useMemo(
    () =>
      buildTimelineSteps(
        transactionDetail?.changeLog ?? [],
        transactionDetail?.transactionStatus
      ),
    [transactionDetail?.changeLog, transactionDetail?.transactionStatus]
  );

  const documents = useMemo<DocumentItem[]>(
    () => buildDocumentItems(filteredPurchaseOrders, filteredPaymentReceipts),
    [filteredPurchaseOrders, filteredPaymentReceipts]
  );

  // ============================================================================
  // Handlers
  // ============================================================================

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
    } finally {
      setDownloadingIndex(-1);
    }
  };

  const handleRaiseDispute = () => {
    router.push('/app/disputes?openModal=true');
  };

  const handleMessageVendor = () => {
    const buyerId = orderHistory?.buyerId ?? orderHistory?.buyer?.id;

    if (!buyerId) {
      toast.error('Vendor information is not available');
      return;
    }

    // Consumed by the ppd message page to auto-open/create the chat.
    const mDetails = {
      name: orderHistory?.buyer?.fullName ?? 'Buyer',
      image: orderHistory?.buyer?.image ?? null,
      buyerId,
    };

    localStorage.setItem('mDetails', JSON.stringify(mDetails));
    window.location.href = '/app/message';
  };

  const handleViewProfile = () => {
    toast.error('Vendor profile is not available');
  };

  // ============================================================================
  // Render
  // ============================================================================

  if (transactionLoader) {
    return (
      <div className={styles.pageWrapper}>
        <PageHeaderSkeleton showBack badges={0} actions={[]} />
        <div style={{ display: 'flex', gap: 12, margin: '20px 0' }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}
            >
              <SkeletonBone width={32} circle />
              {i < 3 && <SkeletonBone width="100%" height={3} radius={2} />}
            </div>
          ))}
        </div>
        <div className={styles.mainContent}>
          <div className={styles.leftColumn}>
            <DetailCardSkeleton rows={6} />
          </div>
          <div className={styles.rightColumn}>
            <DetailCardSkeleton rows={3} showAddresses={false} />
            <DetailCardSkeleton rows={3} showAddresses={false} />
          </div>
        </div>
        <div style={{ marginTop: 20 }}>
          <DetailCardSkeleton rows={2} showAddresses={false} />
        </div>
      </div>
    );
  }

  return (
    <>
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
                PO ID: {transactionDetail?.orderId ?? 'N/A'}
              </span>
            </span>
          </button>
        </header>

        <StatusTimeline steps={timelineSteps} />

        <div className={styles.mainContent}>
          <div className={styles.leftColumn}>
            {mappedOrder ? <OrderOverviewCard {...mappedOrder} /> : null}
          </div>

          <div className={styles.rightColumn}>
            <ActionsPanel
              onRaiseDispute={handleRaiseDispute}
              onMessageVendor={handleMessageVendor}
              onViewProfile={handleViewProfile}
            />
            <TransactionInfoPanel
              transactionId={
                transactionDetail?.id ?? transactionDetail?.referenceId ?? 'N/A'
              }
              poId={transactionDetail?.orderId ?? 'N/A'}
              date={formatDate(transactionDetail?.createdAt, 'MMM D, YYYY')}
              totalPaid={Number(transactionDetail?.amount) ?? 0}
            />
          </div>
        </div>

        <DocumentsSection
          documents={documents}
          onDownloadDocument={handleDownloadDocument}
          isDownloading={downloadingIndex >= 0}
          downloadingIndex={downloadingIndex}
        />
      </div>
    </>
  );
}
