'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Printer, ChevronDown, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import RFQStatusTrackerGox from 'apps/buyer/components/rfq-components/rfq-status-tracker-gox';
import SellerOrderSummary from 'apps/buyer/components/rfq-components/seller-order-summary';
// import { OrderOverview } from 'apps/buyer/components/active-order';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import styles from './page.module.css';
import ShowQRPickupModal from 'apps/buyer/components/modal/ShowQRPickupModal';
import toast from 'react-hot-toast';
import {
  // CheckOrderStatus,
  GENERATE_BUYER_QR,
} from 'apps/buyer/graphql/queries/order';
import { useOrderDocumentsSections } from 'apps/buyer/components/order-documents/useOrderDocumentsSections';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { GENERATE_LABEL, GENERATE_QR_DATA_B2B_BUYER, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID, GET_BLOCKCHAIN_LOGS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import {
  AdditionalNotesSummaryCard,
  TransportDetailsCard,
  PageHeader,
  Badge,
  OrderOverview,
  DownloadDocumentsPopover,
  OrderUpdatesCard,
  getDsrCustodyStatus,
  canOpenDsrCustodyModal,
  isB2bDsrFlow,
} from '@wtx/shared/ui';
import type { OrderUpdatesCardItem } from '@wtx/shared/ui';
import { DropdownMenu } from '../../../../../../libs/shared/ui/src/lib/dropdown-menu';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import ConfirmationModal from 'apps/buyer/components/modal/ConfirmationModal';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import NftCardPreview from 'apps/buyer/app/(todo)/nft-preview/page';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import OrderDetailModal from '../../orders/OrderDetailModal';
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

interface GoxOrderProps {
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
  poType: 'Transx' | 'GOX'
  refetchOrderDetails?: () => void;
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

export default function GoxOrder({
  orderData,
  connectedOrdersData,
  poId,
  rfqType,
  quoteData,
  rfqData,
  router, poType,
  refetchOrderDetails,
  orderUpdates,
  orderUpdatesCountLabel,
  orderUpdatesMarkAsSeenLabel,
  orderUpdatesCollapsed,
  onMarkOrderUpdatesAsSeen,
  onViewFullActivityLog,
  orderUpdatesAnimationKey,
  orderUpdatesCountdownDurationMs,
  hideWorkflowSection,
}: GoxOrderProps) {
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [GenerateQRDataB2B] = useMutation(GENERATE_QR_DATA_B2B_BUYER);
  const [GenerateLabel] = useLazyQuery(GENERATE_LABEL);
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

  // State for action buttons
  const [showMessageDropdown, setShowMessageDropdown] = useState(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isflyUp, setFlyUp] = useState(true);
  const [isAwaitingPickupTransfer, setIsAwaitingPickupTransfer] =
    useState(false);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDsrCustodyModal, setShowDsrCustodyModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [liveOrderStatus, setLiveOrderStatus] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const messageButtonRef = useRef<HTMLButtonElement>(null);

  // Visibility driven entirely by API response — cancelEligibility from getOrder
  const isCancellable = orderData?.cancelEligibility?.cancellable === true;
  const isDisputable = orderData?.cancelEligibility?.disputable === true;

  const handleDisputeProceed = () => {
    setShowDisputeModal(false);
    const orderId = orderData?.id;
    router.push(orderId ? `/app/disputes?orderId=${orderId}` : '/app/disputes');
  };
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [blockchainLogs, setBlockchainLogs] = useState<BlockchainApiLog[]>([]);
  const [fetchBlockchainLogs, { loading: blockchainLogsLoading }] = useLazyQuery(
    GET_BLOCKCHAIN_LOGS,
    { fetchPolicy: 'network-only' }
  );
  const pickupTransferHandledRef = useRef(false);
  const pickupTransferTimeoutRef = useRef<number | null>(null);

  // Parse packageDetails from API (it might be a JSON string or already an array)
  const parsePackageDetails = (packageDetails: any): any[] => {
    if (!packageDetails) return [];
    if (Array.isArray(packageDetails)) return packageDetails;
    if (typeof packageDetails === 'string') {
      try {
        return JSON.parse(packageDetails);
      } catch {
        return [];
      }
    }
    return [];
  };

  // Get package data from API (for shipping label modal)
  const packageData = parsePackageDetails(orderData?.packageDetails);

  // Expand each packageData entry into separate entries per dimension type that has data.
  // The API returns one object with all dimension types populated; TransportDetailsCard renders
  // one package per array element, so we must split them out.
  const dimensionKeys: { key: string; type: string }[] = [
    { key: 'boxDimensions', type: 'Box' },
    { key: 'bagDimensions', type: 'Bag' },
    { key: 'barrelDimensions', type: 'Barrel' },
    { key: 'containerDimensions', type: 'Container' },
  ];
  const rawPackageData: Record<string, unknown>[] = orderData?.packageData || [];
  const deliveryPackageData = rawPackageData.flatMap((pkg: Record<string, unknown>) => {
    const expanded = dimensionKeys
      .filter(({ key }) => pkg[key] && typeof pkg[key] === 'object' && Object.keys(pkg[key] as object).length > 0)
      .map(({ key, type }) => ({ ...pkg, packageType: type, [key]: pkg[key] }));
    return expanded.length > 0 ? expanded : [pkg];
  });

  const buyerName =
    orderData?.buyer?.fullName ||
    orderData?.buyer?.businessName ||
    orderData?.buyer?.name ||
    orderData?.user?.businessName ||
    orderData?.user?.name ||
    null;
  const isB2bFlow = isB2bDsrFlow({
    orderData,
    connectedOrdersData,
  });
  const effectiveDsrOrderStatus =
    isB2bFlow && liveOrderStatus ? liveOrderStatus : orderData?.orderStatus;
  const dsrMacroStatus = getDsrCustodyStatus({
    context: 'buyer',
    orderStatus: effectiveDsrOrderStatus,
    orderData,
    connectedOrdersData,
    rfqType,
    sourcing: orderData?.sourcing,
    serviceType: orderData?.serviceType,
    title: orderData?.title || orderData?.productName,
    description: orderData?.description,
  });
  const canOpenDsrCustodyDetails = canOpenDsrCustodyModal(dsrMacroStatus);

  useEffect(() => {
    setLiveOrderStatus(null);
  }, [orderData?.id]);

  useEffect(() => {
    setLiveOrderStatus(null);
  }, [orderData?.id]);

   const buyerOrderId = orderData?.id;
  const shouldPollCurrentOrderStatus =
    Boolean(qrData) &&
    [
      'READY_FOR_PICKUP',
      'READY_FOR_PICKUP_BUYER',
      'READY_FOR_PICKUP_SELLER',
      'READY_FOR_PICKUP_PPD',
    ].includes(String(orderData?.orderStatus || '').toUpperCase());


  const { data: currentOrderStatusData } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      pollInterval: shouldPollCurrentOrderStatus ? 5000 : 0,
      variables: {
        orderId: buyerOrderId,
      },
      fetchPolicy: 'network-only',
      skip: !buyerOrderId || !qrData,
    }
  );

  const currentBuyerOrderStatus =
    currentOrderStatusData?.getCurrentOrderStatus?.data?.orderStatus;

  // Handlers for action buttons
  const handlePrint = () => {
    window.print();
  };

  const handleViewDSR = () => {
    setShowNft(true);
  };

  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  const triggerPickupTransferAnimation = useCallback(() => {
    if (!isAwaitingPickupTransfer || pickupTransferHandledRef.current) {
      return;
    }

    pickupTransferHandledRef.current = true;
    setIsAwaitingPickupTransfer(false);

    if (showQRModal) {
      setShowQRModal(false);
    }

    setQrData(null);
    setFlyDown(false);
    setshowNftReceivedCard(true);
    setFlyUp(true);
    refetchOrderDetails?.();

    if (pickupTransferTimeoutRef.current) {
      window.clearTimeout(pickupTransferTimeoutRef.current);
    }

    pickupTransferTimeoutRef.current = window.setTimeout(() => {
      setFlyUp(false);
      setshowNftReceivedCard(false);
      refetchOrderDetails?.();
      window.location.reload();
    }, 8000);
  }, [isAwaitingPickupTransfer, refetchOrderDetails, showQRModal]);

  useEffect(() => {
    if (
      currentBuyerOrderStatus === 'IN_TRANSIT' ||
      currentBuyerOrderStatus === 'IN_TRANSIT_PPD'
    ) {
      triggerPickupTransferAnimation();
    }
  }, [currentBuyerOrderStatus, triggerPickupTransferAnimation]);

  const downloadSections = useOrderDocumentsSections(orderData?.id);
  const shouldPollOrderStatus =
    !!qrData &&
    (orderData?.orderStatus === 'READY_FOR_PICKUP' ||
      orderData?.orderStatus === 'READY_FOR_PICKUP_BUYER');
  // const { data: checkOrderData } = useQuery(CheckOrderStatus, {
  //   pollInterval: shouldPollOrderStatus ? 5000 : 0,
  //   variables: {
  //     orderId: orderData?.id || '',
  //     orderStatus: orderData?.orderStatus,
  //   },
  //   fetchPolicy: 'network-only',
  //   skip: !orderData?.id || !orderData?.orderStatus || !qrData,
  // });
  const OrderStatusCheckInfo = currentOrderStatusData?.getCurrentOrderStatus?.data;

  useEffect(() => {
    return () => {
      if (pickupTransferTimeoutRef.current) {
        window.clearTimeout(pickupTransferTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT' ||
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD'
    ) {
      triggerPickupTransferAnimation();
    }
  }, [
    OrderStatusCheckInfo,
    isAwaitingPickupTransfer,
    showQRModal,
    triggerPickupTransferAnimation,
  ]);

  const handleChat = () => {
    // Extract Transx/GoX data
    const transx = orderData.transx;
    const userId = transx?.id || orderData.transxId;
    const userName = transx?.businessName || transx?.name;
    const userImage = transx?.image || null;
    const buyerId = Cookies.get('userId') || null;

    if (userId && userName) {
      // Primary key consumed by buyer message page for auto-opening exact chat
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          buyerId,
          transxId: userId,
          image: userImage,
          name: userName,
        })
      );

      // Store user data in localStorage for message page
      const messageUserData = {
        userType: 'transx',
        userId,
        userName,
        userImage,
        userInfo: {
          transxId: userId,
          name: userName,
          image: userImage
        }
      };

      localStorage.setItem('messageUserData', JSON.stringify(messageUserData));

      // Redirect to message page
      window.location.href = '/app/message';
    } else {
      toast.error('GoX information not available');
    }
  };

  // Handler for Generate QR button - called on click
  const handleGenerateQR = async () => {
    // Validate poId before making API call
    if (!poId) {
      toast.error('PO ID is required to generate QR code');
      return;
    }

    setQrLoading(true);
    const toastId = toast.loading('Generating QR code...');
    try {
      // API call to generate buyer QR
      const { data } = await GenerateQRDataB2B({
        variables: {
          poId: poId,
        },
      });

      if (data?.generateQRDataB2B?.success) {
        toast.success(data?.generateQRDataB2B?.message || 'QR code generated successfully');
        pickupTransferHandledRef.current = false;
        setIsAwaitingPickupTransfer(true);
        setQrData(data?.generateQRDataB2B?.data);
        setShowQRModal(true);
        toast.dismiss(toastId);
        // Refetch order details after QR data is generated
        if (refetchOrderDetails) {
          refetchOrderDetails();
        }
      } else {
        toast.error(data?.generateQRDataB2B?.message || 'Failed to generate QR code');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      console.error('Error generating QR code:', error);
      toast.error(error?.message || 'Failed to generate QR code');
      toast.dismiss(toastId);
    } finally {
      setQrLoading(false);
    }
  };
  const handleShippingLabel = () => {
    setShowConfirmationModal(true);
  };
  // Handler for package selection in shipping label
  const handlePackageSelect = async (packageName?: string) => {
    const toastId = toast.loading('Generating shipping label...');
    try {
      const { data } = await GenerateLabel({
        variables: {
          poId: orderData?.id,
          packageName: packageName || null,
        },
      });
      if (data?.generateLabel?.success && data?.generateLabel?.labelUrl) {
        toast.success(data?.generateLabel?.message || 'Label generated successfully');
        // Download the label
        window.open(data.generateLabel.labelUrl, '_blank');
        toast.dismiss(toastId);
        setShowConfirmationModal(false);
      } else {
        toast.error(data?.generateLabel?.message || 'Failed to generate label');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate label');
      toast.dismiss(toastId);
    }
  };
  if (!orderData) return null;

  const normalizedOrderStatusKey = String(orderData?.orderStatus || '')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  const assignedPoId =
    orderData?.mainOrderId ||
    orderData?.transxPo?.transxOrderId ||
    orderData?.transxOrderId ||
    '';
  const isB2BFlow = Boolean(orderData?.isBuyerToBuyerDelivery);
  const isTransportAssignedStage = [
    'PROCESS',
    'PROCESSING',
    'READYFORPICKUP',
    'READYFORPICKUPBUYER',
    'READYFORPICKUPSELLER',
    'READYFORPICKUPPPD',
    'INTRANSIT',
    'INTRANSITPPD',
  ].includes(normalizedOrderStatusKey);
  const shouldShowMainPoNotice =
    Boolean(assignedPoId) && isTransportAssignedStage && !isB2BFlow;

  const handleMainOrderRedirect = () => {
    if (!assignedPoId) return;
    window.location.href = `/app/active-order/${assignedPoId}?PoType=Seller`;
  };

  return (
    <>
      {/* Header Section */}
      <PageHeader
        title={orderData.item?.name || orderData.productName || 'Order Details'}
        onBack={() => router.back()}
        leftBadges={
          <div className='d-flex gap-2 flex-wrap align-items-center'>
            <Badge variant="active">Active</Badge>
            <Badge variant="default">Open RFQ</Badge>
            <Badge variant="default">For Gox</Badge>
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

      {/* Cancelled / Disputed banner */}
      <OrderCancelledBanner order={orderData} />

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
                className={`${styles.dsrCustodyTrigger} ${styles.goxDsrCustodyTrigger}`}
                onClick={() => setShowDsrCustodyModal(true)}
                aria-label="Open DSR custody details"
              >
                <ExternalLink size={16} />
              </button>
            ) : null}
          </div>
        </div>

        {shouldShowMainPoNotice && (
          <div className={styles.mainPoNotice}>
            <span>This PO has been assigned to PO ID: </span>
            <button
              type="button"
              className={styles.mainPoLink}
              onClick={handleMainOrderRedirect}
            >
              {assignedPoId}
            </button>
          </div>
        )}

        {/* RFQ Status Tracker */}
        <RFQStatusTrackerGox
          orderData={orderData}
          orderId={orderData.id}
          onGenerateQR={handleGenerateQR}
          qrLoading={qrLoading}
          onShippingLabel={handleShippingLabel}
          refetchOrderDetails={refetchOrderDetails}
          onLiveStatusChange={(status) => {
            if (!isB2bFlow) {
              return;
            }

            setLiveOrderStatus(status ? String(status) : null);
          }}
          onPickupVerified={() => {
            triggerPickupTransferAnimation();
          }}
        />

        {orderData?.orderStatus === 'DELIVERED' && (
          <SellerOrderSummary
            orderData={orderData}
            vendor={orderData?.transx}
            quoteData={quoteData}
            rfqData={rfqData}
            poId={poId}
            packageDetails={orderData?.packageDetails}
            refetchOrderDetails={refetchOrderDetails}
            mainOrderData={orderData}
          />
        )}

      </div>}

      {/* Order Overview Section */}
      {!isFedexThirdPartyTransport && (
        <OrderOverview orderData={{ ...orderData, platformFeeItem, productRating: orderData?.item?.rating ?? null }} poType={poType as 'Transx' | 'Ppd' | 'Seller'} />
      )}
      {/* <OrderOverview orderData={orderData} /> */}
      {(deliveryPackageData.length > 0 ||
        quoteData.pickUpAddress ||
        quoteData.trackerData ||
        quoteData.isLivestockProduct) && (
          <TransportDetailsCard
            packages={deliveryPackageData}
            trackerData={quoteData.trackerData}
            pickupAddress={quoteData.pickUpAddress}
            deliveryAddress={orderData?.deliveryAddress?.[0]}
            transx={orderData?.transx}
            buyer={orderData?.buyer}
            isLivestockProduct={quoteData.isLivestockProduct}
            livestockDetails={quoteData.livestockDetails}
            livestockData={quoteData.livestockData}
            seller={orderData?.seller}
            integrityTracker={orderData?.integrityTracker || false}
          />
        )}

      {/* Additional Notes Card */}
      <AdditionalNotesSummaryCard
        notes={orderData.notes || orderData.additionalNotes || orderData.transxNotes || 'N/A'}
        furtherNegotiationText={
          ( orderData.furtherNegotiationPossible ?? orderData?.quoteData?.furtherNegotiationPossible ) === true
            ? 'Yes'
            : orderData.furtherNegotiationPossible === false
              ? 'No'
              : 'N/A'
        }
      />

      {/* <OrderOverview orderData={orderData} /> */}

      {/* RFQ Details Section */}
      {/* <div className={styles.rfqDetailsWrapper}>
        <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
      </div> */}
      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={() => setShowConfirmationModal(false)}
          onDownloadLabel={handlePackageSelect}
          packages={packageData.map((pkg: any) => ({
            packageName: pkg.packageName,
            transxId: pkg.transxId,
          }))}
        />
      )}
      {showQRModal && (
        <ShowQRPickupModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          details={{
            assignedDriver: orderData?.assignedDriverName || 'N/A',
            connectNumber:
              orderData?.assignedDriverContactNumber ||
              orderData?.driverData?.phone ||
              orderData?.deliveryAddress?.phone ||
              'N/A',
            vehicle: orderData?.assignedVehicleNumber || 'N/A',
            poId: poId || 'N/A',
            expectedDeliveryDate: orderData?.deliveryDate || undefined,
            generateData: qrData || undefined,
          }}
        />
      )}
      {showNftReceivedCard && (
        <NftReceivedCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          handleClick={handleClick}
          refetchData={() => {
            refetchOrderDetails?.();
          }}
          order={orderData}
          id={orderData?.id}
          name={orderData?.transx?.businessName || ''}
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
          isflyUp={isflyUp}
        />
      )}

      {/* NFT Card Preview */}
      {showNft && (
        <NftCardPreview
          order={orderData}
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
        orderData={orderData}
        connectedOrdersData={connectedOrdersData}
        orderStatus={effectiveDsrOrderStatus}
      />

      <CancelOrderModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onSuccess={refetchOrderDetails}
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
        />
      )}

    </>
  );
}
