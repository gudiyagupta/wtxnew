'use client';

import React, { useState } from 'react';
import moment from 'moment';
import Image from 'next/image';
import { Globe, MoreVertical, Thermometer, Droplets } from 'lucide-react';
import { ConfirmItemsModal } from 'apps/buyer/components/modal/confirm-items-modal';
import QRCodeModal from '../modal/qr-code-modal';
import styles from './shipment-tracking-card.module.css';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import { WTX_LOGO_2 } from 'apps/buyer/assets';

interface ShipmentTrackingCardProps {
  orderData?: any;
  trackerList?: any[];
  onGenerateQR?: () => void;
  qrLoading?: boolean;
  refetchOrderDetails?: () => void;
  bottomContent?: React.ReactNode;
}

export default function ShipmentTrackingCard({
  orderData,
  trackerList = [],
  onGenerateQR,
  qrLoading = false,
  refetchOrderDetails,
  bottomContent,
}: ShipmentTrackingCardProps) {
  console.log("🚀 ~ ShipmentTrackingCard ~ orderData:", orderData)
  const [showItems, setShowItems] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);

  // Extract data from orderData
  const transx = orderData?.transx;
  const carrierImage =
    orderData?.transxImage ||
    WTX_LOGO_2;
  const transxPo = orderData?.transxPo;
  const pickupAddress = orderData?.pickupAddress;
  const deliveryAddress = orderData?.deliveryAddress?.[0];
  const buyer = orderData?.buyer;

  // Get trackerList from props or orderData
  const trackerDataList =
    trackerList.length > 0
      ? trackerList
      : orderData?.trackerList || orderData?.trackerData || [];

  // Extract IDs and dates
  const orderId = orderData?.id;
  const rfqId = transxPo?.rfqId || orderData?.transxPo?.rfqId;
  const quoteId = transxPo?.quoteId || orderData?.transxPo?.quoteId;
  const poId = transxPo?.poId || orderData?.transxPo?.poId || orderData?.id;
  const quotationDate = orderData?.createdAt;
  const buyerAcceptedDate =
    orderData?.changeLog?.find(
      (log: any) =>
        log.orderStatus === 'ACCEPTED' || log.message?.includes('Accepted')
    )?.timestamp || quotationDate;
  const pickupDate = orderData?.pickupDate || pickupAddress?.pickupDate;
  const expectedDeliveryDate =
    deliveryAddress?.pickupDate ||
    orderData?.deliveryDate ||
    orderData?.expectedDeliveryDate;
  // Extract pricing
  const productQuotePrice = orderData?.subTotal || 0;
  const totalEstimatedValue = orderData?.total || 0;
  const currency = orderData?.currency || '$';

  // Extract driver and vehicle info
  const assignedDriverName =
    pickupAddress?.assignedDriverName ||
    orderData?.assignedDriverName ||
    orderData?.driverData?.driverName;
  const assignedVehicleNumber = pickupAddress?.assignedVehicleNumber;
  const assignedVehicleType =
    pickupAddress?.assignedVehicleType ||
    `${orderData?.assignedVehicleType} - ${orderData?.assignedVehicleNumber}`;
  const driverPhone = pickupAddress?.phone || transx?.phone;

  // Extract status and other info
  const orderStatus = orderData?.orderStatus;

  // Check status conditions
  const isReadyForPickup =
    orderStatus === 'READY_FOR_PICKUP' ||
    orderStatus === 'READY_FOR_PICKUP_BUYER' ||
    orderStatus === 'DRIVER_CONFIRMED';
  const isDirectDeliveryFlow = Boolean(
    orderData?.isBuyerToBuyerDelivery || orderData?.isBuyerToPPDDelivery
  );
  const isInTransit = ['IN_TRANSIT', 'IN_TRANSIT_BUYER'].includes(orderStatus) && isDirectDeliveryFlow;
  // Track Order only depends on the shipment being picked up — BSPG orders are not
  // flagged as direct delivery, so gating it on isDirectDeliveryFlow hid the button there.
  const canTrackOrder = ['IN_TRANSIT', 'IN_TRANSIT_BUYER', 'IN_TRANSIT_PPD'].includes(
    orderStatus
  );

  // orderData.packageDetails sometimes arrives as a raw JSON string rather than an array
  const parsePackageDetails = (packageDetails: any): any[] => {
    if (!packageDetails) return [];
    if (Array.isArray(packageDetails)) return packageDetails;
    if (typeof packageDetails === 'string') {
      try {
        const parsed = JSON.parse(packageDetails);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };
  const packageDetailsList = parsePackageDetails(orderData?.packageDetails);
  const hasPackageDetails = packageDetailsList.length > 0;

  // Helper function to format address
  const formatAddress = (address?: any) => {
    if (!address) return 'N/A';
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.postalCode || address.pincode,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(' ') : 'N/A';
  };

  // Helper function to format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return moment(dateString).format('DD MMM YYYY h:mm A');
    } catch {
      return 'N/A';
    }
  };

  // Helper function to format driver name
  const formatDriverName = () => {
    if (assignedDriverName) return assignedDriverName;
    return 'N/A';
  };

  // Helper function to format vehicle
  const formatVehicle = () => {
    if (assignedVehicleType && assignedVehicleNumber) {
      return `${assignedVehicleType} ${assignedVehicleNumber}`;
    }
    if (assignedVehicleNumber) return assignedVehicleNumber;
    if (assignedVehicleType) return assignedVehicleType;
    return 'N/A';
  };

  // Format buyer address
  const buyerAddressFormatted = buyer?.address
    ? formatAddress(buyer.address)
    : 'N/A';

  // Map packageDetails to boxes array (extract packageName)
  const boxes =
    orderData?.packageDetails &&
      Array.isArray(orderData.packageDetails) &&
      orderData.packageDetails.length > 0
      ? orderData.packageDetails
        .map(
          (pkg: any) =>
            pkg.packageName || `cargo${pkg.transxId || ''}-${pkg.id || ''}`
        )
        .filter(Boolean)
      : [];

  return (
    <div className={styles.shipmentCard}>
      {/* Carrier Section */}
      <div className={styles.carrierSection}>
        <div className={styles.carrierInfo}>
          <div className={styles.carrierLogo}>
            <Image
              src={carrierImage}
              alt={transx?.businessName || 'Transport Company'}
              className={styles.carrierLogoImage}
              width={48}
              height={48}
              unoptimized
            />
          </div>
          <div className={styles.carrierDetails}>
            <div className={styles.carrierHeader}>
              <h3 className={styles.carrierName}>
                {transx?.businessName || 'Transport Company'}
              </h3>
              <div className={styles.ratingStars}>
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={`star-${i}`}
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill={i < 4 ? '#FFB800' : '#E5E7EB'}
                    className={styles.starIcon}
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>
            </div>
            <p className={styles.carrierAddress}>{buyerAddressFormatted}</p>
          </div>
        </div>
        <div className={styles.carrierActions}>
          {isReadyForPickup && isDirectDeliveryFlow && (
            <button
              className={styles.generateQRButton}
              onClick={onGenerateQR}
              disabled={qrLoading || !onGenerateQR}
            >
              {qrLoading ? 'Generating...' : 'Generate QR Code'}
            </button>
          )}
          {canTrackOrder && (
            <button
              className={styles.actionButton}
              onClick={() => {
                window.location.href = `/app/active-order/track-order?id=${orderId}`;
              }}
            >
              Track Order
            </button>
          )}
          {isInTransit && !orderData?.isBuyerToPPDDelivery && (
            <button
              className={styles.actionButton}
              onClick={() => setShowAcceptModal(true)}
            >
              Scan QR
            </button>
          )}
        </div>
      </div>

      {/* Shipment Details Section */}
      <div className={styles.shipmentDetails}>
        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>RFQ ID</span>
            <span className={styles.detailValue}>{rfqId || 'N/A'}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation ID</span>
            <span className={styles.detailValue}>{quoteId || 'N/A'}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Quotation Date</span>
            <span className={styles.detailValue}>
              {formatDate(quotationDate)}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>PO ID</span>
            <span className={styles.detailValue}>{poId || 'N/A'}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Buyer Accepted Dated</span>
            <span className={styles.detailValue}>
              {formatDate(buyerAcceptedDate)}
            </span>
          </div>
          <div
            style={{
              height: '1px',
              backgroundColor: '#E5E7EB',
              margin: '12px 0',
            }}
          ></div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Pickup Date time</span>
            <span className={styles.detailValue}>{formatDate(pickupDate)}</span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Expected Delivery</span>
            <span className={styles.detailValue}>
              {formatDate(expectedDeliveryDate)}
            </span>
          </div>
        </div>
        <div className={styles.detailsColumn}>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Estimated Delivery (days)
            </span>
            <span className={styles.detailValue}>
              {orderData?.estimateTime != null ? orderData.estimateTime : 'N/A'}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Product Quote Price ({currency})
            </span>
            <span className={styles.detailValue}>
              {currency}
              {productQuotePrice}
            </span>
          </div>
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>
              Total Estimated Value ({currency})
            </span>
            <span className={styles.detailValue}>
              {currency}
              {totalEstimatedValue}
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Assigned Driver</span>
            <span className={styles.detailValue}>
              {assignedDriverName !== 'N/A' ? (
                <a>
                  {assignedDriverName}
                </a>
              ) : (
                assignedDriverName
              )}
            </span>
          </div>

          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>Vehicle</span>
            <span className={styles.detailValue}>{formatVehicle()}</span>
          </div>
        </div>
      </div>

      {/* View Items Link */}
      {hasPackageDetails && (
        <div className={styles.viewItemsSection}>
          <button
            className={styles.viewItemsLink}
            onClick={() => setShowItems(!showItems)}
          >
            {showItems ? 'Close Items' : 'View Items'}
          </button>

          {/* Items Table */}
          {showItems && (
            <div className={styles.itemsTableContainer}>
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Box</th>
                    <th>Tracker Info</th>
                    <th>Temperature / Humidity</th>
                    <th>Last Update</th>
                  </tr>
                </thead>
                <tbody>
                  {packageDetailsList.map((pkg: any, index: number) => {
                    // Find matching tracker info for this package
                    const trackerInfo = trackerDataList?.find(
                      (tracker: any) => tracker.packageName === pkg.packageName
                    );

                    const formatLastUpdate = (dateString?: string) => {
                      if (!dateString) return '--';
                      try {
                        return moment(dateString).format(
                          'h:mm:ss A D MMM YYYY'
                        );
                      } catch {
                        return '--';
                      }
                    };

                    // Only show temperature/humidity if trackerInfo exists
                    const hasTemperature =
                      trackerInfo?.temperature !== undefined &&
                      trackerInfo?.temperature !== null;
                    const hasHumidity =
                      trackerInfo?.humidity !== undefined &&
                      trackerInfo?.humidity !== null;
                    const hasLastUpdate = trackerInfo?.lastUpdatedAt;

                    return (
                      <tr key={index}>
                        <td>{pkg.packageName || '--'}</td>
                        <td>
                          {trackerInfo?.trackerId || pkg.transxId || '--'}
                        </td>
                        <td>
                          {hasTemperature || hasHumidity ? (
                            <div className={styles.tempHumidityCell}>
                              {hasTemperature && (
                                <span className={styles.tempHumidityItem}>
                                  <Thermometer
                                    size={14}
                                    className={styles.inlineIcon}
                                  />
                                  {trackerInfo.temperature} °C
                                </span>
                              )}
                              {hasHumidity && trackerInfo && (
                                <span className={styles.tempHumidityItem}>
                                  <Droplets
                                    size={14}
                                    className={styles.inlineIcon}
                                  />
                                  {trackerInfo.humidity?.toFixed(2)}%
                                </span>
                              )}
                            </div>
                          ) : (
                            '--'
                          )}
                        </td>
                        <td>
                          <div className={styles.lastUpdateCell}>
                            <span>
                              {hasLastUpdate
                                ? formatLastUpdate(trackerInfo.lastUpdatedAt)
                                : '--'}
                            </span>
                            {trackerInfo?.trackerId ? (
                              <>
                                <button className={styles.activeBadge}>
                                  Active
                                </button>
                                <button className={styles.moreButtonSmall}>
                                  <MoreVertical size={14} />
                                </button>
                              </>
                            ) : (
                              <button className={styles.activeBadge}>
                                Not Found
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {bottomContent && (
        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px', marginTop: '16px' }}>
          {bottomContent}
        </div>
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
          type="b2b"
          setshowNftReceivedCard={setshowNftReceivedCard}
          setFlyDown={setFlyDown}
          transxOrderId={orderData?.id}
          displaydata={orderData}
          onConfirmSuccess={() => {
            refetchOrderDetails?.();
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
          refetchData={() => {
            refetchOrderDetails?.();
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
