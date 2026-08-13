'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { SkeletonBone, DetailCardSkeleton } from '@wtx/shared/ui';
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
  GET_TRANSACTIONS_DETAIL,
  GET_ORDER_DETAILS,
  GET_ORDER_DOCUMENTS_LIST,
  GENERATE_INVOICE_PDF,
  GET_DOWNLOAD_PO,
} from 'apps/buyer/graphql/queries';
import BuyerProfileModal from 'apps/buyer/components/new-rfq/BuyerProfileModal';
import styles from './transaction-detail.module.css';
import {
  type DocumentItem,
  type PoType,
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

export default function TransactionDetailPage({ params }: Props) {
  const router = useRouter();
  const [downloadingIndex, setDownloadingIndex] = useState(-1);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string>('');
  const [profileUserType, setProfileUserType] = useState<string>('seller');

  const [generateInvoicePDF] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(GET_DOWNLOAD_PO);

  // Transaction query
  const { data: transactionData, loading: transactionLoader } = useQuery(
    GET_TRANSACTIONS_DETAIL,
    { variables: { transactionId: params.id } }
  );

  const transactionDetail = transactionData?.getTransactionById?.items;
  const orderId = transactionDetail?.orderId;

  // Order details query
  const { data: orderDetailsData } = useQuery(GET_ORDER_DETAILS, {
    variables: { getOrderId: orderId },
    skip: !orderId,
  });

  const orderDetails = orderDetailsData?.getOrder?.data;
  const poType = (orderDetails?.poType ?? 'Seller') as PoType;

  // Documents query
  const { data: documentsData } = useQuery(GET_ORDER_DOCUMENTS_LIST, {
    variables: { mainOrderId: orderId },
    skip: !orderId,
  });

  // ============================================================================
  // Memoized derived state
  // ============================================================================

  const mappedOrder = useMemo(() => {
    if (!orderDetails || !transactionDetail) return null;
    return mapOrderToDetails(orderDetails, transactionDetail, poType);
  }, [orderDetails, transactionDetail, poType]);

  const { filteredPurchaseOrders, filteredPaymentReceipts } = useMemo(() => {
    const purchaseOrders = (documentsData?.getOrderDocumentsList
      ?.purchaseOrders ?? []) as PurchaseOrderEntry[];
    const paymentReceipts = (documentsData?.getOrderDocumentsList
      ?.paymentReceipts ?? []) as PaymentReceiptEntry[];

    return {
      filteredPurchaseOrders: purchaseOrders.filter(
        (po) => po.poId === orderId
      ),
      filteredPaymentReceipts: paymentReceipts.filter(
        (pr) => pr.orderId === orderId
      ),
    };
  }, [documentsData, orderId]);

  const timelineSteps = useMemo(
    () => buildTimelineSteps(transactionDetail?.transactionStatus),
    [transactionDetail?.changeLog]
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
    const vendor =
      poType === 'Ppd'
        ? orderDetails?.ppd
        : poType === 'Transx'
          ? orderDetails?.transx
          : orderDetails?.seller;

    const idField =
      poType === 'Ppd'
        ? 'ppdId'
        : poType === 'Transx'
          ? 'transxId'
          : 'sellerId';

    // id comes from the root-level scalar (ppdId/transxId/sellerId), not the
    // vendor sub-object — the SellerOrder type has no id/image fields.
    const vendorId = orderDetails?.[idField];

    if (!vendorId) {
      toast.error('Vendor information is not available');
      return;
    }

    // image also comes from the root-level scalar; seller image is not available.
    const vendorImage =
      poType === 'Ppd'
        ? orderDetails?.ppdImage
        : poType === 'Transx'
          ? orderDetails?.transxImage
          : null;

    // Consumed by the buyer message page to auto-open/create the chat.
    const mDetails: Record<string, string | null> = {
      name: vendor?.businessName ?? 'Vendor',
      image: vendorImage ?? null,
      [idField]: vendorId,
    };

    localStorage.setItem('mDetails', JSON.stringify(mDetails));
    window.location.href = '/app/message';
  };

  const handleViewProfile = () => {
    // Mirrors handleMessageVendor's poType branching — the counterpart on this
    // order can be a seller, a PPD or a TransX vendor.
    const idField =
      poType === 'Ppd'
        ? 'ppdId'
        : poType === 'Transx'
          ? 'transxId'
          : 'sellerId';

    const vendorId = orderDetails?.[idField];

    if (!vendorId) {
      toast.error('Vendor profile is not available');
      return;
    }

    const vendorType =
      poType === 'Ppd' ? 'ppd' : poType === 'Transx' ? 'transx' : 'seller';

    setProfileUserId(vendorId);
    setProfileUserType(vendorType);
    setIsProfileModalOpen(true);
  };

  // ============================================================================
  // Render
  // ============================================================================

  if (transactionLoader) {
    return (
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
                <SkeletonBone width={120} height={13} />
              </span>
            </span>
          </button>
        </header>

        {/* Status timeline placeholder */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '20px 0' }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{ display: 'flex', alignItems: 'center', flex: i < 3 ? 1 : '0 0 auto' }}
            >
              <SkeletonBone width={36} circle />
              {i < 3 && (
                <SkeletonBone
                  height={4}
                  radius={2}
                  style={{ flex: 1, marginLeft: 12, marginRight: 12 }}
                />
              )}
            </div>
          ))}
        </div>

        <div className={styles.mainContent}>
          <div className={styles.leftColumn}>
            <DetailCardSkeleton rows={6} showAddresses={false} />
          </div>
          <div className={styles.rightColumn}>
            <DetailCardSkeleton rows={3} showAddresses={false} />
            <DetailCardSkeleton rows={4} showAddresses={false} />
          </div>
        </div>

        <DetailCardSkeleton rows={2} showAddresses={false} />
      </div>
    );
  }

  return (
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
            {mappedOrder && <OrderOverviewCard {...mappedOrder} />}
          </div>

          <div className={styles.rightColumn}>
            <ActionsPanel
              onRaiseDispute={handleRaiseDispute}
              onMessageVendor={handleMessageVendor}
              onViewProfile={handleViewProfile}
              messageRecipientName={
                mappedOrder?.vendorName && mappedOrder.vendorName !== 'N/A'
                  ? mappedOrder.vendorName
                  : undefined
              }
            />
            <TransactionInfoPanel
              transactionId={transactionDetail?.id ?? 'N/A'}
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

        {/* Vendor Profile Modal */}
        {isProfileModalOpen && profileUserId && (
          <BuyerProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            userId={profileUserId}
            userType={profileUserType}
          />
        )}
      </div>
  );
}
