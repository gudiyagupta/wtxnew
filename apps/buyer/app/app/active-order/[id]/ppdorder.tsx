'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef } from 'react';
import { useLazyQuery } from '@apollo/client';
import { ExternalLink, Printer, ChevronDown } from 'lucide-react';
import { ShipmentBadge } from 'apps/buyer/components/common/shipment-badge';
import Image from 'next/image';
import {
  AdditionalNotesSummaryCard,
  OrderOverview,
  TransportDetailsCard,
  PageHeader,
  Badge,
  DownloadDocumentsPopover,
  OrderUpdatesCard,
  getDsrCustodyStatus,
  isBspgDsrFlow,
  canOpenDsrCustodyModal,
} from '@wtx/shared/ui';
import type { OrderUpdatesCardItem } from '@wtx/shared/ui';
import styles from './page.module.css';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import { useOrderDocumentsSections } from 'apps/buyer/components/order-documents/useOrderDocumentsSections';
import { GET_CURRENT_ORDER_STATUS_BY_ORDER_ID, GET_TRADE_DOCUMENTS_LIST, UPLOAD_TRADE_DOCUMENT,GET_BLOCKCHAIN_LOGS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { TradeDocumentsSection } from '@wtx/shared/ui';
import type { TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import AttachmentViewer from 'apps/buyer/components/message/attachment-viewer';
import { FedexChildTradeDocSection } from 'apps/buyer/components/order-documents/FedexChildTradeDocSection';
import RFQStatusTrackerPpd from 'apps/buyer/components/rfq-components/rfq-status-tracker-ppd';
import { AdditionalProductTable } from 'apps/buyer/components/rfq-components/additional-product-table';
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

export default function PpdOrder({
  orderData,
  connectedOrdersData,
  poId,
  rfqType,
  vendor,
  quoteData,
  rfqData,
  readyItems,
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
  router,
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
  const safeOrderData = orderData || {};
  const deliveryPackageData = safeOrderData?.packageData || [];
  const isFedexThirdPartyTransport =
    (Array.isArray(safeOrderData?.fedexTranxOrder) &&
      safeOrderData.fedexTranxOrder.length > 0) ||
    [
      safeOrderData?.thirdPartyServiceType,
      safeOrderData?.serviceType,
      safeOrderData?.transportedBy,
      ...(Array.isArray(safeOrderData?.fedexChildOrderMeta)
        ? safeOrderData.fedexChildOrderMeta.flatMap((item: any) => [
            item?.serviceType,
            item?.thirdPartyServiceType,
            item?.transportedBy,
          ])
        : []),
      ...(Array.isArray(safeOrderData?.deliveryData)
        ? safeOrderData.deliveryData.flatMap((delivery: any) => [
            delivery?.serviceType,
            delivery?.thirdPartyServiceType,
            delivery?.transportedBy,
            delivery?.fedexData?.serviceType,
          ])
        : []),
    ]
      .filter(Boolean)
      .some((value) => String(value).toUpperCase().includes('FEDEX'));

  const hasFedexChildOrders = Array.isArray(safeOrderData?.fedexChildOrderMeta) && safeOrderData.fedexChildOrderMeta.length > 0;
  const isInternational = !!safeOrderData?.isInternational;
  const isFedexInternational = hasFedexChildOrders && isInternational;

  const trackingNumber =
    safeOrderData?.trackingNumber ??
    safeOrderData?.masterTrackingNumber ??
    safeOrderData?.fedexTranxOrder?.[0]?.masterTrackingNumber ??
    safeOrderData?.fedexTranxOrder?.[0]?.deliveryData?.[0]?.masterTrackingNumber ??
    null;


  // Ppd-specific data
  const ppd = safeOrderData.ppd || vendor;
  const buyerName =
    safeOrderData?.buyer?.fullName ||
    safeOrderData?.buyer?.businessName ||
    safeOrderData?.buyer?.name ||
    safeOrderData?.user?.businessName ||
    safeOrderData?.user?.name ||
    null;
  const isBspgFlow = isBspgDsrFlow({
    context: 'buyer',
    orderStatus: safeOrderData?.orderStatus,
    orderData: safeOrderData,
    connectedOrdersData,
    rfqType,
    sourcing: safeOrderData?.sourcing,
    serviceType: safeOrderData?.serviceType,
    title: safeOrderData?.title,
    description: safeOrderData?.description,
  });
  const { data: currentOrderStatusData } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      variables: {
        orderId: safeOrderData?.id || null,
      },
      skip: !safeOrderData?.id || !isBspgFlow,
      fetchPolicy: 'network-only',
    }
  );
  const liveStatusPayload = currentOrderStatusData?.getCurrentOrderStatus?.data;
  const liveTimeline = {
    ...liveStatusPayload?.timeline,
    TotalInboundUnits: liveStatusPayload?.TotalInboundUnits,
    InboundDelivered: liveStatusPayload?.InboundDelivered,
    InboundInTransit: liveStatusPayload?.InboundInTransit,
    TotalTransxUnits: liveStatusPayload?.TotalTransxUnits,
    TransxDelivered: liveStatusPayload?.TransxDelivered,
    TransxInTransit: liveStatusPayload?.TransxInTransit,
    TransxReadyForPickUp: liveStatusPayload?.TransxReadyForPickUp,
  };
  const effectiveDsrOrderStatus =
    isBspgFlow && liveStatusPayload?.orderStatus
      ? liveStatusPayload.orderStatus
      : safeOrderData?.orderStatus;
  const dsrMacroStatus = getDsrCustodyStatus({
    context: 'buyer',
    orderStatus: effectiveDsrOrderStatus,
    orderData: safeOrderData,
    connectedOrdersData,
    timeline: isBspgFlow ? liveTimeline : undefined,
    rfqType,
    sourcing: safeOrderData?.sourcing,
    serviceType: safeOrderData?.serviceType,
    title: safeOrderData?.title,
    description: safeOrderData?.description,
  });
  const canOpenDsrCustodyDetails = canOpenDsrCustodyModal(dsrMacroStatus);
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );

  // Calculate tracker fee from trackerData when integrityTracker is enabled
  const computedTrackerFee = (() => {
    if (safeOrderData.integrityTracker && safeOrderData.trackerData) {
      const cost = Number(safeOrderData.trackerData.trackerCost) || 0;
      return cost;
    }
    return undefined;
  })();

  // State for action buttons
  const [showMessageDropdown, setShowMessageDropdown] = useState(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDsrCustodyModal, setShowDsrCustodyModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [blockchainLogs, setBlockchainLogs] = useState<BlockchainApiLog[]>([]);
  const messageButtonRef = useRef<HTMLButtonElement>(null);
  const [fetchBlockchainLogs, { loading: blockchainLogsLoading }] = useLazyQuery(
    GET_BLOCKCHAIN_LOGS,
    { fetchPolicy: 'network-only' }
  );

  // Visibility driven entirely by API response — cancelEligibility from getOrder
  const isCancellable = safeOrderData?.cancelEligibility?.cancellable === true;
  const isDisputable = safeOrderData?.cancelEligibility?.disputable === true;

  const handleDisputeProceed = () => {
    setShowDisputeModal(false);
    const orderId = safeOrderData?.id;
    if (!orderId) {
      router.push('/app/disputes');
      return;
    }
    const productLabel = safeOrderData?.title || safeOrderData?.productName || safeOrderData?.item?.name;
    const orderName = productLabel ? `${orderId} - ${productLabel}` : orderId;
    router.push(`/app/disputes?orderId=${encodeURIComponent(orderId)}&orderName=${encodeURIComponent(orderName)}`);
  };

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

  const downloadSections = useOrderDocumentsSections(orderData?.id);

  const handleChat = () => {
    // Extract PPD data
    const ppd = safeOrderData.ppd || vendor;
    const userId = ppd?.id || safeOrderData.ppdId;
    const userName = ppd?.businessName || ppd?.name;
    const userImage = ppd?.image || null;
    const buyerId = Cookies.get('userId') || null;

    if (userId && userName) {
      // Primary key consumed by buyer message page for auto-opening exact chat
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          buyerId,
          ppdId: userId,
          image: userImage,
          name: userName,
        })
      );

      // Store user data in localStorage for message page
      const messageUserData = {
        userType: 'ppd',
        userId,
        userName,
        userImage,
        userInfo: {
          ppdId: userId,
          name: userName,
          image: userImage
        }
      };

      localStorage.setItem('messageUserData', JSON.stringify(messageUserData));

      // Redirect to message page
      window.location.href = '/app/message';
    } else {
      toast.error('PPD information not available');
    }
  };

  if (!orderData) {
    return null;
  }

  return (
    <>
      {/* Header Section */}
      <PageHeader
        title={orderData.title || 'Order Details'}
        onBack={() => router.back()}
        leftBadges={
          <div className='d-flex gap-2 flex-wrap align-items-center'>
            <Badge variant="active">Active</Badge>
            <Badge variant="default">Open RFQ</Badge>
            <Badge variant="default">For PPD</Badge>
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
              <span className={styles.dsrCustodyValue}>{dsrMacroStatus}</span>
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
      <OrderCancelledBanner order={safeOrderData} />

      {/* Choose Next Step Section */}
      {!hideWorkflowSection && <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>PO{poId}</h2>

          <div className={styles.dsrCustodySummary}>
            <span className={styles.dsrCustodyLabel}>DSR Custody:</span>
            <span className={styles.dsrCustodyValue}>{dsrMacroStatus}</span>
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
        <RFQStatusTrackerPpd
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
          rfqs={rfqs}
          currentStatus={orderData.orderStatus}
          orderId={orderData.id}
          rfqType={rfqType}
          poId={poId}
          poType="Ppd"
          orderData={orderData}
          vendor={ppd}
          quoteData={quoteData}
          rfqData={rfqData}
          connectedOrdersData={connectedOrdersData}
          refetchOrderDetails={refetchOrderDetails}
          refetchConnectedOrders={refetchConnectedOrders}
          isLivestockProduct={quoteData.isLivestockProduct}
          onPostSecondaryMarket={() => {
            window.location.href = '/app/secondary-market';
          }}
          onStatusUpdate={() => {
            // Refetch order details if needed
          }}
          renderTradeDocsForOrder={(orderId, orderStatus, orderDetails) => (
            <SubOrderTradeDocuments
              orderId={orderId}
              orderStatus={orderStatus}
              pickupAddress={orderDetails?.pickupAddress ?? safeOrderData?.pickupAddress}
              deliveryAddress={orderDetails?.deliveryAddress ?? safeOrderData?.deliveryAddress}
              isInternational={!!(orderDetails?.isInternational ?? safeOrderData?.isInternational)}
            />
          )}
          fedexTradeDocSections={
            isFedexInternational
              ? (safeOrderData?.fedexChildOrderMeta ?? []).map((child: any) => {
                  const matchedFedexOrder = (safeOrderData?.fedexTranxOrder ?? []).find(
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
                      orderStatus={safeOrderData?.orderStatus ?? ''}
                      trackingNumber={childTrackingNumber}
                      pickupAddress={matchedFedexOrder?.pickupAddress ?? safeOrderData?.pickupAddress}
                      deliveryAddress={matchedFedexOrder?.deliveryAddress ?? safeOrderData?.deliveryAddress}
                    />
                  );
                })
              : undefined
          }
        />
      </div>}

      {/* Order Overview Section */}
      {!isFedexThirdPartyTransport && (
        <OrderOverview
          orderData={{ ...orderData, platformFeeItem, poType: 'Ppd', trackerFee: computedTrackerFee, productRating: orderData?.item?.rating ?? null }}
          poType={poType}
          useConnectedPpdServices
        />
      )}
      <AdditionalProductTable
        additionalRequiredProduct={orderData.additionalRequiredProduct}
      />

      {(deliveryPackageData.length > 0 ||
        quoteData.pickUpAddress ||
        quoteData.trackerData ||
        quoteData.isLivestockProduct) && (
          <TransportDetailsCard
            packages={deliveryPackageData}
            trackerData={quoteData.trackerData}
            pickupAddress={quoteData.pickUpAddress}
            isLivestockProduct={quoteData.isLivestockProduct}
            livestockDetails={quoteData.livestockDetails}
            livestockData={quoteData.livestockData}
            deliveryAddress={
              orderData?.buyer?.address
                ? {
                    addressLine1: orderData?.buyer?.address?.addressLine1,
                    addressLine2: orderData?.buyer?.address?.addressLine2,
                    city: orderData?.buyer?.address?.city,
                    state: orderData?.buyer?.address?.state,
                    country: orderData?.buyer?.address?.country,
                    zipCode: orderData?.buyer?.address?.zipCode,
                    addressLableName: orderData?.buyer?.address?.addressLableName,
                    contactName: orderData?.buyer?.address?.contactName,
                    phoneNumber: orderData?.buyer?.address?.phoneNumber,
                    phone: orderData?.buyer?.address?.phone,
                    email: orderData?.buyer?.address?.email,
                    isDefault: orderData?.buyer?.address?.isDefault,
                  }
                : orderData?.materialsDeliveryAddress
            }
            pickupAddressTitle="Material Delivery & Pickup Address"
            ppd={orderData?.ppd}
            poType="Ppd"
            hideDeliveryAddress
          />
        )}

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

      {/* NFT Card Preview */}
      {showNft && (
        <NftCardPreview
          order={orderData}
          connectedOrdersData={connectedOrdersData}
          PoType={poType}
          onClose={() => setShowNft(false)}
          handleQRClick={(e: any) => {
            e.preventDefault();
            e.stopPropagation();
            setShowOrderDetailsModal(true);
          }}
        />
      )}

      {/* Order Detail Modal - shows on click QR of card preview */}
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
        orderData={safeOrderData}
        connectedOrdersData={connectedOrdersData}
        orderStatus={effectiveDsrOrderStatus}
      />

      <CancelOrderModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        // After cancel the order is no longer active — leave the active-order
        // detail and go to the cancelled/disputed list. Refetching in place would
        // re-render this detail with a CANCELLED order (currently crashes).
        onSuccess={() => router.push('/app/cancel-dispute-order')}
        orderId={safeOrderData?.id}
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
