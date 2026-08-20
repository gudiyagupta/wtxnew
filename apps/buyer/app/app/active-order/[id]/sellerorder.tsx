'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef } from 'react';
import { useLazyQuery } from '@apollo/client';
import { ExternalLink, Printer, ChevronDown } from 'lucide-react';
import { ShipmentBadge } from 'apps/buyer/components/common/shipment-badge';
import Image from 'next/image';
import RFQStatusTracker from 'apps/buyer/components/rfq-components/rfq-status-tracker';
// import { OrderOverview } from 'apps/buyer/components/active-order';
import {
  AdditionalNotesSummaryCard,
  OrderOverview,
  TransportDetailsCard,
  PageHeader,
  Badge,
  DownloadDocumentsPopover,
  OrderUpdatesCard,
  getDsrCustodyStatus,
  canOpenDsrCustodyModal,
} from '@wtx/shared/ui';
import type { OrderUpdatesCardItem } from '@wtx/shared/ui';
import styles from './page.module.css';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import { GET_TRADE_DOCUMENTS_LIST, UPLOAD_TRADE_DOCUMENT,GET_BLOCKCHAIN_LOGS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { TradeDocumentsSection } from '@wtx/shared/ui';
import type { TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import AttachmentViewer from 'apps/buyer/components/message/attachment-viewer';
import { useOrderDocumentsSections } from 'apps/buyer/components/order-documents/useOrderDocumentsSections';
import { FedexChildTradeDocSection } from 'apps/buyer/components/order-documents/FedexChildTradeDocSection';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import NftCardPreview from 'apps/buyer/app/(todo)/nft-preview/page';
import OrderDetailModal from '../../orders/OrderDetailModal';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import BuyerDsrCustodyModal from './buyer-dsr-custody-modal';
import CancelOrderModal from 'apps/buyer/components/modal/CancelOrderModal';
import DisputeOrderModal from 'apps/buyer/components/modal/DisputeOrderModal';
import OrderCancelledBanner from 'apps/buyer/components/modal/OrderCancelledBanner';
import { BlockchainDetailsModal, type BlockchainApiLog } from '@wtx/shared/ui';

interface PaymentInfo {
  method: string;
  currency: string;
  status: string;
  date: string;
}

interface QuoteData {
  id: string;
  productName: string;
  productQuotePrice: number;
  overallPrice: number;
  estimateTime?: number;
  additionalNotes?: string;
  pickUpAddress?: any;
  packageDimensions?: any;
  trackerData?: any;
  livestockData?: any;
  livestockDetails?: any;
  isLivestockProduct?: boolean;
}

interface RFQData {
  id: string;
  productName: string;
  createdAt: string;
  quantity?: number;
  unit?: string;
  integrityTracker: boolean;
  additionalNotes?: string;
}

interface SellerOrderProps {
  orderData: any;
  connectedOrdersData?: any;
  poId?: string;
  rfqType: string;
  vendor?: any;
  paymentInfo: PaymentInfo;
  quoteData: QuoteData;
  rfqData: RFQData;
  readyItems: number;
  totalItems: number;
  ppdPoId?: string;
  router: ReturnType<typeof useRouter>;
  isProcessingStatus: boolean;
  rfqs: any[];
  rfqsLoading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedRFQ: string | null;
  isAssigning: boolean;
  handleToggleSelect: (rfqId: string) => void;
  handleAssign: () => void;
  getBoxCount: (rfq: any) => number;
  getVendorName: (rfq: any) => string;
  refetchOrderDetails: () => void;
  refetchConnectedOrders?: () => Promise<any>;
  poType: 'Transx' | 'Ppd' | 'Seller';
  orderUpdates: OrderUpdatesCardItem[];
  orderUpdatesCountLabel: string;
  orderUpdatesMarkAsSeenLabel: string;
  orderUpdatesCollapsed: boolean;
  onMarkOrderUpdatesAsSeen: () => void;
  onViewFullActivityLog: () => void;
  orderUpdatesAnimationKey: string;
  orderUpdatesCountdownDurationMs: number;
  hideWorkflowSection?: boolean;
}

function SubOrderTradeDocuments({
  orderId,
  orderStatus,
  pickupAddress,
  deliveryAddress,
  isInternational,
}: {
  orderId: string;
  orderStatus: string;
  pickupAddress?: any;
  deliveryAddress?: any;
  isInternational?: boolean;
}) {
  const [uploadMutation] = useMutation(UPLOAD_TRADE_DOCUMENT);

  const { data, refetch } = useQuery(GET_TRADE_DOCUMENTS_LIST, {
    variables: { input: { orderId } },
    skip: !orderId,
    fetchPolicy: 'cache-and-network',
  });

  const documents: TradeDocument[] = (data?.getTradeDocumentsList?.data ?? []).map(
    (doc: any): TradeDocument => ({
      id: doc.id,
      name: doc.document?.name ?? 'Unknown',
      documentType: normalizeDocType(doc.documentType ?? ''),
      uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
      uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
      uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
      url: doc.document?.url ?? '',
    })
  );

  const handleUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];
      const { data: res } = await uploadMutation({
        variables: {
          input: {
            orderId,
            documentType: payload.documentType.toUpperCase(),
            document: { id: stored.key, url: cleanUrl, name: payload.file.name, type: payload.file.type },
            notes: payload.notes || null,
            orderType: payload.orderType,
          },
        },
      });
      const success = res?.uploadTradeDocument?.success;
      const errorMsg = res?.uploadTradeDocument?.message || 'Upload failed';
      if (success) { toast.success('Document uploaded successfully'); refetch?.(); }
      else { toast.error(errorMsg); }
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const canUpload = !['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED']
    .includes(orderStatus);

  return (
    <>
      <ShipmentBadge pickupAddress={pickupAddress} deliveryAddress={deliveryAddress} />
      <TradeDocumentsSection
        orderStatus={orderStatus}
        documents={documents}
        canUpload={canUpload}
        onUpload={canUpload ? handleUpload : undefined}
        AttachmentViewer={AttachmentViewer}
        orderType="gox"
        embedded={true}
        isInternational={isInternational}
      />
    </>
  );
}

function normalizeDocType(apiType: string): string {
  const lower = (apiType ?? '').toLowerCase();
  if (lower === 'other') return 'other_customs';
  return lower;
}
function formatTradeDocDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  } catch { return iso; }
}
function formatUploadedByRole(role: string): string {
  const map: Record<string, string> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', transx: 'GoX' };
  return map[(role ?? '').toLowerCase()] ?? role ?? '';
}

function formatUploadedByName(doc: any): string {
  return (doc?.uploadedByName ?? '').trim();
}

const resolveCurrentOwnerLabel = (value?: string | null) => {
  const resolvedValue = String(value || '').trim();
  const normalizedValue = resolvedValue.replace(/[\s-]+/g, '_').toUpperCase();

  switch (normalizedValue) {
    case 'SELLER':
      return 'Seller';
    case 'PPD':
      return 'PPD';
    case 'BUYER':
      return 'Buyer';
    case 'TRANSX':
    case 'GOX':
      return 'GoX';
    case 'TRANSX_DRIVER':
      return 'GoX Driver';
    default:
      return resolvedValue || '--';
  }
};

export default function SellerOrder({
  orderData,
  connectedOrdersData,
  poId,
  rfqType,
  vendor,
  paymentInfo,
  quoteData,
  rfqData,
  readyItems,
  totalItems,
  ppdPoId,
  router,
  isProcessingStatus,
  rfqs,
  rfqsLoading,
  searchTerm,
  setSearchTerm,
  selectedRFQ,
  isAssigning,
  handleToggleSelect,
  handleAssign,
  getBoxCount,
  getVendorName,
  refetchOrderDetails,
  refetchConnectedOrders,
  poType,
  orderUpdates,
  orderUpdatesCountLabel,
  orderUpdatesMarkAsSeenLabel,
  orderUpdatesCollapsed,
  onMarkOrderUpdatesAsSeen,
  onViewFullActivityLog,
  orderUpdatesAnimationKey,
  orderUpdatesCountdownDurationMs,
  hideWorkflowSection,
}: SellerOrderProps) {
  // Seller-specific data
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const isFedexThirdPartyTransport =
    (Array.isArray(orderData?.fedexTranxOrder) &&
      orderData.fedexTranxOrder.length > 0) ||
    [
      orderData?.thirdPartyServiceType,
      orderData?.serviceType,
      orderData?.transportedBy,
      ...(Array.isArray(orderData?.fedexChildOrderMeta)
        ? orderData.fedexChildOrderMeta.flatMap((item: any) => [
            item?.serviceType,
            item?.thirdPartyServiceType,
            item?.transportedBy,
          ])
        : []),
      ...(Array.isArray(orderData?.deliveryData)
        ? orderData.deliveryData.flatMap((delivery: any) => [
            delivery?.serviceType,
            delivery?.thirdPartyServiceType,
            delivery?.transportedBy,
            delivery?.fedexData?.serviceType,
          ])
        : []),
    ]
      .filter(Boolean)
      .some((value) => String(value).toUpperCase().includes('FEDEX'));

  const hasFedexChildOrders = Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0;
  const isInternational = !!orderData?.isInternational;
  const isFedexInternational = hasFedexChildOrders && isInternational;

  const trackingNumber =
    orderData?.trackingNumber ??
    orderData?.masterTrackingNumber ??
    orderData?.fedexTranxOrder?.[0]?.masterTrackingNumber ??
    orderData?.fedexTranxOrder?.[0]?.deliveryData?.[0]?.masterTrackingNumber ??
    null;


  // State for action buttons
  const [showNft, setShowNft] = useState<boolean>(false);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDsrCustodyModal, setShowDsrCustodyModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  // Visibility driven entirely by API response — cancelEligibility from getOrder
  const isCancellable = orderData?.cancelEligibility?.cancellable === true;
  const isDisputable = orderData?.cancelEligibility?.disputable === true;

  const handleDisputeProceed = () => {
    setShowDisputeModal(false);
    const orderId = orderData?.id;
    if (!orderId) {
      router.push('/app/disputes');
      return;
    }
    const productLabel = orderData?.title || orderData?.productName || orderData?.item?.name;
    const orderName = productLabel ? `${orderId} - ${productLabel}` : orderId;
    router.push(`/app/disputes?orderId=${encodeURIComponent(orderId)}&orderName=${encodeURIComponent(orderName)}`);
  };
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [blockchainLogs, setBlockchainLogs] = useState<BlockchainApiLog[]>([]);
  const messageButtonRef = useRef<HTMLButtonElement>(null);
  const downloadSections = useOrderDocumentsSections(orderData?.id);
  const [fetchBlockchainLogs, { loading: blockchainLogsLoading }] = useLazyQuery(
    GET_BLOCKCHAIN_LOGS,
    { fetchPolicy: 'network-only' }
  );

  if (!orderData) return null;

  const deliveryPackageData = orderData?.packageData || [];
  const seller = orderData.seller || vendor;
  const buyerName =
    orderData?.buyer?.fullName ||
    orderData?.buyer?.businessName ||
    orderData?.buyer?.name ||
    orderData?.user?.businessName ||
    orderData?.user?.name ||
    null;
  const dsrMacroStatus = getDsrCustodyStatus({
    context: 'seller',
    orderStatus: orderData?.orderStatus,
    orderData,
    connectedOrdersData,
    rfqType,
    sourcing: orderData?.sourcing,
    serviceType: orderData?.serviceType,
    title: orderData?.title || orderData?.productName,
    description: orderData?.description,
  });
  const canOpenDsrCustodyDetails = canOpenDsrCustodyModal(dsrMacroStatus);

  // Handlers
  const handlePrint = () => {
    window.print();
  };

  const handleViewDSR = () => {
    setShowNft(true);
  };

  const handleOpenDsrCustodyModal = () => {
    setShowDsrCustodyModal(true);
  };

  const handleChat = () => {
    // Extract seller data
    const seller = orderData.seller || vendor;
    const userId = seller?.id || orderData.sellerId;
    const userName = seller?.businessName || seller?.name;
    const userImage = seller?.image || null;
    const buyerId = Cookies.get('userId') || null;

    if (userId && userName) {
      // Primary key consumed by buyer message page for auto-opening exact chat
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          buyerId,
          sellerId: userId,
          image: userImage,
          name: userName,
        })
      );

      // Store user data in localStorage for message page
      const messageUserData = {
        userType: 'seller',
        userId,
        userName,
        userImage,
        userInfo: {
          sellerId: userId,
          name: userName,
          image: userImage
        }
      };

      localStorage.setItem('messageUserData', JSON.stringify(messageUserData));

      // Redirect to message page
      window.location.href = '/app/message';
    } else {
      toast.error('Seller information not available');
    }
  };
  return (
    <>
      {/* Header Section */}
      {/* <TopHeader 
      title={orderData.item?.name || orderData.productName || 'Order Details'}
      backoption={true}
    /> */}

      {/* Status Tabs */}
      {/* <div className={styles.statusTabs}>
        <button className={`${styles.tab} ${styles.tabActive}`}>
          Active
        </button>
        <button className={styles.tab}>Open RFQ</button>
        <button className={styles.tab}>For Seller</button>
      </div> */}
      <PageHeader
        title={orderData.item?.name || orderData.productName || 'Order Details'}
        onBack={() => router.back()}
        leftBadges={
          <div className='d-flex gap-2 flex-wrap align-items-center'>
            <Badge variant="active">Active</Badge>
            <Badge variant="default">Open RFQ</Badge>
            <Badge variant="default">For Seller</Badge>
          </div>
        }
        rightBadges={
          <div className={styles.actionButtonsRow}>
            <div className={styles.messageDropdownWrapper}>
              <button
                ref={messageButtonRef}
                className={styles.actionIconButton}
                onClick={handleChat}
                aria-label="Chat"
              >
                <Image
                  src={messageIcon}
                  alt="Chat"
                  width={20}
                  height={20}
                />
              </button>
            </div>
            <button
              className={styles.actionIconButton}
              onClick={handlePrint}
              aria-label="Print"
            >
              <Printer size={20} />
            </button>
            <DownloadDocumentsPopover
              open={showDownloadModal}
              setIsOpen={setShowDownloadModal}
              sections={downloadSections}
              searchPlaceholder="Search by name or ID Number"
              trigger={
                <button
                  className={styles.downloadButton}
                  aria-label="Download"
                >
                  <span>Download</span>
                  <ChevronDown size={16} />
                </button>
              }
            />
            <button
              className={styles.viewDsrButton}
              onClick={handleViewDSR}
            >
              <span>View DSR</span>
              <div className={styles.dsrBadge}>DSR</div>
            </button>
            {isCancellable && (
              <button
                onClick={() => setShowCancelModal(true)}
                style={{
                  padding: '8px 15px', borderRadius: '10px',
                  border: '1px solid #FECACA', background: '#FEF2F2',
                  color: '#DC2626', fontSize: '14px', fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                  whiteSpace: 'nowrap',
                }}
              >
                Cancel Order
              </button>
            )}
            {isDisputable && (
              <button
                onClick={() => setShowDisputeModal(true)}
                style={{
                  padding: '8px 15px', borderRadius: '10px',
                  border: '1px solid #FCD34D', background: '#FFFBEB',
                  color: '#92400E', fontSize: '14px', fontWeight: 500,
                  cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                  whiteSpace: 'nowrap',
                }}
              >
                Raise Dispute
              </button>
            )}
            <button
              className={styles.viewDsrButton}
              onClick={() => {
                setShowBlockchainModal(true);
                fetchBlockchainLogs({ variables: { orderId: orderData?.id } }).then(({ data }: any) => {
                  if (data?.getBlockchainLogs?.success) {
                    setBlockchainLogs(data.getBlockchainLogs.data || []);
                  }
                }).catch(() => {});
              }}
            >
              <span>Chain Log</span>
              <div className={styles.dsrBadge}>⛓</div>
            </button>
            {/* <DropdownMenu
              items={[]}
              align="right"
            /> */}
          </div>
        }
      />

      <OrderUpdatesCard
        key={orderUpdatesAnimationKey}
        items={orderUpdates}
        countLabel={orderUpdatesCountLabel}
        markAsSeenLabel={orderUpdatesMarkAsSeenLabel}
        isCollapsed={orderUpdatesCollapsed}
        onMarkAsSeen={onMarkOrderUpdatesAsSeen}
        onViewFullActivityLog={onViewFullActivityLog}
        showCountdownBorder
        countdownDurationMs={orderUpdatesCountdownDurationMs}
      />

      {/* PO ID + DSR Custody (shown when workflow section is hidden, e.g. cancel/dispute view) */}
      {hideWorkflowSection && (
        <div className={styles.workflowSection}>
          <div className={styles.workflowHeader} style={{ borderBottom: 'none', marginBottom: 0 }}>
            <h2 className={styles.sectionTitle}>PO{poId}</h2>

            <div className={styles.dsrCustodySummary}>
              <span className={styles.dsrCustodyLabel}>DSR Custody:</span>
              <span className={styles.dsrCustodyValue}>
                {dsrMacroStatus}
              </span>
              {canOpenDsrCustodyDetails ? (
                <button
                  type="button"
                  className={styles.dsrCustodyTrigger}
                  onClick={handleOpenDsrCustodyModal}
                  aria-label="Open DSR custody details"
                >
                  <ExternalLink size={18} />
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Cancelled / Disputed banner */}
      <OrderCancelledBanner order={orderData} />

      {/* Choose Next Step Section */}
      {!hideWorkflowSection && <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>PO{poId}</h2>

          <div className={styles.dsrCustodySummary}>
            <span className={styles.dsrCustodyLabel}>DSR Custody:</span>
            <span className={styles.dsrCustodyValue}>
              {dsrMacroStatus}
            </span>
            {canOpenDsrCustodyDetails ? (
              <button
                type="button"
                className={styles.dsrCustodyTrigger}
                onClick={handleOpenDsrCustodyModal}
                aria-label="Open DSR custody details"
              >
                <ExternalLink size={18} />
              </button>
            ) : null}
          </div>
        </div>

        {/* RFQ Status Tracker */}
        <RFQStatusTracker
          getVendorName={getVendorName}
          getBoxCount={getBoxCount}
          rfqloading={rfqsLoading}
          handleToggleSelect={handleToggleSelect}
          handleassign={handleAssign}
          selectedRFQ={selectedRFQ || ''}
          isassigning={isAssigning}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          readyItems={readyItems}
          orderId={orderData.id}
          rfqs={rfqs}
          currentStatus={orderData.orderStatus}
          rfqId={rfqData.id}
          rfqType={rfqType}
          poId={poId}
          poType="Seller"
          orderData={orderData}
          vendor={seller}
          quoteData={quoteData}
          rfqData={rfqData}
          connectedOrdersData={connectedOrdersData}
          refetchOrderDetails={refetchOrderDetails}
          refetchConnectedOrders={refetchConnectedOrders}
          isLivestockProduct={quoteData.isLivestockProduct}
          onPostSecondaryMarket={() => {
            window.location.href = `/app/list-secondary/${orderData.id}`;
          }}
          onStatusUpdate={() => {
            // Refetch order details if needed
          }}
          renderTradeDocsForOrder={(orderId, orderStatus, orderDetails) => (
            <SubOrderTradeDocuments
              orderId={orderId}
              orderStatus={orderStatus}
              pickupAddress={orderDetails?.pickupAddress ?? orderData?.pickupAddress}
              deliveryAddress={orderDetails?.deliveryAddress ?? orderData?.deliveryAddress}
              isInternational={!!(orderDetails?.isInternational ?? orderData?.isInternational)}
            />
          )}
          fedexTradeDocSections={
            isFedexInternational
              ? (orderData?.fedexChildOrderMeta ?? []).map((child: any) => {
                  const matchedFedexOrder = (orderData?.fedexTranxOrder ?? []).find(
                    (fo: any) => fo?.id === child.childOrderId
                  );
                  const childTrackingNumber =
                    matchedFedexOrder?.trackingNumber ??
                    matchedFedexOrder?.masterTrackingNumber ??
                    matchedFedexOrder?.deliveryData?.[0]?.trackingNumber ??
                    matchedFedexOrder?.deliveryData?.[0]?.masterTrackingNumber ??
                    null;
                  return (
                    <FedexChildTradeDocSection
                      key={child.childOrderId}
                      childOrderId={child.childOrderId}
                      orderStatus={orderData?.orderStatus ?? ''}
                      trackingNumber={childTrackingNumber}
                      pickupAddress={matchedFedexOrder?.pickupAddress ?? orderData?.pickupAddress}
                      deliveryAddress={matchedFedexOrder?.deliveryAddress ?? orderData?.deliveryAddress}
                    />
                  );
                })
              : undefined
          }
        />
      </div>}

      {/* Order Overview Section */}
      {!isFedexThirdPartyTransport && (
        <OrderOverview orderData={{ ...orderData, platformFeeItem, productRating: orderData?.item?.rating ?? null }} poType={poType} />
      )}
      {/* <OrderOverview orderData={orderData} /> */}
      {(deliveryPackageData.length > 0 ||
        quoteData.pickUpAddress ||
        quoteData.trackerData ||
        quoteData.isLivestockProduct) && (
          <TransportDetailsCard
            packages={deliveryPackageData}
            trackerData={quoteData.trackerData}
            deliveryAddress={orderData.deliveryAddress?.[0] || null}
            pickupAddress={quoteData.pickUpAddress}
            pickupAddressTitle="Pickup Address"
            hideDeliveryAddress={rfqType === 'Invited' || quoteData.isLivestockProduct}
            seller={orderData?.seller}
            buyer={orderData?.buyer}
            farmName={orderData?.farmData?.farmName}
            poType={poType}
            isLivestockProduct={quoteData.isLivestockProduct}
            livestockDetails={
              poType === 'Transx' ? quoteData.livestockDetails : undefined
            }
            livestockData={quoteData.livestockData}
            integrityTracker={orderData?.integrityTracker || false}
          />
        )}

      {/* Additional Notes Card */}
      <AdditionalNotesSummaryCard
        notes={orderData.notes || orderData.additionalNotes || 'N/A'}
        furtherNegotiationText={
          orderData.furtherNegotiationPossible === true
            ? 'Yes'
            : orderData.furtherNegotiationPossible === false
              ? 'No'
            : 'No'
        }
      />

      {showNft && (
        <NftCardPreview
          order={orderData}
          PoType={poType}
          onClose={() => setShowNft(false)}
          handleQRClick={(e: any) => {
            e.preventDefault();
            e.stopPropagation();
            setShowOrderDetailsModal(true);
          }}
        />
      )}

      {showOrderDetailsModal && (
        <OrderDetailModal
          orderDetails={orderData}
          onClose={() => setShowOrderDetailsModal(false)}
        />
      )}

      <BuyerDsrCustodyModal
        isOpen={showDsrCustodyModal}
        onClose={() => setShowDsrCustodyModal(false)}
        ownerName={buyerName}
        orderData={orderData}
        connectedOrdersData={connectedOrdersData}
        orderStatus={orderData?.orderStatus}
      />

      <CancelOrderModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        // After cancel the order is no longer active — leave the active-order
        // detail and go to the cancelled/disputed list. Refetching in place would
        // re-render this detail with a CANCELLED order (currently crashes).
        onSuccess={() => router.push('/app/cancel-dispute-order')}
        orderId={orderData?.id}
        poId={poId}
      />

      <DisputeOrderModal
        isOpen={showDisputeModal}
        onClose={() => setShowDisputeModal(false)}
        onProceed={handleDisputeProceed}
        poId={poId}
      />
      {/* Blockchain Details Modal */}
      {showBlockchainModal && (
        <BlockchainDetailsModal
          onClose={() => setShowBlockchainModal(false)}
          logs={blockchainLogs}
          loading={blockchainLogsLoading}
          showCopyTxHash
        />
      )}

    </>
  );
}
