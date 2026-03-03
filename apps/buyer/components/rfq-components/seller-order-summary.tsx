'use client';

import React, { useState, useRef } from 'react';
import moment from 'moment';
import { Star } from 'apps/buyer/components/star/star';
import { ConfirmItemsModal } from 'apps/buyer/components/modal/confirm-items-modal';
import styles from './seller-order-summary.module.css';
import QRCodeModal from '../modal/qr-code-modal';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import SellerRatingSection, {
  SellerRatingSectionRef,
} from 'apps/buyer/app/(static)/purchase-order/components/SellerRatingSection';
import { MoreVertical } from 'lucide-react';
import { ThirdPartySection } from './third-party-section';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import ShipmentDetailsCard from 'apps/buyer/components/common/shipment-details-card';

interface SellerOrderSummaryProps {
  orderData: any;
  vendor?: any;
  isInTransit?: boolean;
  isProcessing?: boolean;
  quoteData?: {
    id?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number;
  };
  rfqData?: {
    id?: string;
    createdAt?: string;
  };
  poId?: string;
  packageDetails?: any[];
  onStartProcessing?: () => void;
  refetchOrderDetails?: any;
  onChangeRFQ?: (orderData: any) => void; // Callback for Change button
  onDisconnect?: (rfqId: string) => Promise<void>; // Called on confirm disconnect (before change mode)
  // Props for ThirdPartySection when in change mode
  showChangeSection?: boolean;
  rfqs?: any[];
  searchTerm?: string;
  setSearchTerm?: (term: string) => void;
  selectedRFQ?: string | null;
  handleToggleSelect?: (rfqId: string) => void;
  handleAssign?: () => void;
  isassigning?: boolean;
  getVendorName?: (rfq: any) => string;
  getBoxCount?: (rfq: any) => number;
  rfqloading?: boolean;
  readyItems?: number;
  mainOrderData?: any;
}

export default function SellerOrderSummary({
  orderData,
  vendor,
  isInTransit = false,
  isProcessing = false,
  quoteData,
  rfqData,
  poId,
  packageDetails,
  onStartProcessing,
  refetchOrderDetails,
  onChangeRFQ,
  onDisconnect,
  showChangeSection = false,
  rfqs,
  searchTerm,
  setSearchTerm,
  selectedRFQ,
  handleToggleSelect,
  handleAssign,
  isassigning,
  getVendorName,
  getBoxCount,
  rfqloading,
  readyItems,
  mainOrderData,
}: SellerOrderSummaryProps) {
  if (!orderData) return null;

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [disconnectLoading, setDisconnectLoading] = useState(false);
  const [pendingOrderDataForChange, setPendingOrderDataForChange] = useState<any>(null);
  const ratingSectionRef = useRef<SellerRatingSectionRef>(null);
  console.log(orderData);

  // Determine order status for button logic
  const orderStatus = orderData.orderStatus || '';
  const isOnHold =
    orderStatus === 'ON_HOLD' ||
    orderStatus === 'ONHOLD' ||
    orderStatus === 'OPEN';
  const isInTransitStatus =
    orderStatus === 'IN_TRANSIT' || orderStatus === 'INTRANSIT' || isInTransit;

  // Get vendor information - handle both seller and transx structures
  const seller = orderData.seller || orderData.transx || vendor;
  const businessName = seller?.businessName || orderData.title || 'N/A';
  const vendorImage = seller?.image || '';
  const rating = 5; // Default to 5 stars as shown in image

  // Format address
  const formatAddress = (address: any): string => {
    if (!address) return 'N/A';
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.postalCode,
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  };

  // Handle deliveryAddress array (from transxOrderDetails)
  const getDeliveryAddress = () => {
    if (
      orderData.deliveryAddress &&
      Array.isArray(orderData.deliveryAddress) &&
      orderData.deliveryAddress.length > 0
    ) {
      return orderData.deliveryAddress[0];
    }
    return orderData.deliveryAddress || orderData.pickupAddress;
  };

  const vendorAddress = formatAddress(
    seller?.address || getDeliveryAddress() || orderData.pickupAddress
  );

  // Prefer transport partner identity/address for the shipment header card.
  const carrierBusinessName =
    orderData?.transx?.businessName ||
    orderData?.transxOrderDetails?.[0]?.transx?.businessName ||
    orderData?.seller?.businessName ||
    vendor?.businessName ||
    orderData?.title ||
    'Transport Company';
  const carrierDisplayAddress = formatAddress(
    orderData?.transx?.address ||
      orderData?.transxOrderDetails?.[0]?.transx?.address ||
      orderData?.seller?.address ||
      vendor?.address ||
      getDeliveryAddress() ||
      orderData?.pickupAddress
  );

  // Format IDs
  const formatRfqId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('RFQ') ? idStr : `RFQ${idStr.slice(-6)}`;
  };

  const formatQuoteId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('QT') ? idStr : `QT${idStr.slice(-8)}`;
  };

  const formatPoId = (id: string | undefined): string => {
    if (!id) return 'N/A';
    const idStr = String(id);
    return idStr.startsWith('PO') ? idStr : `PO${idStr.slice(-7)}`;
  };

  // Get IDs - handle both sellerPo and transxPo structures
  const rfqId = formatRfqId(
    orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || rfqData?.id
  );
  const quotationId = formatQuoteId(
    orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || quoteData?.id
  );
  const poIdFormatted = formatPoId(
    orderData.sellerPo?.poId ||
      orderData.transxPo?.bstPOId ||
      orderData.transxPo?.ppdPOId ||
      orderData.mainOrderId ||
      poId
  );

  // Format dates
  const quotationDate = orderData.createdAt || rfqData?.createdAt || '';
  const formattedQuotationDate = quotationDate
    ? moment(quotationDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  const buyerAcceptedDate = orderData.updatedAt || orderData.createdAt || '';
  const formattedBuyerAcceptedDate = buyerAcceptedDate
    ? moment(buyerAcceptedDate).format('DD MMM YYYY h:mm A')
    : 'N/A';

  // Estimated delivery - use pickupDate or calculate from estimateTime
  const estimatedDelivery = orderData.pickupDate
    ? moment(orderData.pickupDate).format('DD MMM YYYY')
    : quoteData?.estimateTime
    ? moment(orderData.createdAt)
        .add(quoteData.estimateTime, 'days')
        .format('DD MMM YYYY')
    : 'N/A';

  // Pricing - handle transxOrderDetails structure
  const currency = orderData.currency || '$';
  const productQuotePrice =
    quoteData?.productQuotePrice ||
    orderData.item?.price ||
    orderData.subTotal ||
    0;
  const totalEstimatedValue =
    quoteData?.overallPrice ||
    orderData.total ||
    (orderData.subTotal || 0) +
      (orderData.taxTotal || 0) +
      (orderData.paymentFees || 0);

  // Driver and Vehicle information
  const assignedDriver =
    orderData.assignedDriver || orderData.driverData?.driverName || 'N/A';
  const vehicle =
    orderData.assignedVehicleNo ||
    orderData.vehicleData?.assignedVehicleNumber ||
    'N/A';

  // Map packageDetails to boxes array (extract packageName)
  const boxes =
    packageDetails && Array.isArray(packageDetails) && packageDetails.length > 0
      ? packageDetails
          .map(
            (pkg: any) =>
              pkg.packageName || `cargo${pkg.transxId || ''}-${pkg.id || ''}`
          )
          .filter(Boolean)
      : [];

  const handleTrackOrder = () => {
    window.location.href = `/app/active-order/track-order?id=${orderData?.id}`;
  };

  // Pending action: on this order (transx) or on any transxOrderDetails child when main order is passed
  const hasPendingAction =
    orderData?.pendingAction === true ||
    orderData?.transxOrderDetails?.some(
      (t: { pendingAction?: boolean }) => t?.pendingAction === true
    );

  return (
    <>
      {/* Pending Action Section - Show when pendingAction is true (this order or in transxOrderDetails) */}
      {hasPendingAction && orderData?.orderStatus !== 'DELIVERED' && !showChangeSection && (
        <div className={styles.pendingActionSection}>
          <div className={styles.pendingActionHeader}>
            <div className={styles.pendingActionInfo}>
              <div className={styles.pendingActionOrderId}>
                PO{orderData?.id || poId}
              </div>
              <div className={styles.pendingActionTitle}>
                {orderData?.title || 'Order'}
              </div>
            </div>
            <div className={styles.pendingActionButtons}>
              <button
                className={styles.changeButton}
                onClick={() => {
                  const rfqId = orderData?.transxPo?.rfqId;
                  if (rfqId && onDisconnect && onChangeRFQ) {
                    setPendingOrderDataForChange(orderData);
                    setShowDisconnectModal(true);
                  } else if (onChangeRFQ) {
                    onChangeRFQ(orderData);
                  }
                }}
              >
                Change
              </button>
              <button
                className={styles.pendingActionButton}
                onClick={() => {
                  // Navigate to order page with the order ID
                  const orderIdToNavigate = orderData?.id || poId;
                  window.location.href = `/app/active-order/${orderIdToNavigate}?PoType=Transx`;
                }}
              >
                Pending Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connect PO/RFQ Section - Show when Change button is clicked */}
      {showChangeSection && (
        <div className={styles.changeSection}>
          <ThirdPartySection
            readyItems={readyItems || 0}
            rfqs={rfqs || []}
            getVendorName={getVendorName || (() => '--')}
            getBoxCount={getBoxCount || (() => 0)}
            pickupDate={mainOrderData?.pickupDate || orderData?.pickupDate}
            rfqloading={rfqloading || false}
            handleToggleSelect={handleToggleSelect || (() => {})}
            handleAssign={handleAssign || (() => {})}
            selectedRFQ={selectedRFQ || ''}
            isassigning={isassigning || false}
            searchTerm={searchTerm || ''}
            setSearchTerm={setSearchTerm || (() => {})}
            orderData={orderData}
          />
        </div>
      )}

      {/* Keep review header/button card intact, then show shipment card below */}
      {!hasPendingAction &&
        !showChangeSection &&
        orderData?.orderStatus === 'DELIVERED' &&
        !orderData?.isReviewAdded ? (
          <>
            <ShipmentDetailsCard
              businessName={orderData.title || 'Transport Company'}
              address={formatAddress(orderData.pickupAddress)}
              isInTransitStatus={isInTransitStatus}
              isOnHold={isOnHold}
              isDelivered={orderData?.orderStatus === 'DELIVERED'}
              isReviewAdded={Boolean(orderData?.isReviewAdded)}
              isProcessing={isProcessing}
              rfqId={rfqId}
              quotationId={quotationId}
              formattedQuotationDate={formattedQuotationDate}
              poIdFormatted={poIdFormatted}
              formattedBuyerAcceptedDate={formattedBuyerAcceptedDate}
              estimatedDelivery={estimatedDelivery}
              currency={currency}
              productQuotePrice={productQuotePrice}
              totalEstimatedValue={totalEstimatedValue}
              assignedDriver={assignedDriver}
              vehicle={vehicle}
              onTrackOrder={handleTrackOrder}
              onAcceptOrder={() => setShowAcceptModal(true)}
              onStartProcessing={onStartProcessing}
              onSubmitFeedback={() => {
                if (ratingSectionRef.current) {
                  ratingSectionRef.current.submitFeedback();
                }
              }}
              showShipmentDetails={false}
            />
            <SellerRatingSection
              ref={ratingSectionRef}
              orderData={orderData}
              onSuccess={() => {
                if (refetchOrderDetails) {
                  refetchOrderDetails();
                }
              }}
            />
            <div style={{ marginTop: '12px' }}>
              <ShipmentDetailsCard
                businessName={carrierBusinessName}
                address={carrierDisplayAddress}
                isInTransitStatus={isInTransitStatus}
                isOnHold={isOnHold}
                isDelivered={orderData?.orderStatus === 'DELIVERED'}
                isReviewAdded={Boolean(orderData?.isReviewAdded)}
                isProcessing={isProcessing}
                rfqId={rfqId}
                quotationId={quotationId}
                formattedQuotationDate={formattedQuotationDate}
                poIdFormatted={poIdFormatted}
                formattedBuyerAcceptedDate={formattedBuyerAcceptedDate}
                estimatedDelivery={estimatedDelivery}
                currency={currency}
                productQuotePrice={productQuotePrice}
                totalEstimatedValue={totalEstimatedValue}
                assignedDriver={assignedDriver}
                vehicle={vehicle}
                onTrackOrder={handleTrackOrder}
                onAcceptOrder={() => setShowAcceptModal(true)}
                onStartProcessing={onStartProcessing}
                onSubmitFeedback={() => {
                  if (ratingSectionRef.current) {
                    ratingSectionRef.current.submitFeedback();
                  }
                }}
                useCompletionActionButtons={false}
                hideActions={true}
              />
            </div>
          </>
        ) : (
          !hasPendingAction &&
          !showChangeSection && (
            <ShipmentDetailsCard
              businessName={carrierBusinessName}
              address={carrierDisplayAddress}
              isInTransitStatus={isInTransitStatus}
              isOnHold={isOnHold}
              isDelivered={orderData?.orderStatus === 'DELIVERED'}
              isReviewAdded={Boolean(orderData?.isReviewAdded)}
              isProcessing={isProcessing}
              rfqId={rfqId}
              quotationId={quotationId}
              formattedQuotationDate={formattedQuotationDate}
              poIdFormatted={poIdFormatted}
              formattedBuyerAcceptedDate={formattedBuyerAcceptedDate}
              estimatedDelivery={estimatedDelivery}
              currency={currency}
              productQuotePrice={productQuotePrice}
              totalEstimatedValue={totalEstimatedValue}
              assignedDriver={assignedDriver}
              vehicle={vehicle}
              onTrackOrder={handleTrackOrder}
              onAcceptOrder={() => setShowAcceptModal(true)}
              onStartProcessing={onStartProcessing}
              onSubmitFeedback={() => {
                if (ratingSectionRef.current) {
                  ratingSectionRef.current.submitFeedback();
                }
              }}
              useCompletionActionButtons={false}
            />
          )
        )}

      <ConfirmItemsModal
        open={showAcceptModal}
        boxes={boxes.length > 0 ? boxes : ['No packages available']}
        onClose={() => setShowAcceptModal(false)}
        onScanQr={() => {
          setShowAcceptModal(false);
          setShowQrModal(true);
        }}
      />

      {showQrModal && (
        <QRCodeModal
          onClose={() => setShowQrModal(false)}
          setshowNftReceivedCard={setshowNftReceivedCard}
          setFlyDown={setFlyDown}
          transxOrderId={orderData?.id}
          displaydata={orderData}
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
          refetchData={() => {
            refetchOrderDetails();
          }}
          order={orderData}
          id={orderData?.id}
          name={
            orderData?.PoType === 'Seller'
              ? orderData?.seller?.businessName
              : orderData?.PoType === 'Ppd'
              ? orderData?.ppd?.businessName
              : orderData?.PoType === 'Transx'
              ? orderData?.transx?.businessName
              : ''
          }
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
        />
      )}

      {/* Disconnect confirmation modal (Change button) */}
      {showDisconnectModal && (
        <ConfirmationModal
          title="Confirm Disconnect"
          subtitle="Are you sure you want to disconnect?"
          btnName1="Yes"
          btnName2="No"
          loading={disconnectLoading}
          onClose={() => {
            setShowDisconnectModal(false);
            setPendingOrderDataForChange(null);
          }}
          successHandler={async () => {
            if (!pendingOrderDataForChange?.transxPo?.rfqId || !onDisconnect || !onChangeRFQ) return;
            setDisconnectLoading(true);
            try {
              await onDisconnect(pendingOrderDataForChange.transxPo.rfqId);
              onChangeRFQ(pendingOrderDataForChange);
              setShowDisconnectModal(false);
              setPendingOrderDataForChange(null);
            } catch {
              // Toast handled by parent
            } finally {
              setDisconnectLoading(false);
            }
          }}
        />
      )}
    </>
  );
}
