'use client';

import React, { useRef, useState, useEffect } from 'react';
import Image from 'next/image';
import moment from 'moment';
import styles from './new-active-order-card.module.css';
import NO_IMAGE from '../../assets/noimage.jpg';
import messageIcon from '../../assets/message-icon.png';

// Helper function to get image source string
const getImageSrc = (image: string | { src: string } | undefined): string => {
  if (!image) return '';
  return typeof image === 'string' ? image : image.src;
};

export interface NewActiveOrderCardProps {
  order: {
    id: string;
    title?: string;
    additionalNotes?: string;
    productName?: string;
    ppdImage?: string;
    item?: {
      name?: string;
      image?: string;
      HSNCode?: string;
      categoryName?: string;
      subCategoryName?: string;
      price?: number;
    };
    orderStatus: string;
    createdAt: string;
    updatedAt?: string;
    total?: number;
    subTotal?: number;
    poType?: string;
    pickupDate?: string;
    estimateTime?: number | string;
    currency?: string;
    categoryName?: string;
    subcategoryName?: string;
    seller?: {
      businessName?: string;
      isVerified?: boolean;
    };
    ppd?: {
      businessName?: string;
      isVerified?: boolean;
    };
    transx?: {
      businessName?: string;
      isVerified?: boolean;
    };
    buyer?: {
      fullName?: string;
    };
    quotationDate?: string;
    acceptedDate?: string;
    productQuotePrice?: number;
  };
  isExpanded?: boolean;
  subOrders?: any[];
  averageRating?: number;
  isLoadingSubs?: boolean;
  onToggleSubOrders?: () => void;
  onViewOrder?: (orderId: string, poType?: string) => void;
  onMenuClick?: () => void;
  onMessageClick?: () => void;
  notificationCount?: number;
  showMoreOptions?: boolean;
  showHeaderMessageButton?: boolean;
}

const MessageIcon = () => (
  <Image src={messageIcon} alt="Chat" width={24} height={24} />
);

const MoreIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

const ChevronDownIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const ChevronUpIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="18 15 12 9 6 15"></polyline>
  </svg>
);

const CheckIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

const StarIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    stroke="currentColor"
    strokeWidth="0"
  >
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 10,
  }).format(amount);
};

const getProductName = (order: NewActiveOrderCardProps['order']) => {
  return order?.title || order?.productName || order?.item?.name || 'N/A';
};

const getVendorInfo = (order: NewActiveOrderCardProps['order']) => {
  const poType = order.poType?.toLowerCase();
  
  if (poType === 'ppd') {
    return {
      name: order.ppd?.businessName || 'N/A',
      isVerified: order.ppd?.isVerified || false,
      type: 'PPD',
      displayType: 'PPD',
      companyLabel: 'PPD Company',
    };
  }
  
  if (poType === 'transx') {
    return {
      name: order.transx?.businessName || 'N/A',
      isVerified: order.transx?.isVerified || false,
      type: 'Transx',
      displayType: 'Gox',
      companyLabel: 'Gox Company',
    };
  }
  
  // Default to seller
  return {
    name: order.seller?.businessName || 'N/A',
    isVerified: order.seller?.isVerified || false,
    type: 'Seller',
    displayType: 'seller',
    companyLabel: 'Seller Company',
  };
};

const getDeliveryStatus = (status: string) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    // Delivered / completed
    DELIVERED: { label: 'Delivered', className: styles.statusDelivered },
    DELIVERED_TO_PPD: { label: 'Delivered to PPD', className: styles.statusDelivered },

    // In transit / moving
    IN_TRANSIT: { label: 'In Transit', className: styles.statusInTransit },
    IN_TRANSIT_PPD: { label: 'In Transit (PPD)', className: styles.statusInTransit },
    OUT_FOR_DELIVERY: { label: 'Out for Delivery', className: styles.statusInTransit },

    // Ready for pickup
    READY_FOR_PICKUP: { label: 'Ready for Pickup', className: styles.statusReady },
    READY_FOR_PICKUP_SELLER: { label: 'Ready for Pickup (Seller)', className: styles.statusReady },
    READY_FOR_PICKUP_BUYER: { label: 'Ready for Pickup (Buyer)', className: styles.statusReady },
    READY_FOR_PICKUP_PPD: { label: 'Ready for Pickup (PPD)', className: styles.statusReady },

    // Processing / accepted
    PROCESSING: { label: 'Processing', className: styles.statusProcessing },
    PROCESS: { label: 'Processing', className: styles.statusProcessing },
    ACCEPTED: { label: 'Accepted', className: styles.statusProcessing },

    // Payment / open / misc
    PAYMENT_INITIATED: { label: 'Payment Initiated', className: styles.statusDefault },
    PAYMENT_FAILED: { label: 'Payment Failed', className: styles.statusDefault },
    OPEN: { label: 'Open', className: styles.statusDefault },

    // On hold / returned / cancelled
    ON_HOLD: { label: 'On Hold', className: styles.statusDefault },
    RETURNED: { label: 'Returned', className: styles.statusDefault },
    CANCELLED: { label: 'Cancelled', className: styles.statusDefault },
  };

  // Fallback: show raw status text if we don't have a mapping
  return statusMap[status] || { label: status || '--', className: styles.statusDefault };
};

export const NewActiveOrderCard: React.FC<NewActiveOrderCardProps> = ({
  order,
  isExpanded = false,
  subOrders = [],
  isLoadingSubs = false,
  onToggleSubOrders,
  onViewOrder,
  onMenuClick,
  onMessageClick,
  notificationCount = 0,
  averageRating,
  showMoreOptions = true,
  showHeaderMessageButton = false,
}) => {
  const orderPrefix = 'PO';
  const productName = getProductName(order);
  const vendorInfo = getVendorInfo(order);
  const subOrdersCount = subOrders?.length || 0;
  const sellerOrderDetails = Array.isArray((order as any)?.sellerOrderDetails)
    ? ((order as any).sellerOrderDetails as any[]).filter(Boolean)
    : [];
  // transxOrderDetails and sellerOrderDetails can both list the same connected
  // order (e.g. a Transx leg surfaced under both keys) - dedupe by identity
  // before rendering so it doesn't show up twice.
  const getSubOrderIdentity = (subOrder: any) =>
    subOrder?.id ||
    subOrder?.transxOrderId ||
    subOrder?.transxPo?.transxOrderId ||
    subOrder?.transxPo?.bstPOId ||
    subOrder?.transxPo?.ppdPOId ||
    subOrder?.transxPo?.rfqId;
  const seenSubOrderIds = new Set<string>();
  const subOrderRows = [...(subOrders || []), ...sellerOrderDetails].filter(
    (subOrder) => {
      const identity = getSubOrderIdentity(subOrder);
      if (!identity) return true;
      if (seenSubOrderIds.has(identity)) return false;
      seenSubOrderIds.add(identity);
      return true;
    }
  );
  const connectedOrdersCount = subOrderRows.length;
  const hasSubOrders = connectedOrdersCount > 0;
  const noImageSrc = getImageSrc(NO_IMAGE);
  const initialImage = order.item?.image || order?.ppdImage || noImageSrc;
  const [displayImage, setDisplayImage] = useState(initialImage);

  // Reset display image when order changes (avoids stale fallback across list updates)
  useEffect(() => {
    setDisplayImage(order.item?.image || order?.ppdImage || noImageSrc);
  }, [order?.id, order?.item?.image, order?.ppdImage, noImageSrc]);

  // Product details
  const productImage = displayImage;
  const hsCode = order.item?.HSNCode || '';
  const category = order.categoryName || order.item?.categoryName || '';
  const subCategory = order.subcategoryName || order.item?.subCategoryName || '';
  const productIdParts = [hsCode, category, subCategory].filter(Boolean);
  const productId = productIdParts.length > 0 ? productIdParts.join(', ') : '';
  const rating = averageRating ?? null;

  // Dates (guard against null/undefined for moment)
  const quotationDate = order?.quotationDate || order?.createdAt || new Date().toISOString();
  const acceptedDate = order?.acceptedDate || order?.updatedAt || order?.createdAt || quotationDate;
  const estimatedTime = order.estimateTime;
  const estimatedDays =
    estimatedTime !== undefined && estimatedTime !== null && estimatedTime !== ''
      ? Number(estimatedTime)
      : NaN;

  // Pricing
  const currency = order.currency || 'USD';
  const productQuotePrice = order?.productQuotePrice || order.item?.price || (order as any).subTotal || 0;
  const totalPaid = order.total || 0;

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('a')) {
      return;
    }
    if (order?.id) {
      onViewOrder?.(order.id, order.poType);
    }
  };

  const handleToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSubOrders?.();
  };

  return (
    <div className={styles.card} onClick={handleCardClick}>
      {/* Top Section - Header */}
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.headerLeft}>
            <span className={styles.dateTime}>
              {moment(quotationDate).format('DD MMM YYYY h:mm A')}
            </span>
            <h3 className={styles.orderTitle}>
              {orderPrefix} {order?.id || 'N/A'} - {order?.title || 'N/A'}
            </h3>
            <span className={styles.forLabel}>
              For {vendorInfo.displayType}
            </span>
          </div>
          <div className={styles.headerRight}>
            {notificationCount > 0 && (
              <div className={styles.notificationBadge}>
                {String(notificationCount).padStart(2, '0')}
              </div>
            )}
            {showHeaderMessageButton && (
              <button
                className={styles.menuButton}
                onClick={(e) => {
                  e.stopPropagation();
                  onMessageClick?.();
                }}
                aria-label="Message"
              >
                <MessageIcon />
              </button>
            )}
            {showMoreOptions && (
              <button
                className={styles.menuButton}
                onClick={(e) => {
                  e.stopPropagation();
                  onMenuClick?.();
                }}
                aria-label="More options"
              >
                <MoreIcon />
              </button>
            )}
          </div>
        </div>
        {order?.additionalNotes && (
          <p className={styles.description}>
            {order.additionalNotes}
          </p>
        )}
      </div>

      {/* Bottom Section - Two Columns */}
      <div className={styles.detailsSection}>
        {/* Left Column - Product and Seller */}
        <div className={styles.leftColumn}>
          <div className={styles.productSection}>
            <div className={styles.productImageWrapper}>
              <img
                src={productImage}
                alt='Product Image'
                className={styles.productImage}
                onError={() => {
                  setDisplayImage(noImageSrc);
                }}
              />
            </div>
            <div className={styles.productInfo}>
              <h4 className={styles.productName}>{order.productName || order.item?.name || order?.title || 'N/A'}</h4>
              <p className={styles.productId}>{productId || ''}</p>
            </div>
            {rating !== null && rating !== 0 && (
              <div className={styles.ratingBadge}>
                <span className={styles.ratingValue}>{rating}</span>
                <StarIcon />
              </div>
            )}
          </div>
          <div className={styles.vendorSection}>
            <div className={styles.vendorLabel}>
              {vendorInfo.companyLabel}
            </div>
            <div className={styles.vendorName}>
              {vendorInfo.name}
              {vendorInfo.isVerified && (
                <span className={styles.verifiedIcon}>
                  <CheckIcon />
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Transaction Details */}
        <div className={styles.transactionDetails}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Quotation Date:</span>
              <span className={styles.detailValue}>
                {moment(quotationDate).format('DD MMM YYYY h:mm A')}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Accepted Date:</span>
              <span className={styles.detailValue}>
                {moment(acceptedDate).format('DD MMM YYYY')}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Estimated Preparation Time (days):</span>
              <span className={styles.detailValue}>
                {Number.isFinite(estimatedDays) ? estimatedDays : 'N/A'}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>
               {vendorInfo.type === 'Transx'
                  ? 'Transport Quote Price ($):'
                  : vendorInfo.type === 'PPD'
                  ? 'Service Quote Price ($):'
                    : 'Product Quote Price ($):'}
              </span>
              <span className={styles.detailValue}>{formatCurrency(productQuotePrice, currency)}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Total Paid ($):</span>
              <span className={styles.detailValue}>{formatCurrency(totalPaid, currency)}</span>
            </div>
          </div>
        </div>

      {hasSubOrders && (
        <>
          {/* Sub Orders Section */}
          {!isExpanded ? (
            <div className={styles.subOrdersLink} onClick={handleToggleClick}>
              <span className={styles.subOrdersCount}>
                {String(connectedOrdersCount)}&nbsp;Order{connectedOrdersCount > 1 ? 's' : ''}&nbsp;connected
              </span>
              <ChevronDownIcon />
            </div>
          ) : (
            <div className={styles.subOrdersExpanded}>
              <div className={styles.subOrdersHeader} onClick={handleToggleClick}>
                <span className={styles.subOrdersTitle}>
                  {connectedOrdersCount}&nbsp;Order{connectedOrdersCount > 1 ? 's' : ''}&nbsp;Connected
                </span>
                <ChevronUpIcon />
              </div>
              <div className={styles.subOrdersTable}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Project Heading</th>
                      <th>Vendor</th>
                      <th>Delivery Status</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingSubs ? (
                      <tr>
                        <td colSpan={5} className={styles.loadingCell}>Loading...</td>
                      </tr>
                    ) : (
                      subOrderRows.map((subOrder: any, index: number) => {
                        const subOrderId = subOrder.id || subOrder.transxOrderId || subOrder.transxPo?.transxOrderId || subOrder.transxPo?.bstPOId || subOrder.transxPo?.ppdPOId || `N/A-${index}`;
                        const subOrderTitle = subOrder.title || subOrder.productName || subOrder.item?.name || 'N/A';
                        const subOrderVendor = subOrder.seller?.businessName || subOrder.ppd?.businessName || subOrder.transx?.businessName || '--';
                        const subOrderStatus =
                          subOrder.orderStatus ||
                          subOrder.transxPo?.orderStatus ||
                          subOrder.currentLocationStatus ||
                          '';
                        const deliveryStatus = getDeliveryStatus(subOrderStatus);
                        const isDelivered =
                          subOrderStatus === 'DELIVERED' ||
                          subOrderStatus === 'DELIVERED_TO_PPD';
                        const isInTransit =
                          subOrderStatus === 'IN_TRANSIT' ||
                          subOrderStatus === 'IN_TRANSIT_PPD';
                        const hasVendor = subOrderVendor !== '--';
                        const showPendingAction = hasVendor && !isDelivered;
                        const subOrderPoType = subOrder.poType || subOrder.transXOrderType || 'PO';
                        const isTransxType = subOrderPoType === 'Transx' || subOrderPoType === 'Transx_Delivery';
                        const subOrderStatusUpper = String(subOrder.orderStatus || '').toUpperCase();
                        const hasConvertedToPO = !!(
                          subOrder.transxPo?.poId ||
                          subOrder.transxPo?.bstPOId ||
                          subOrder.transxPo?.ppdPOId ||
                          subOrder.bstPOId ||
                          subOrder.ppdPOId ||
                          (subOrderStatusUpper && subOrderStatusUpper !== 'OPEN')
                        );
                        const subOrderPrefix = isTransxType && !hasConvertedToPO ? 'RFQ' : 'PO';

                        return (
                          <tr key={`${subOrderId}-${index}`}>
                            <td>{subOrderPrefix} {subOrderId}</td>
                            <td>{subOrderTitle}</td>
                            <td>{subOrderVendor}</td>
                            <td>
                              <span className={deliveryStatus.className}>
                                {deliveryStatus.label}
                              </span>
                            </td>
                            <td>
                              {isDelivered ? (
                                <button
                                  className={styles.trackButton}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onViewOrder?.(subOrder.id || subOrder.transxOrderId, subOrderPoType);
                                  }}
                                >
                                  Track Order
                                </button>
                              ) : showPendingAction ? (
                                <button
                                  className={styles.pendingButton}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onViewOrder?.(subOrder.id || subOrder.transxOrderId, subOrderPoType);
                                  }}
                                >
                                  Pending Action
                                </button>
                              ) : null}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
                <div className={styles.seeLessLink} onClick={handleToggleClick}>
                  See Less
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

