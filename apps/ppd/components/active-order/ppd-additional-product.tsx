'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import styles from './ppd-additional-product.module.css';
import alertBadge from '../../assets/question-badge.png';
import { ConfirmItemsModal } from '../modal/confirm-items-modal';
import QRCodeModal from '../modal/qr-code-modal';
import NftReceivedCard from '../nft-received/page';

interface DriverData {
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface VehicleData {
  vehicleNumber?: string;
  vehicleType?: string;
}

interface AdditionalProduct {
  productId?: string | null;
  name?: string;
  HSNCode?: string | null;
  image?: string | null;
  price?: number | null;
  unit?: string;
  quantity?: number;
  provider?: string;
  mandatory?: boolean;
  sellerPoId?: string | null;
  seller?: string | null;
  orderStatus?: string | null;
  serviceType?: string | null;
  masterTrackingNumber?: string | null;
  thirdPartyServiceType?: string | null;
  thirdPartyOrderType?: string | null;
  logisticsBy?: string | null;
  labelData?: any;
  connectedOrder?: {
    id?: string;
    orderStatus?: string;
    item?: {
      name?: string;
    };
    seller?: {
      businessName?: string;
    };
    [key: string]: any;
  } | null;
  rfqId?: string;
  description?: string | null;
}

interface PpdAdditionalProductProps {
  additionalRequiredProduct?: AdditionalProduct[];
  driverData?: DriverData;
  vehicleData?: VehicleData;
}

const formatDriverName = (driverData?: DriverData) => {
  if (!driverData) return 'N/A';
  const firstName = driverData.firstName || '';
  const lastName = driverData.lastName || '';
  return `${firstName} ${lastName}`.trim() || 'N/A';
};

const formatVehicle = (vehicleData?: VehicleData) => {
  if (!vehicleData) return 'N/A';
  const type = vehicleData.vehicleType || '';
  const number = vehicleData.vehicleNumber || '';
  return `${type} ${number}`.trim() || 'N/A';
};

// Tooltip component for RFQ description
const RfqTooltip = ({ description }: { description: string }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState<'left' | 'right'>(
    'right'
  );
  const tooltipRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    setShowTooltip(true);
    // Calculate position after tooltip is shown
    setTimeout(() => {
      if (iconRef.current && tooltipRef.current) {
        const iconRect = iconRef.current.getBoundingClientRect();
        const tooltipRect = tooltipRef.current.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const padding = 20; // Minimum padding from viewport edge

        // Calculate where tooltip would be positioned (centered on icon)
        const tooltipCenterX = iconRect.left + iconRect.width / 2;
        const tooltipLeftEdge = tooltipCenterX - tooltipRect.width / 2;
        const tooltipRightEdge = tooltipCenterX + tooltipRect.width / 2;

        // Check if tooltip would overflow on the right
        const wouldOverflowRight = tooltipRightEdge > viewportWidth - padding;
        const spaceOnLeft = iconRect.left;

        // If would overflow on right and have enough space on left, position to left
        if (wouldOverflowRight && spaceOnLeft >= tooltipRect.width + padding) {
          setTooltipPosition('left');
        } else {
          setTooltipPosition('right');
        }
      }
    }, 0);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div
      ref={containerRef}
      className={styles.tooltipContainer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={tooltipRef}
        className={`${styles.rfqTooltip} ${
          tooltipPosition === 'left' ? styles.tooltipLeft : styles.tooltipRight
        }`}
        style={{
          visibility: showTooltip ? 'visible' : 'hidden',
          opacity: showTooltip ? 1 : 0,
        }}
      >
        {description}
      </div>
      <span ref={iconRef} className={styles.tooltipIcon}>
        <Image src={alertBadge} height={16} width={16} alt="info" />
      </span>
    </div>
  );
};

export default function PpdAdditionalProduct({
  additionalRequiredProduct,
  driverData,
  vehicleData,
}: PpdAdditionalProductProps) {
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(true);
  const [flipped, setFlipped] = useState(true);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [currentConnectedOrder, setCurrentConnectedOrder] = useState<any>(null);
  const [boxes, setBoxes] = useState<string[]>([]);

  // Function to format package dimensions into boxes array
  const formatPackageDimensions = (connectedOrder: any): string[] => {
    if (!connectedOrder) return [];
    
    const formattedBoxes: string[] = [];

    // Prioritize packageDetails if available (has actual package names)
    if (connectedOrder.packageDetails && Array.isArray(connectedOrder.packageDetails) && connectedOrder.packageDetails.length > 0) {
      connectedOrder.packageDetails.forEach((pkg: any, index: number) => {
        const length = pkg.length || 0;
        const width = pkg.width || 0;
        const height = pkg.height || 0;
        const weight = pkg.weight || 0;
        const measurementUnit = pkg.measurementUnit || 'cm';
        const unit = pkg.unit || 'kg';
        const packageName = pkg.packageName || `Package ${index + 1}`;
        
        const boxDetail = `${packageName}: ${length}×${width}×${height} ${measurementUnit}, Weight: ${weight} ${unit}`;
        formattedBoxes.push(boxDetail);
      });
    } 
    // Fallback to packageDimensions
    else if (connectedOrder.packageDimensions && Array.isArray(connectedOrder.packageDimensions) && connectedOrder.packageDimensions.length > 0) {
      let boxCounter = 1;
      connectedOrder.packageDimensions.forEach((pkg: any, index: number) => {
        const boxCount = pkg.boxCount || 1;
        const length = pkg.length || 0;
        const width = pkg.width || 0;
        const height = pkg.height || 0;
        const weight = pkg.weight || 0;
        const measurementUnit = pkg.measurementUnit || 'cm';
        const unit = pkg.unit || 'kg';

        // Create box details string for each box
        for (let i = 0; i < boxCount; i++) {
          const boxDetail = `Box ${boxCounter}: ${length}×${width}×${height} ${measurementUnit}, Weight: ${weight} ${unit}`;
          formattedBoxes.push(boxDetail);
          boxCounter++;
        }
      });
    }

    return formattedBoxes.length > 0 ? formattedBoxes : ['No packages available'];
  };

  // Handle Accept Order button click
  const handleAcceptOrder = (connectedOrder: any) => {
    setCurrentConnectedOrder(connectedOrder);
    const formattedBoxes = formatPackageDimensions(connectedOrder);
    setBoxes(formattedBoxes);
    setShowAcceptModal(true);
  };

  if (
    !additionalRequiredProduct ||
    !Array.isArray(additionalRequiredProduct) ||
    additionalRequiredProduct.length === 0
  ) {
    return null;
  }

  return (
    <>

    <div className={styles.additionalProductsSection}>
      {additionalRequiredProduct.map(
        (product: AdditionalProduct, index: number) => {
          // If sellerPoId exists, show full table with connected order details
          if (product.sellerPoId && product.connectedOrder) {
            const connectedOrder = product.connectedOrder;
            const deliveryStatus =
              connectedOrder.orderStatus === 'DELIVERED'
                ? 'Delivered'
                : connectedOrder.orderStatus === 'IN_TRANSIT'
                ? 'In Transit'
                : connectedOrder.orderStatus || 'N/A';
            const isDelivered = connectedOrder.orderStatus === 'DELIVERED';
            const isInTransitOrder =
              connectedOrder.orderStatus === 'IN_TRANSIT';
            // Always show Status column for DELIVERED and IN_TRANSIT statuses
            // const showStatusColumn = ;
            // Show Actions column for DELIVERED and IN_TRANSIT statuses
            const showActionsColumn = isDelivered || isInTransitOrder;

            return (
              <div key={index} className={styles.productTableWrapper}>
                {/* PO Header */}
                <div className={styles.poHeaderRow}>
                  <div className={styles.poHeader}>
                    PO{product.sellerPoId} - {product.name} - {product.quantity}{' '}
                    {product.unit} RFQ/PO Assigned
                  </div>
                </div>
                <div className={styles.productTableContainer}>
                  <table className={styles.productTable}>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Project Heading</th>
                        <th>Vendor</th>
                        { <th>Status</th>}
                        {showActionsColumn && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{product.sellerPoId}</td>
                        <td>
                          {connectedOrder.item?.name || product.name || 'N/A'}
                        </td>
                        <td className={styles.vendorCell}>
                          {connectedOrder.seller?.businessName ||
                            product.seller ||
                            'N/A'}
                        </td>
                        {/* {showStatusColumn && ( */}
                          <td
                            className={
                              isDelivered ? styles.deliveredStatus : ''
                            }
                          >
                            {deliveryStatus}
                          </td>
                        {/* )} */}
                        {showActionsColumn && (
                          <td className={styles.actionsCell}>
                            <div className={styles.productActions}>
                              <button
                                className={styles.trackOrderButton}
                                onClick={() => {
                                  window.location.href = `/app/active-order/track-order?id=${
                                    connectedOrder.id || product.sellerPoId
                                  }`;
                                }}
                              >
                                Track Order
                              </button>
                              {isInTransitOrder ? (
                                <button
                                  className={styles.acceptOrderButtonActive}
                                  onClick={() => handleAcceptOrder(connectedOrder)}
                                >
                                  Accept Order
                                </button>
                              ) : (
                                <button
                                  className={styles.acceptOrderButton}
                                  disabled={true}
                                >
                                  Accept Order
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    </tbody>
                  </table>
                  {/* Driver info popup for In Transit orders */}
                  {isInTransitOrder && driverData && (
                    <div className={styles.driverInfoPopup}>
                      <div className={styles.driverInfoRow}>
                        <span className={styles.driverInfoLabel}>
                          Assigned Drive:
                        </span>
                        <span className={styles.driverInfoValue}>
                          {formatDriverName(driverData)}
                        </span>
                      </div>
                      <div className={styles.driverInfoRow}>
                        <span className={styles.driverInfoLabel}>
                          Connect Number:
                        </span>
                        <span className={styles.driverInfoValue}>
                          {driverData.phone || 'N/A'}
                        </span>
                      </div>
                      {vehicleData && (
                        <div className={styles.driverInfoRow}>
                          <span className={styles.driverInfoLabel}>
                            Vehicle:
                          </span>
                          <span className={styles.driverInfoValue}>
                            {formatVehicle(vehicleData)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          // If only rfqId exists, show single line display with Under Processing badge
          if (product.rfqId && !product.sellerPoId) {
            return (
              <div key={index} className={styles.productSimpleWrapper}>
                <div className={styles.productSimpleInfo}>
                  <div className={styles.productInfoLeft}>
                    <span className={styles.productRfqId}>
                      RFQ ID: {product.rfqId}
                    </span>
                    <span className={styles.productName}>
                      {product.name || 'N/A'} - {product.quantity}{' '}
                      {product.unit}
                    </span>
                  </div>
                  <div className={styles.underProcessingBadge}>
                    <span className={styles.badgeText}>Under Processing</span>
                    <RfqTooltip
                      description={
                        product.description ||
                        'The buyer has not yet initiated this order. It will become active once the buyer completes the setup and assigns logistics.'
                      }
                    />
                  </div>
                </div>
              </div>
            );
          }

          return null;
        }
      )}
    </div>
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
        transxOrderId={currentConnectedOrder?.id}
        displaydata={currentConnectedOrder}
      />
    )}
    {/* {showNftReceivedCard && currentConnectedOrder && (
      <NftReceivedCard
        flipped={flipped}
        setFlipped={setFlipped}
        vanished={vanished}
        setVanished={setVanished}
        initial={initial}
        setInitial={setInitial}
        refetchData={() => {
          // Refetch logic can be added here if needed
        }}
        order={currentConnectedOrder}
        id={currentConnectedOrder?.id}
        name={
          currentConnectedOrder?.PoType === 'Seller'
            ? currentConnectedOrder?.seller?.businessName
            : currentConnectedOrder?.PoType === 'Ppd'
            ? currentConnectedOrder?.ppd?.businessName
            : currentConnectedOrder?.PoType === 'Transx'
            ? currentConnectedOrder?.transx?.businessName
            : ''
        }
        setshowNftReceivedCard={setshowNftReceivedCard}
        isfly={isflyDown}
      />
    )} */}
    
    </>
  );
}
