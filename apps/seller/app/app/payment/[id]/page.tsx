'use client';

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { toast } from 'react-hot-toast';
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
import { useMessageSocketHook, SOCKET_MESSAGE_EVENTS } from 'apps/seller/utils';
import BuyerProfileModal from 'apps/seller/components/new-rfq/BuyerProfileModal';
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

export default function SellerPaymentDetailPage({ params }: Props) {
  const router = useRouter();
  const Messagesocket = useMessageSocketHook();
  const [downloadingIndex, setDownloadingIndex] = useState(-1);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileBuyerId, setProfileBuyerId] = useState<string>('');

  const sellerID = Cookies.get('userId') || '';

  const [generateInvoicePDF] = useMutation(GENERATE_INVOICE_PDF);
  const [downloadPo] = useLazyQuery(DOWNLOAD_PO);

  // Payment query
  const { data: paymentData, loading: transactionLoader } = useQuery(
    GET_PAYMENT_DETAILS_BY_ID,
    { variables: { sellerId: sellerID, paymentId: params.id } }
  );

  const paymentDetail = paymentData?.getPaymentDetailsById?.data?.[0]?.payment;
  const orderId = paymentDetail?.orderNumber;

  // Order details query
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: { orderId: orderId },
    skip: !orderId,
  });

  const orderDetail = orderDetailData?.getOrderDetailsById?.data;

  // Documents query
  const { data: documentsData } = useQuery(GET_ORDER_DOCUMENTS_LIST, {
    variables: { mainOrderId: orderId },
    skip: !orderId,
  });

  // ============================================================================
  // Memoized derived state
  // ============================================================================

  const mappedOrder = useMemo(() => {
    if (!orderDetail || !paymentDetail) return null;
    return mapOrderToDetails(orderDetail, paymentDetail);
  }, [orderDetail, paymentDetail]);

  const { filteredPurchaseOrders, filteredPaymentReceipts } = useMemo(() => {
    const purchaseOrders = (documentsData?.getOrderDocumentsList
      ?.purchaseOrders ?? []) as PurchaseOrderEntry[];
    const paymentReceipts = (documentsData?.getOrderDocumentsList
      ?.paymentReceipts ?? []) as PaymentReceiptEntry[];

    return {
      filteredPurchaseOrders: purchaseOrders.filter(
        (po) => po.poType === 'Seller' && po.poId === orderId
      ),
      filteredPaymentReceipts: paymentReceipts.filter(
        (pr) => pr.poType === 'Seller' && pr.orderId === orderId
      ),
    };
  }, [documentsData, orderId]);

  const timelineSteps = useMemo(
    () => buildTimelineSteps(paymentDetail?.transactionStatus),
    [paymentDetail?.transactionStatus]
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
    const buyerId = orderDetail?.buyer?.id ?? orderDetail?.buyerId;

    if (!buyerId) {
      toast.error('Vendor information is not available');
      return;
    }

    const buyerName =
      orderDetail?.buyer?.fullName ??
      orderDetail?.buyer?.businessName ??
      'Buyer';
    const buyerImage = orderDetail?.buyer?.image ?? null;

    // Consumed by the seller message page to auto-open the chat. Handing over
    // the created chat (rather than only the buyer id) is what lets the message
    // page match it in the chat list and open it directly; without it a buyer
    // with no prior conversation just lands on the chat list.
    const openMessagePage = (createdChat?: any) => {
      const mDetails = createdChat
        ? {
            ...createdChat,
            receiverUser: {
              ...createdChat.receiverUser,
              fullName: buyerName,
              image: buyerImage ?? createdChat.receiverUser?.image,
            },
          }
        : { name: buyerName, image: buyerImage, buyerId };

      localStorage.setItem('mDetails', JSON.stringify(mDetails));
      window.location.href = '/app/message';
    };

    // Socket not up yet — fall back to handing over the buyer alone.
    if (!Messagesocket) {
      openMessagePage();
      return;
    }

    // createChat returns the existing conversation when there already is one,
    // so this covers both the "has chatted before" and "first chat" cases.
    const successHandler = (data: any) => {
      cleanupChatListeners();
      openMessagePage(data?.success && data?.data ? data.data : undefined);
    };

    const errorHandler = (err: any) => {
      console.error('[handleMessageVendor] Received error:', err);
      cleanupChatListeners();
      openMessagePage();
    };

    function cleanupChatListeners() {
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
    }

    Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
    Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, {
      sellerId: sellerID,
      buyerId,
    });
  };

  const handleViewProfile = () => {
    // Same id resolution as handleMessageVendor — on a seller order the
    // counterpart is always the buyer.
    const buyerId = orderDetail?.buyer?.id ?? orderDetail?.buyerId;

    if (!buyerId) {
      toast.error('Vendor profile is not available');
      return;
    }

    setProfileBuyerId(buyerId);
    setIsProfileModalOpen(true);
  };

  // ============================================================================
  // Render
  // ============================================================================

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
              <span className={styles.poId}>PO ID: {orderId ?? 'N/A'}</span>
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
              messageRecipientName={
                mappedOrder?.buyerName && mappedOrder.buyerName !== 'N/A'
                  ? mappedOrder.buyerName
                  : undefined
              }
            />
            <TransactionInfoPanel
              transactionId={
                paymentDetail?.referenceId ?? paymentDetail?.id ?? 'N/A'
              }
              poId={orderId ?? 'N/A'}
              date={formatDate(paymentDetail?.createdAt, 'MMM D, YYYY')}
              totalPaid={Number(paymentDetail?.amount) ?? 0}
            />
          </div>
        </div>

        <DocumentsSection
          documents={documents}
          onDownloadDocument={handleDownloadDocument}
          isDownloading={downloadingIndex >= 0}
          downloadingIndex={downloadingIndex}
        />

        {/* Buyer Profile Modal */}
        {isProfileModalOpen && profileBuyerId && (
          <BuyerProfileModal
            isOpen={isProfileModalOpen}
            onClose={() => setIsProfileModalOpen(false)}
            buyerId={profileBuyerId}
            userType="buyer"
          />
        )}
      </div>
    </Spinner>
  );
}
