'use client';

import { useRouter } from 'next/navigation';
import { useState, useRef } from 'react';
import { Printer, ChevronDown } from 'lucide-react';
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
} from '@wtx/shared/ui';
import type { OrderUpdatesCardItem } from '@wtx/shared/ui';
import { DropdownMenu } from '../../../../../../libs/shared/ui/src/lib/dropdown-menu';
import styles from './page.module.css';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery } from '@apollo/client';
import { useOrderDocumentsSections } from 'apps/buyer/components/order-documents/useOrderDocumentsSections';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import NftCardPreview from 'apps/buyer/app/(todo)/nft-preview/page';
import OrderDetailModal from '../../orders/OrderDetailModal';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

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
}: SellerOrderProps) {
  // Seller-specific data
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );

  // State for action buttons
  const [showNft, setShowNft] = useState<boolean>(false);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const messageButtonRef = useRef<HTMLButtonElement>(null);
  const downloadSections = useOrderDocumentsSections(orderData?.id);

  if (!orderData) return null;

  const seller = orderData.seller || vendor;
  const currentOwnerLabel = resolveCurrentOwnerLabel(
    orderData?.nftDetails?.nftHolder || orderData?.currentLocationStatus
  );

  // Handlers
  const handlePrint = () => {
    window.print();
  };

  const handleViewDSR = () => {
    setShowNft(true);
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

      {/* Choose Next Step Section */}
      <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>PO{poId}</h2>

          <div className={styles.currentOwner}>
            <span>Current Owner - {currentOwnerLabel}</span>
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
          onPostSecondaryMarket={() => {
            window.location.href = `/app/list-secondary/${orderData.id}`;
          }}
          onStatusUpdate={() => {
            // Refetch order details if needed
          }}
        />
      </div>



      {/* Order Overview Section */}
      <OrderOverview orderData={{ ...orderData, platformFeeItem, productRating: orderData?.item?.rating ?? null }} poType={poType} />
      {/* <OrderOverview orderData={orderData} /> */}
      {(quoteData.packageDimensions?.length > 0 ||
        quoteData.pickUpAddress ||
        quoteData.trackerData) && (
          <TransportDetailsCard
            packages={quoteData.packageDimensions || []}
            trackerData={quoteData.trackerData}
            deliveryAddress={orderData.deliveryAddress[0] || null}
            pickupAddress={quoteData.pickUpAddress}
            pickupAddressTitle="Pickup Address"
            seller={orderData?.seller}
            buyer={orderData?.buyer}
            farmName={orderData?.farmData?.farmName} 
            poType={poType}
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

    </>
  );
}
