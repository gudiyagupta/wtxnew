'use client';

import React from 'react';
import moment from 'moment';
import styles from './active-order-card.module.css';

export interface ActiveOrderCardProps {
  order: {
    id: string;
    title?: string;
    additionalNotes?: string;
    productName?: string;
    item?: {
      name?: string;
    };
    orderStatus: string;
    createdAt: string;
    updatedAt?: string;
    total?: number;
    poType?: string;
    seller?: {
      businessName?: string;
    };
    ppd?: {
      businessName?: string;
    };
    transx?: {
      businessName?: string;
    };
    buyer?: {
      fullName?: string;
    };
  };
  isExpanded?: boolean;
  subOrders?: any[];
  isLoadingSubs?: boolean;
  onToggleSubOrders?: () => void;
  onViewOrder?: (orderId: string, poType?: string) => void;
  onMenuClick?: () => void;
  variant?: 'default' | 'nested'; // For nested cards with grey background
}

const getOrderStatusBadge = (status: string) => {
  const statusMap: Record<string, { label: string; className: string }> = {
    'ACTIVE': { label: 'Active', className: styles.statusActive },
    'DELIVERED': { label: 'Delivered', className: styles.statusDelivered },
    'OPEN': { label: 'Open', className: styles.statusActive },
    'PAYMENT_INITIATED': { label: 'Payment Initiated', className: styles.statusActive },
    'IN_TRANSIT': { label: 'In Transit', className: styles.statusActive },
    'IN_TRANSIT_PPD': { label: 'In Transit', className: styles.statusActive },
    'PROCESSING': { label: 'Processing', className: styles.statusActive },
    'PROCESS': { label: 'Process', className: styles.statusActive },
    'READY_FOR_PICKUP_SELLER': { label: 'Ready for Pickup', className: styles.statusActive },
    'READY_FOR_PICKUP_BUYER': { label: 'Ready for Pickup', className: styles.statusActive },
    'READY_FOR_PICKUP_PPD': { label: 'Ready for Pickup', className: styles.statusActive },
    'ON_HOLD': { label: 'On Hold', className: styles.statusActive },
    'PAYMENT_FAILED': { label: 'Payment Failed', className: styles.statusDelivered },
    'CANCELLED': { label: 'Cancelled', className: styles.statusDelivered },
    'RETURNED': { label: 'Returned', className: styles.statusDelivered },
  };

  return statusMap[status] || { label: status, className: styles.statusActive };
};

const getPoTypeLabel = (poType?: string) => {
  if (poType === 'Seller') return 'Seller';
  if (poType === 'Ppd') return 'PPD';
  if (poType === 'Transx') return 'Main PO';
  return poType || 'N/A';
};

const getBusinessName = (order: ActiveOrderCardProps['order']) => {
  return order.buyer?.fullName || order.seller?.businessName || order.ppd?.businessName || order.transx?.businessName || 'N/A';
};

const getProductName = (order: ActiveOrderCardProps['order']) => {
  return order.productName || order.item?.name || order?.title||'N/A';
};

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

export const ActiveOrderCard: React.FC<ActiveOrderCardProps> = ({
  order,
  isExpanded = false,
  subOrders = [],
  isLoadingSubs = false,
  onToggleSubOrders,
  onViewOrder,
  onMenuClick,
  variant = 'default',
}) => {
  const statusBadge = getOrderStatusBadge(order.orderStatus);
  const orderPrefix ='PO';
  const subOrdersCount = subOrders?.length || 0;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't navigate if clicking on menu button or view list button
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    onViewOrder?.(order.id, order.poType);
  };
console.log("suborders",subOrders);
  return (
    <div 
      className={`${styles.orderCard} ${variant === 'nested' ? styles.nestedCard : ''}`}
      onClick={handleCardClick}
    >
      <div className={styles.orderCardHeader}>
        <div className={styles.orderCardTitle}>
          <div className={styles.orderHeaderRow}>
            <h4 className={styles.orderId}>
              {orderPrefix} {order.id} - {getProductName(order)}
            </h4>
            <div className={styles.orderHeaderRight}>
              <span className={styles.orderDate}>
                {moment(order.createdAt).format('MMM D, YYYY h:mm A')}
              </span>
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
            </div>
          </div>
          
          {order?.additionalNotes && (
            <p className={styles.orderDescription}>
              {order.additionalNotes}
            </p>
          )}
        
          <div className={styles.orderTags}>
            <span className={`${styles.tag} ${statusBadge.className}`}>
              {statusBadge.label}
            </span>
            <span className={styles.tag}>{getPoTypeLabel(order.poType)}</span>
            {order.poType === 'Ppd' && <span className={styles.tag}>Main PO</span>}
            <span className={styles.tag}>{getBusinessName(order)}</span>
          </div>
        </div>
      </div>

      {/* Show count and View List/Close button BELOW card content */}
      {variant !== 'nested' && subOrders?.length > 0 && (
        <div className={styles.subOrderFooter}>
          <span className={styles.subOrderCount}>
            {subOrdersCount > 0 ? `${subOrders?.length} Products` : '0 Products'}
          </span>
          {!isExpanded ? (
            <button
              className={styles.viewListButton}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSubOrders?.();
              }}
            >
              View List
            </button>
          ) : (
            <button
              className={styles.closeButton}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSubOrders?.();
              }}
            >
              Close
            </button>
          )}
        </div>
      )}

      {/* Nested cards with grey background when expanded */}
      {variant !== 'nested' && isExpanded && (
        <div className={styles.nestedCardsContainer}>
          {
          isLoadingSubs ? (
            <div className={styles.loadingSubs}>Loading...</div>
          ) : 
          subOrders.length > 0 ? (
            subOrders.map((subOrder: any) => {
              console.log("subOrderdata",subOrder);
              return (
                <ActiveOrderCard
                  key={subOrder.id}
                  order={subOrder}
                  variant="nested"
                  onViewOrder={onViewOrder}
                  onMenuClick={onMenuClick}
                />
              );
            })
          ) : (
            <div className={styles.noSubOrders}>No sub-orders found</div>
          )}
        </div>
      )}
    </div>
  );
};

