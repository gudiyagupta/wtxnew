'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import styles from './ppd-additional-product.module.css';
import alertBadge from '../../assets/question-badge.png';
import { ConfirmItemsModal } from '../modal/confirm-items-modal';
import QRCodeModal from '../modal/qr-code-modal';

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

interface SellerOrderLike {
  id?: string;
  orderStatus?: string | null;
  item?: {
    name?: string;
  };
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

const formatOrderStatusLabel = (status?: string | null) => {
  if (!status) return 'N/A';

  return status
    .split('_')
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => part.toUpperCase() !== 'SELLER')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
};

// Tooltip component for RFQ description
export const RfqTooltip = ({ description }: { description: string }) => {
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

  const hasRenderableProducts = additionalRequiredProduct.some(
    (p: AdditionalProduct) => (p.sellerPoId && p.connectedOrder) || (p.rfqId && !p.sellerPoId)
  );

  if (!hasRenderableProducts) return null;

  return (
    <>

    <div className={styles.additionalProductsSection}>
      {additionalRequiredProduct.map(
        (product: AdditionalProduct, index: number) => {
          // If sellerPoId exists, show full table with connected order details
          if (product.sellerPoId && product.connectedOrder) {
            const connectedOrder = product.connectedOrder;
            // Check if transxOrderDetails exist
            const hasTransxOrderDetails = connectedOrder.transxOrderDetails && 
              Array.isArray(connectedOrder.transxOrderDetails) && 
              connectedOrder.transxOrderDetails.length > 0;
            
            // Check if any transxOrderDetail has DELIVERED or IN_TRANSIT status to show Actions column
            const showActionsColumn = hasTransxOrderDetails && connectedOrder.transxOrderDetails.some((transxOrder: any) => {
              const status = transxOrder.orderStatus;
              return status === 'DELIVERED' || status === 'IN_TRANSIT' || status === 'IN_TRANSIT_PPD';
            });

            if (!hasTransxOrderDetails) {
              const sellerOrder: SellerOrderLike =
                (connectedOrder as SellerOrderLike) || {};

              return (
                <div key={index} className={styles.sellerOnlyWrapper}>
                  <div className={styles.sellerOnlyHeader}>
                    {product.sellerPoId || sellerOrder.id || 'N/A'} -{' '}
                    {product.name || sellerOrder.item?.name || 'N/A'}
                  </div>
                  <div className={styles.sellerOnlyBody}>
                    <div className={styles.sellerOnlyRow}>
                      <span className={styles.sellerOnlyLabel}>ID</span>
                      <span className={styles.sellerOnlyValue}>
                        {sellerOrder.id || product.sellerPoId || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.sellerOnlyRow}>
                      <span className={styles.sellerOnlyLabel}>Product Name</span>
                      <span className={styles.sellerOnlyValue}>
                        {sellerOrder.item?.name || product.name || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.sellerOnlyRow}>
                      <span className={styles.sellerOnlyLabel}>Order Status</span>
                      <span className={styles.sellerOnlyValue}>
                        {formatOrderStatusLabel(sellerOrder.orderStatus)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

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
                      {/* Transx Order Details Rows */}
                      {connectedOrder.transxOrderDetails.map((transxOrder: any, transxIndex: number) => {
                         const transxOrderStatus = transxOrder.orderStatus === 'DELIVERED'
                           ? 'Delivered'
                           : transxOrder.orderStatus === 'IN_TRANSIT' || transxOrder.orderStatus === 'IN_TRANSIT_PPD'
                           ? 'In Transit'
                           : formatOrderStatusLabel(transxOrder.orderStatus);
                         const isTransxDelivered = transxOrder.orderStatus === 'DELIVERED';
                         const isTransxInTransit = transxOrder.orderStatus === 'IN_TRANSIT' || transxOrder.orderStatus === 'IN_TRANSIT_PPD';
                         const showTransxActionsColumn = isTransxDelivered || isTransxInTransit;

                         return (
                           <tr key={`transx-${transxIndex}`}>
                             <td>{transxOrder.id || transxOrder.transxOrderId || 'N/A'}</td>
                             <td>{transxOrder.title || 'N/A'}</td>
                             <td className={styles.vendorCell}>
                               {transxOrder.transx?.businessName || transxOrder.transx?.name || 'N/A'}
                             </td>
                             <td
                               className={
                                 isTransxDelivered ? styles.deliveredStatus : ''
                               }
                             >
                               {transxOrderStatus}
                             </td>
                             {showActionsColumn && (
                               <td className={styles.actionsCell}>
                                 {showTransxActionsColumn ? (
                                   <div className={styles.productActions}>
                                     <button
                                       className={styles.trackOrderButton}
                                       onClick={() => {
                                         window.location.href = `/app/active-order/track-order?id=${
                                           transxOrder.id || transxOrder.transxOrderId
                                         }`;
                                       }}
                                     >
                                       Track Order
                                     </button>
                                     {isTransxInTransit ? (
                                       <button
                                         className={styles.acceptOrderButtonActive}
                                         onClick={() => handleAcceptOrder(transxOrder)}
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
                                 ) : (
                                   <div className={styles.productActions}>
                                     <button
                                       className={styles.trackOrderButton}
                                       disabled={true}
                                       style={{ opacity: 0.6, cursor: 'not-allowed' }}
                                     >
                                       Track Order
                                     </button>
                                     <button
                                       className={styles.acceptOrderButton}
                                       disabled={true}
                                     >
                                       Accept Order
                                     </button>
                                   </div>
                                 )}
                               </td>
                             )}
                           </tr>
                         );
                       })}
                    </tbody>
                  </table>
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
