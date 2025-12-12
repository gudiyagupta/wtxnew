'use client';

import { useState } from 'react';
import moment from 'moment';
import { MoreVertical, Thermometer, Droplets } from 'lucide-react';
import RFQStatusTracker from '../rfq-components/rfq-status-tracker';
import styles from './shipment-tracking-card.module.css';

interface PackageDetail {
  packageName: string;
  transxId?: string;
  unit?: string;
  length?: number;
  width?: number;
  weight?: number;
  height?: number;
  measurementUnit?: string;
}

interface TrackerInfo {
  trackerId?: string;
  name?: string;
  packageName?: string;
  temperature?: number;
  humidity?: number;
  lastUpdatedAt?: string;
}

interface TransxData {
  businessName?: string;
  address?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  phone?: string;
  email?: string;
}

interface DriverData {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface VehicleData {
  vehicleNumber?: string;
  vehicleType?: string;
}

interface ShipmentTrackingCardProps {
  poId: string;
  orderStatus: string;
  orderId: string;
  rfqType: string;
  title?: string; // Transport company name
  transx?: TransxData;
  pickupAddress?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string;
  };
  driverData?: DriverData;
  vehicleData?: VehicleData;
  packageDetails?: PackageDetail[];
  trackerList?: TrackerInfo[];
  pickupDate?: string;
  nftHolder?: string;
  deliveryDate?: string;
  isAllItemsAdded?: any;
  onPostSecondaryMarket?: () => void;
  onStatusUpdate?: () => void;
  onShippingLabel?: () => void;
  onAddItems?: (rfqId?: string) => void;
  onGenerateQR?: () => void;
  onComm?: () => void;
  transxPo?: {
    rfqId?: string;
    poId?: string;
    quoteId?: string;
  };
}

export default function ShipmentTrackingCard({
  poId,
  nftHolder,
  orderStatus,
  orderId,
  rfqType,
  title,
  transx,
  pickupAddress,
  isAllItemsAdded,
  driverData,
  vehicleData,
  packageDetails = [],
  trackerList = [],
  pickupDate,
  deliveryDate,
  onPostSecondaryMarket,
  onStatusUpdate,
  onShippingLabel,
  onAddItems,
  onGenerateQR,
  onComm,
  transxPo,
}: ShipmentTrackingCardProps) {
  const [showItems, setShowItems] = useState(false);

  const formatAddress = (address?: ShipmentTrackingCardProps['pickupAddress']) => {
    if (!address) return 'N/A';
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode,
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  };

  const formatDriverName = () => {
    if (!driverData) return 'N/A';
    const firstName = driverData.firstName || '';
    const lastName = driverData.lastName || '';
    return `${firstName} ${lastName}`.trim() || 'N/A';
  };

  const formatVehicle = () => {
    if (!vehicleData) return 'N/A';
    const type = vehicleData.vehicleType || '';
    const number = vehicleData.vehicleNumber || '';
    return `${type} ${number}`.trim() || 'N/A';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return moment(dateString).format('DD MMM YYYY');
    } catch {
      return 'N/A';
    }
  };

  // Check if transxOrderDetails has data (transx or title exists)
  const hasTransxOrderDetails = !!(transx || title);
  
  // Check if items are added (packageDetails has items)
  const hasItemsAdded = packageDetails && packageDetails.length > 0;

  // Check if order status is READY_FOR_PICKUP_SELLER
  const isReadyForPickupSeller = orderStatus === 'READY_FOR_PICKUP_SELLER';
  const isInTransit = orderStatus === 'IN_TRANSIT';
  return (
    <div className={styles.shipmentCard}>
      {/* Header */}
      <div className={styles.cardHeader}>
        <h2 className={styles.poId}>{poId}</h2>
        <div className={styles.currentOwner}>Current Owner - { nftHolder || 'N/A' }</div>
      </div>

      {/* Progress Timeline */}
      <div className={styles.progressSection}>
        <RFQStatusTracker
          currentStatus={orderStatus}
          orderId={orderId}
          rfqType={rfqType}
          poId={poId}
          onPostSecondaryMarket={onPostSecondaryMarket}
          onStatusUpdate={onStatusUpdate}
        />
      </div>


      {/* Carrier Information Section - Only show when transxOrderDetails has data */}
      {hasTransxOrderDetails && (
        <>
          <div className={styles.carrierSection}>
            <div className={styles.carrierInfo}>
              <div className={styles.carrierLogo}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className={styles.flameIcon}
                >
                  <path
                    d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z"
                    fill="url(#flameGradient)"
                  />
                  <defs>
                    <linearGradient id="flameGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FF8C00" />
                      <stop offset="100%" stopColor="#FFD700" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className={styles.carrierDetails}>
                <div className={styles.carrierHeader}>
                  <h3 className={styles.carrierName}>
                    {title || transx?.businessName || 'Transport Company'}
                  </h3>
                  <div className={styles.ratingStars}>
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={`star-${i}`}
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={i < 4 ? "#FFB800" : "#E5E7EB"}
                        className={styles.starIcon}
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    ))}
                  </div>
                </div>
                <p className={styles.carrierAddress}>
                  {formatAddress(pickupAddress)}
                </p>
              </div>
            </div>
            <div className={styles.carrierActions}>
              {/* Show Add Items when status is READY_FOR_PICKUP_SELLER and no items added */}
              {isReadyForPickupSeller && !isAllItemsAdded && onAddItems && (
                <button className={styles.actionButton} onClick={() => onAddItems(transxPo?.rfqId)}>
                  Add Items
                </button>
              )}
              {/* Show Generate QR when status is READY_FOR_PICKUP_SELLER and items are added */}
              {isReadyForPickupSeller && isAllItemsAdded && onGenerateQR && (
                <button className={styles.generateQRButton} onClick={onGenerateQR}>
                  Generate QR
                </button>
              )}
                {isInTransit && (

              <button
              className={styles.actionButton} 
                // className={styles.primaryButton}
                onClick={() => {
                  // Navigate to track order page
                  window.location.href = `/app/active-order/track-order?id=${orderId}`;
                 
                }}
              >
                Track Order
              </button>
            
          )}
              {/* {onShippingLabel && (
            <button className={styles.actionButton} onClick={onShippingLabel}>
              Shipping Label
            </button>
               )} */}
              <button className={styles.moreButton}>
                <MoreVertical size={16} />
              </button>
            </div>
          </div>

          {/* Shipment Details Section - Only show when transxOrderDetails has data */}
          <div className={styles.shipmentDetails}>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>PO ID</span>
                <span className={styles.detailValue}>{poId}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Expected Pickup Date</span>
                <span className={styles.detailValue}>{formatDate(pickupDate)}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Expected Delivery Date</span>
                <span className={styles.detailValue}>{formatDate(deliveryDate)}</span>
              </div>
            </div>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Assigned Drive</span>
                <span className={styles.detailValueLink}>{formatDriverName()}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Connect Number</span>
                <span className={styles.detailValue}>{driverData?.phone || 'N/A'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Vehicle</span>
                <span className={styles.detailValue}>{formatVehicle()}</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* View Items Link */}
      {packageDetails?.length > 0 && (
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
                    <th>Temperate Date</th>
                    <th>Last Update</th>
                  </tr>
                </thead>
                <tbody>
                  {packageDetails && packageDetails.length > 0 ? (
                    packageDetails.map((pkg, index) => {
                      // Find matching tracker info for this package
                      const trackerInfo = trackerList?.find(
                        (tracker) => tracker.packageName === pkg.packageName
                      );
                      
                      const formatLastUpdate = (dateString?: string) => {
                        if (!dateString) return '--';
                        try {
                          return moment(dateString).format('h:mm:ss A D MMM YYYY');
                        } catch {
                          return '--';
                        }
                      };

                      // Only show temperature/humidity if trackerInfo exists
                      const hasTemperature = trackerInfo?.temperature !== undefined && trackerInfo?.temperature !== null;
                      const hasHumidity = trackerInfo?.humidity !== undefined && trackerInfo?.humidity !== null;
                      const hasLastUpdate = trackerInfo?.lastUpdatedAt;

                      return (
                        <tr key={index}>
                          <td>{pkg.packageName || '--'}</td>
                          <td>{trackerInfo?.trackerId || pkg.transxId || '--'}</td>
                          <td>
                            {(hasTemperature || hasHumidity) ? (
                              <div className={styles.tempHumidityCell}>
                                {hasTemperature && (
                                  <span className={styles.tempHumidityItem}>
                                    <Thermometer size={14} className={styles.inlineIcon} />
                                    {trackerInfo.temperature} °C
                                  </span>
                                )}
                                {hasHumidity && trackerInfo && (
                                  <span className={styles.tempHumidityItem}>
                                    <Droplets size={14} className={styles.inlineIcon} />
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
                              <span>{hasLastUpdate ? formatLastUpdate(trackerInfo.lastUpdatedAt) : '--'}</span>
                              {trackerInfo?.trackerId ? (
                                <>
                                  <button className={styles.activeBadge}>Active</button>
                                  <button className={styles.moreButtonSmall}>
                                    <MoreVertical size={14} />
                                  </button>
                                </>
                              ) : (
                                <button className={styles.activeBadge}>Not Found</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} style={{ textAlign: 'center', padding: '20px', color: '#667085' }}>
                        No package details available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

