'use client';

import React, { useState } from 'react';
import moment from 'moment';
import { Star } from 'apps/buyer/components/star/star';
import { ConfirmItemsModal } from 'apps/buyer/components/modal/confirm-items-modal';
import styles from './seller-order-summary.module.css';
import QRCodeModal from '../modal/qr-code-modal';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import SellerRatingSection from 'apps/buyer/app/(static)/purchase-order/components/SellerRatingSection';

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
  refetchOrderDetails?: any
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
}: SellerOrderSummaryProps) {
  if (!orderData) return null;

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);

  // Determine order status for button logic
  const orderStatus = orderData.orderStatus || '';
  const isOnHold = orderStatus === 'ON_HOLD' || orderStatus === 'ONHOLD'||orderStatus==='OPEN';
  const isInTransitStatus = orderStatus === 'IN_TRANSIT' || orderStatus === 'INTRANSIT' || isInTransit;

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
    if (orderData.deliveryAddress && Array.isArray(orderData.deliveryAddress) && orderData.deliveryAddress.length > 0) {
      return orderData.deliveryAddress[0];
    }
    return orderData.deliveryAddress || orderData.pickupAddress;
  };

  const vendorAddress = formatAddress(
    seller?.address || 
    getDeliveryAddress() || 
    orderData.pickupAddress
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
    orderData.sellerPo?.rfqId || 
    orderData.transxPo?.rfqId || 
    rfqData?.id
  );
  const quotationId = formatQuoteId(
    orderData.sellerPo?.quoteId || 
    orderData.transxPo?.quoteId || 
    quoteData?.id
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
    ? moment(orderData.createdAt).add(quoteData.estimateTime, 'days').format('DD MMM YYYY')
    : 'N/A';

  // Pricing - handle transxOrderDetails structure
  const currency = orderData.currency || '$';
  const productQuotePrice = quoteData?.productQuotePrice || orderData.item?.price || orderData.subTotal || 0;
  const totalEstimatedValue = quoteData?.overallPrice || orderData.total || (orderData.subTotal || 0) + (orderData.taxTotal || 0) + (orderData.paymentFees || 0);

  // Driver and Vehicle information
  const assignedDriver = orderData.assignedDriverName || orderData.driverData?.driverName || 'N/A';
  const vehicle = orderData.assignedVehicleNumber || orderData.vehicleData?.vehicleNumber || 'N/A';

  // Map packageDetails to boxes array (extract packageName)
  const boxes = packageDetails && Array.isArray(packageDetails) && packageDetails.length > 0
    ? packageDetails.map((pkg: any) => pkg.packageName || `cargo${pkg.transxId || ''}-${pkg.id || ''}`).filter(Boolean)
    : [];

  const handleTrackOrder = () => {
    const id = orderData?.id || orderData?.sellerPo?.poId || poIdFormatted;
    if (!id) return;
    window.location.href = `/app/orders/track-order/${id}`;
  };

  return (
    <div className={styles.summaryContainer}>
      {/* Company Header Section */}
      <div className={styles.companyHeader}>
        <div className={styles.companyInfo}>
          <div className={styles.logoContainer}>
            {vendorImage ? (
              <img src={vendorImage} alt={businessName} className={styles.logo} />
            ) : (
              <div className={styles.logoPlaceholder}>
                {businessName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className={styles.companyDetails}>
            <h3 className={styles.companyName}>{businessName}</h3>
            <div className={styles.ratingContainer}>
              <Star rating={rating} maxRating={5} />
            </div>
            <p className={styles.companyAddress}>{vendorAddress}</p>
          </div>
        </div>
        <div className={styles.headerActions}>
          {isInTransitStatus ? (
            <div className={styles.inTransitActions}>
              <button className={styles.secondaryButton} onClick={handleTrackOrder}>
                Track Order
              </button>
              <button
                className={styles.primaryButton}
                onClick={() => setShowAcceptModal(true)}
              >
                Accept Order
              </button>
            </div>
          ) : isOnHold ? (
            <button
              className={styles.startProcessingButton}
              onClick={onStartProcessing}
              disabled={isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Start Processing'}
            </button>
          ) : orderData?.orderStatus === 'DELIVERED' ? 
           <button
          className={styles.primaryButton}
          
        >
          Submit
        </button> : null}
        </div>
      </div>

      {/* Transaction Details Section */}
      {
        orderData?.orderStatus === 'DELIVERED'? (
          <>
          <SellerRatingSection/>
          </>
        )
      :
      <>
      <div className={styles.transactionDetails}>
        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>RFQ ID:</span>
            <span className={styles.detailValue}>{rfqId}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation ID:</span>
            <span className={styles.detailValue}>{quotationId}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation Date:</span>
            <span className={styles.detailValue}>{formattedQuotationDate}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>PO ID:</span>
            <span className={styles.detailValue}>{poIdFormatted}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Buyer Accepted Dated:</span>
            <span className={styles.detailValue}>{formattedBuyerAcceptedDate}</span>
          </div>
        </div>
        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Estimated Delivery (days):</span>
            <span className={styles.detailValue}>{estimatedDelivery}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Product Quote Price ($):</span>
            <span className={styles.detailValue}>
              {currency} {productQuotePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Total Estimated Value ($):</span>
            <span className={styles.detailValue}>
              {currency} {totalEstimatedValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Assigned Drive:</span>
            <span className={styles.detailValue}>
              {assignedDriver !== 'N/A' ? (
                <a href="#" className={styles.driverLink} onClick={(e) => e.preventDefault()}>
                  {assignedDriver}
                </a>
              ) : (
                assignedDriver
              )}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Vehicle:</span>
            <span className={styles.detailValue}>{vehicle}</span>
          </div>
        </div>
      </div>
      </>
}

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
          
            refetchData={()=>{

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
    </div>
  );
}

