'use client';

import { useState, forwardRef, type ReactNode, useEffect } from 'react';
import { MoreVertical, Thermometer, Droplets } from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client';
import { CONFIRM_PICKUP_DATE, GET_CURRENT_ORDER_STATUS_BY_ORDER_ID } from 'apps/ppd/graphql/queries/new-rfq';
import { DynamicThirdPartyLogisticsAccordion, PpdStepper } from '@wtx/shared/ui';
import styles from './shipment-tracking-card.module.css';
import { UPDATE_ORDER_STATUS, UPDATE_PPD_PROCESSING } from 'apps/ppd/graphql/queries/new-rfq';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import moment from 'moment';
import DATEPICKER_ICON from 'apps/ppd/assets/datepicker.png';
import toast from 'react-hot-toast';
import SellerRatingSection from './SellerRatingSection';
import PpdAdditionalProduct, { RfqTooltip } from './ppd-additional-product';
const CustomDateInput = forwardRef<HTMLInputElement, any>(
  ({ value, onClick, placeholder }, ref) => (
    <div className={styles.customDateInputWrapper} onClick={onClick}>
      <img
        src={
          typeof DATEPICKER_ICON === 'string'
            ? DATEPICKER_ICON
            : DATEPICKER_ICON?.src
        }
        alt="datePicker"
        className={styles.calendarIconLeft}
      />
      <input
        ref={ref}
        type="text"
        value={value || ''}
        placeholder={placeholder}
        readOnly
        className={styles.dateInputField}
      />
    </div>
  )
);
CustomDateInput.displayName = 'CustomDateInput';

interface PackageDetail {
  packageName: string;
  transxId?: string;
  assignedAt?: string;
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
  orderDetailsData?: any;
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
  transxOrderDetails?: any;
  additionalRequiredProduct?: any;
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
  /** 'full' = entire card; 'headerAndStepperOnly' = header + stepper + status sections only; 'contentOnly' = carrier + shipment details only (for multi-transx single box) */
  variant?: 'full' | 'headerAndStepperOnly' | 'contentOnly';
  /** From transxOrderDetails: driver/vehicle fields (take precedence over driverData/vehicleData) */
  assignedDriverName?: string | null;
  assignedDriverPhone?: string | null;
  assignedVehicleNumber?: string | null;
}
const ppdSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  // 'On Hold',
  'Process',
  'Deliver to PPD',
  'Processing',
  'Ready To Pick-up',
  'In Transit',
  'Delivered',
];
const PPD_COMMUNICATION_STAGE_COUNT = 6;
export default function ShipmentTrackingCard({
  additionalRequiredProduct,
  transxOrderDetails,
  orderDetailsData,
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
  variant = 'full',
  assignedDriverName,
  assignedDriverPhone,
  assignedVehicleNumber,
}: ShipmentTrackingCardProps) {
  const [showItems, setShowItems] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmPickupDate] = useMutation(CONFIRM_PICKUP_DATE);

  // Date picker state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDateConfirmed, setIsDateConfirmed] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(true);
  const [isConfirmingDate, setIsConfirmingDate] = useState(false);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [updateOrderStatusProcessing] = useMutation(UPDATE_PPD_PROCESSING);
  // API: Get Current Order Status by RFQ ID
  const rfqId = transxPo?.rfqId;
  const { data: orderStatusData, refetch: refetchOrderStatus } = useQuery(
    GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
    {
      variables: {
        orderId: orderId || null,
      },
      fetchPolicy: 'network-only',
    }
  );

  // Get status and timeline from API or use prop
  const statusPayload = orderStatusData?.getCurrentOrderStatus?.data;
  const apiStatus = statusPayload?.orderStatus;
  const timeline = {
    ...statusPayload?.timeline,
    TotalInboundUnits: statusPayload?.TotalInboundUnits,
    InboundDelivered: statusPayload?.InboundDelivered,
    InboundInTransit: statusPayload?.InboundInTransit,
    TotalTransxUnits: statusPayload?.TotalTransxUnits,
    TransxDelivered: statusPayload?.TransxDelivered,
    TransxInTransit: statusPayload?.TransxInTransit,
    TransxReadyForPickUp: statusPayload?.TransxReadyForPickUp,
  };
  const statusToUse = apiStatus || orderStatus;

  const formatAddress = (
    address?: ShipmentTrackingCardProps['pickupAddress']
  ) => {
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

  const displayDriverName = (assignedDriverName ?? formatDriverName()) === 'N/A' ? 'Not Assigned' : (assignedDriverName ?? formatDriverName()) || 'Not Assigned';
  const displayDriverPhone = assignedDriverPhone ?? driverData?.phone ?? 'N/A';
  const displayVehicleNumber = (assignedVehicleNumber ?? formatVehicle()) || 'N/A';

  // Check if order status is READY_FOR_PICKUP_SELLER
  const isReadyForPickupSeller = orderStatus === 'READY_FOR_PICKUP_PPD';
  const isInTransit = orderStatus === 'IN_TRANSIT';

  // contentOnly: only carrier + shipment details (used when multiple transx in one box)
  if (variant === 'contentOnly') {
    return (
      <div className={styles.transxDetailBlock}>
        <div className={styles.carrierSection}>
          <div className={styles.carrierInfo}>
            <div className={styles.carrierLogo}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.flameIcon}>
                <path d="M12 2C8 2 6 5 6 8C6 10.5 7.5 12.5 9 14C10.5 15.5 12 17 12 19C12 17 13.5 15.5 15 14C16.5 12.5 18 10.5 18 8C18 5 16 2 12 2Z" fill="url(#flameGradient)" />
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
                <h3 className={styles.carrierName}>{title || transx?.businessName || 'Transport Company'}</h3>
                <div className={styles.ratingStars}>
                  {[...Array(5)].map((_, i) => (
                    <svg key={`star-${i}`} width="16" height="16" viewBox="0 0 24 24" fill={i < 4 ? '#FFB800' : '#E5E7EB'} className={styles.starIcon}>
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                </div>
              </div>
              <p className={styles.carrierAddress}>{formatAddress(pickupAddress)}</p>
            </div>
          </div>
          <div className={styles.carrierActions}>
            {isReadyForPickupSeller && !isAllItemsAdded && onAddItems && (
              <button className={styles.actionButton} onClick={() => onAddItems(transxPo?.rfqId)}>Add Items</button>
            )}
            {isReadyForPickupSeller && isAllItemsAdded && onShippingLabel && (
              <button className={styles.actionButton} onClick={onShippingLabel}>Shipping Label</button>
            )}
            {isReadyForPickupSeller && isAllItemsAdded && onGenerateQR && (
              <button className={styles.generateQRButton} onClick={onGenerateQR}>Generate QR</button>
            )}
            {isInTransit && (
              <button className={styles.actionButton} onClick={() => { window.location.href = `/app/active-order/track-order?id=${orderId}`; }}>Track Order</button>
            )}
            {(orderStatus === 'PAYMENT_INITIATED' || orderStatus === 'OPEN') && (
              <div className={styles.underProcessingBadge}>
                <span className={styles.badgeText}>Under Processing</span>
                <RfqTooltip description="Waiting for buyer to initiate processing. Order will become active once buyer starts processing." />
              </div>
            )}
            <button className={styles.moreButton}><MoreVertical size={16} /></button>
          </div>
        </div>
        <div className={styles.shipmentDetails}>
          <div className={styles.detailsColumn}>
            <div className={styles.detailRow}><span className={styles.detailLabel}>PO ID</span><span className={styles.detailValue}>{poId}</span></div>
            <div className={styles.detailRow}><span className={styles.detailLabel}>Expected Pickup Date</span><span className={styles.detailValue}>{formatDate(pickupDate)}</span></div>
            <div className={styles.detailRow}><span className={styles.detailLabel}>Expected Delivery Date</span><span className={styles.detailValue}>{formatDate(deliveryDate)}</span></div>
          </div>
          <div className={styles.detailsColumn}>
            <div className={styles.detailRow}><span className={styles.detailLabel}>Assigned Driver</span><span className={styles.detailValueLink}>{displayDriverName}</span></div>
            <div className={styles.detailRow}><span className={styles.detailLabel}>Contact Number</span><span className={styles.detailValue}>{displayDriverPhone}</span></div>
            <div className={styles.detailRow}><span className={styles.detailLabel}>Vehicle</span><span className={styles.detailValue}>{displayVehicleNumber}</span></div>
          </div>
        </div>
      </div>
    );
  }

  const canShowPackageSection =
    statusToUse === 'READY_FOR_PICKUP_PPD' ||
    statusToUse === 'IN_TRANSIT' ||
    statusToUse === 'DELIVERED_TO_PPD' ||
    orderStatus === 'READY_FOR_PICKUP_PPD' ||
    orderStatus === 'IN_TRANSIT' ||
    orderStatus === 'DELIVERED_TO_PPD';

  useEffect(() => {
    if (packageDetails?.length > 0 && canShowPackageSection) {
      setShowItems(true);
    }
  }, [packageDetails, canShowPackageSection]);

  const inner = (
    <>
      {/* Header */}
      <div className={styles.cardHeader}>
        <h2 className={styles.poId}>PO{' '}{poId}</h2>
        <div className={styles.currentOwner}>
          Current Owner - {(orderDetailsData?.currentLocationStatus || orderStatusData?.getCurrentOrderStatus?.data?.currentLocationStatus || 'N/A')?.toUpperCase()}
        </div>
      </div>

      {/* Progress Timeline */}
      <div className={styles.progressSection}>
        <PpdStepper
          currentStatus={statusToUse}
          timeline={timeline}
          steps={ppdSteps}
          communicationStageCount={PPD_COMMUNICATION_STAGE_COUNT}
        />
      </div>
      {
        orderDetailsData?.logisticsBy === 'ThirdParty' && (
          <DynamicThirdPartyLogisticsAccordion orderData={orderDetailsData} currentStatus={statusToUse}
          />
        )
      }

      {/* Additional Required Products Section - Show when status is PROCESS */}
      {statusToUse === 'PROCESS' && (
        <PpdAdditionalProduct
          additionalRequiredProduct={additionalRequiredProduct}
          driverData={driverData}
          vehicleData={vehicleData}
        />
      )}

      {/* Date Selection Section - Show when status is OPEN */}
      {statusToUse === 'DELIVERED_TO_PPD' && (
        <div className={styles.paymentVerifiedSection}>
          <>
            <p className={styles.paymentVerifiedMessage}>
              Order Delivered to PPD. You can now start processing this order.
            </p>

            <button
              className={styles.startProcessingButton}
              onClick={async () => {
                if (!orderId) {
                  toast.error('Order ID is required');
                  return;
                }

                setIsProcessing(true);
                try {
                  const { data } = await updateOrderStatusProcessing({
                    variables: {

                      poId: orderId,

                    },
                  });

                  if (!data?.updateOrderStatusProcessing?.success) {
                    toast.error(
                      data?.updateOrderStatusProcessing?.message ||
                      'Failed to update order status'
                    );
                  } else {
                    toast.success(
                      data?.updateOrderStatusProcessing?.message ||
                      'Order status updated to Processing'
                    );
                    // Refetch order status to update the tracker
                    await refetchOrderStatus();
                  }
                } catch (err: any) {
                  console.error('Error updating order status:', err);
                  toast.error(err?.message || 'Failed to update order status');
                } finally {
                  setIsProcessing(false);
                }
              }}
              disabled={isProcessing || !orderId}
            >
              {isProcessing ? 'Processing..' : 'Start Processing'}
            </button>
      {(orderStatus === 'READY_FOR_PICKUP_PPD') && (
        <div className={styles.paymentVerifiedSection}>
          <p className={styles.paymentVerifiedMessage}>
            Please wait. The buyer will arrange transport for this order.
          </p>
        </div>
      )}
          </>
        </div>
      )}
      {statusToUse === 'PROCESSING' && (
        <div className={styles.paymentVerifiedSection}>
          {showDatePicker && !isDateConfirmed ? (
            <>
              <p className={styles.paymentVerifiedMessage}>
                Please specify the date when the product will be ready for
                pickup
              </p>
              <DatePicker
                selected={selectedDate}
                onChange={(date: Date | null) => setSelectedDate(date)}
                placeholderText="Select Date"
                dateFormat="yyyy-MM-dd"
                minDate={new Date()}
                customInput={<CustomDateInput />}
                wrapperClassName={styles.datePickerWrapper}
              />
              <button
                className={styles.startProcessingButton}
                onClick={async () => {
                  if (!selectedDate) {
                    toast.error('Please select a date');
                    return;
                  }
                  if (!poId) {
                    toast.error('Order ID is required');
                    return;
                  }

                  setIsConfirmingDate(true);
                  try {
                    const formattedDate =
                      moment(selectedDate).format('YYYY-MM-DD');
                    const { data } = await confirmPickupDate({
                      variables: {
                        poId: poId,
                        pickupDate: formattedDate,
                      },
                    });

                    if (!data?.updatePickupDate?.success) {
                      toast.error(
                        data?.updatePickupDate?.message ||
                        'Failed to confirm pickup date'
                      );
                    } else {
                      toast.success(
                        data?.updatePickupDate?.message ||
                        'Pickup date confirmed successfully'
                      );
                      setIsDateConfirmed(true);
                      setShowDatePicker(false);
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      onStatusUpdate?.();
                    }
                  } catch (err: any) {
                    console.error('Error confirming pickup date:', err);
                    toast.error(
                      err?.message || 'Failed to confirm pickup date'
                    );
                  } finally {
                    setIsConfirmingDate(false);
                  }
                }}
                disabled={isConfirmingDate || !poId || !selectedDate}
              >
                {isConfirmingDate ? 'Confirming...' : 'Confirm'}
              </button>
            </>
          ) : (
            <>
              <p className={styles.paymentVerifiedMessage}>
                {selectedDate
                  ? `Pickup date confirmed: ${moment(selectedDate).format(
                    'DD MMM YYYY'
                  )}`
                  : 'Pickup date confirmed'}
              </p>
              <button
                className={styles.postSecondaryButton}
                onClick={() => {
                  setShowDatePicker(true);
                  setIsDateConfirmed(false);
                }}
                disabled={isProcessing}
              >
                Change
              </button>
              <button
                className={styles.startProcessingButton}
                onClick={async () => {
                  if (!poId) {
                    toast.error('Order ID is required');
                    return;
                  }

                  setIsProcessing(true);
                  try {
                    const { data } = await updateOrderStatus({
                      variables: {
                        poId: poId,
                      },
                    });

                    if (!data?.updateOrderStatus?.success) {
                      toast.error(
                        data?.updateOrderStatus?.message ||
                        'Failed to update order status'
                      );
                    } else {
                      toast.success(
                        data?.updateOrderStatus?.message ||
                        'Order status updated to Ready for Pickup'
                      );
                      // Refetch order status to update the tracker
                      await refetchOrderStatus();
                      // Call custom handler if provided

                      onStatusUpdate?.();
                    }
                  } catch (err: any) {
                    console.error('Error updating order status:', err);
                    toast.error(
                      err?.message || 'Failed to update order status'
                    );
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                disabled={isProcessing || !poId}
              >
                {isProcessing ? 'Loading...' : 'Ready For Pick-up'}
              </button>
            </>
          )}
        </div>
      )}

      {/* Carrier Information Section - Only show when transxOrderDetails has data (full card only) */}
      {variant === 'full' && transxOrderDetails && statusToUse !== 'DELIVERED' && (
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
                    <linearGradient
                      id="flameGradient"
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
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
                        fill={i < 4 ? '#FFB800' : '#E5E7EB'}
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
                <button
                  className={styles.actionButton}
                  onClick={() => onAddItems(transxPo?.rfqId)}
                >
                  Add Items
                </button>
              )}
              {isReadyForPickupSeller && isAllItemsAdded && onShippingLabel && (
                <button
                  className={styles.actionButton}
                  onClick={onShippingLabel}
                >
                  Shipping Label
                </button>
              )}
              {/* Show Generate QR when status is READY_FOR_PICKUP_SELLER and items are added */}
              {isReadyForPickupSeller && isAllItemsAdded && onGenerateQR && (
                <button
                  className={styles.generateQRButton}
                  onClick={onGenerateQR}
                >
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

              {transxOrderDetails && (orderStatus === 'PAYMENT_INITIATED' || orderStatus === 'OPEN') && (
                <div className={styles.underProcessingBadge}>
                  <span className={styles.badgeText}>Under Processing</span>
                  <RfqTooltip
                    description="Waiting for buyer to initiate processing. Order will become active once buyer starts processing."
                  />
                </div>
              )}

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
                <span className={styles.detailValue}>
                  {formatDate(pickupDate)}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>
                  Expected Delivery Date
                </span>
                <span className={styles.detailValue}>
                  {formatDate(deliveryDate)}
                </span>
              </div>
            </div>
            <div className={styles.detailsColumn}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Assigned Driver</span>
                <span className={styles.detailValueLink}>
                  {displayDriverName}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Contact Number</span>
                <span className={styles.detailValue}>
                  {displayDriverPhone}
                </span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Vehicle</span>
                <span className={styles.detailValue}>{displayVehicleNumber}</span>
              </div>
            </div>
          </div>
        </>
      )}
      {variant === 'full' && statusToUse === 'DELIVERED' && (
        <>
          <SellerRatingSection />
        </>
      )}
      {variant === 'full' && packageDetails?.length > 0 && (
        <div className={styles.viewItemsSection}>
          {/* Items Table */}
          {showItems && (
            <div className={styles.itemsTableContainer}>
              <table className={styles.itemsTable}>
                <thead>
                  <tr>
                    <th>Box</th>
                    <th>Tracker Info</th>
                    <th>Temperature</th>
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
                          return moment(dateString).format('h:mm A D MMM YYYY ').replace(/,/g, '');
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
                      const lastUpdateValue =
                        trackerInfo?.lastUpdatedAt || pkg.assignedAt;

                      return (
                        <tr key={index}>
                          <td className={styles.boxCell}>
                            {pkg.packageName || '--'}
                          </td>
                          <td className={styles.trackerCell}>
                            {trackerInfo?.trackerId || pkg.transxId || '--'}
                          </td>
                          <td className={styles.tempDateCell}>
                            {hasTemperature || hasHumidity ? (
                              <div className={styles.tempHumidityCell}>
                                {hasTemperature && (
                                  <span className={styles.tempHumidityItem}>
                                    <Thermometer
                                      size={16}
                                      className={styles.inlineIcon}
                                    />
                                    {trackerInfo.temperature} °C
                                  </span>
                                )}
                                {hasHumidity && trackerInfo && (
                                  <span className={styles.tempHumidityItem}>
                                    <Droplets
                                      size={16}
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
                          <td className={styles.lastUpdateCell}>
                            {lastUpdateValue
                              ? formatLastUpdate(lastUpdateValue)
                              : '--'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        style={{
                          textAlign: 'center',
                          padding: '20px',
                          color: '#667085',
                        }}
                      >
                        No package details available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {canShowPackageSection && (
              <button
                className={styles.viewItemsLink}
                onClick={() => setShowItems(!showItems)}
              >
                {showItems ? 'Close Items' : 'View Items'}
              </button>
            )}
        </div>
      )}
    </>
  );

  if (variant === 'headerAndStepperOnly') return inner;
  return <div className={styles.shipmentCard}>{inner}</div>;
}

/** Wrapper to show multiple transx details in one card (one stepper, repeated content blocks) */
export function ShipmentTrackingCardGroupWrapper({ children }: { children: ReactNode }) {
  return <div className={styles.shipmentCard}>{children}</div>;
}
