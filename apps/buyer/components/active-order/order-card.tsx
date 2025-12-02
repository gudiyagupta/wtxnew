'use client';

import moment from 'moment';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import styles from './order-card.module.css';

export interface OrderCardProps {
  order: {
    id: string;
    productName?: string;
    item?: {
      name?: string;
    };
    orderStatus: string;
    createdAt: string;
    updatedAt?: string;
    total: number;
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
  };
  isExpanded?: boolean;
  subOrders?: any[];
  isLoadingSubs?: boolean;
  onToggleSubOrders?: () => void;
  onViewOrder?: (orderId: string, poType?: string) => void;
  onMenuClick?: () => void;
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
  if (poType === 'Seller') return 'Sub PO';
  if (poType === 'Ppd') return 'PPD';
  if (poType === 'Transx') return 'Main PO';
  return poType || 'N/A';
};

const getBusinessName = (order: OrderCardProps['order']) => {
  if (order.poType === 'Seller') {
    return order.seller?.businessName || 'N/A';
  }
  if (order.poType === 'Ppd') {
    return order.ppd?.businessName || 'N/A';
  }
  if (order.poType === 'Transx') {
    return order.transx?.businessName || 'N/A';
  }
  return order.seller?.businessName || 'N/A';
};

const getProductName = (order: OrderCardProps['order']) => {
  return order.productName || order.item?.name || 'N/A';
};

export const OrderCard = ({
  order,
  isExpanded = false,
  subOrders = [],
  isLoadingSubs = false,
  onToggleSubOrders,
  onViewOrder,
  onMenuClick,
}: OrderCardProps) => {
  const statusBadge = getOrderStatusBadge(order.orderStatus);
  const hasSubOrders = order.poType === 'Ppd' || order.poType === 'Transx';
  const orderPrefix = order.poType === 'Transx' ? 'RFQ' : 'PO';

  return (
    <div className={styles.orderCard} 
    onClick={() => onViewOrder?.(order.id, order.poType)}>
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
                onClick={onMenuClick}
                aria-label="More options"
              >
                <MoreIcon />
              </button>
            </div>
          </div>
          <p className={styles.orderDescription}>
            I am looking for a vendor who can handle packaging work. Please find the attached document outlining the requirements...
          </p>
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

      {hasSubOrders && (
        <div className={styles.subOrderSection}>
          <div className={styles.subOrderHeader}>
            <span className={styles.subOrderCount}>
              {isExpanded && subOrders.length > 0
                ? `${subOrders.length} Products`
                : '5 Products'}
            </span>
            {!isExpanded ? (
              <button
                className={styles.viewListButton}
                onClick={onToggleSubOrders}
              >
                View List
              </button>
            ) : (
              <button
                className={styles.closeButton}
                onClick={onToggleSubOrders}
              >
                Close
              </button>
            )}
          </div>

          {isExpanded && (
            <div className={styles.subOrderList}>
              {isLoadingSubs ? (
                <div className={styles.loadingSubs}>Loading...</div>
              ) : subOrders.length > 0 ? (
                subOrders.map((subOrder: any) => {
                  const subStatusBadge = getOrderStatusBadge(subOrder.orderStatus);
                  const subOrderPrefix = subOrder.poType === 'Transx' ? 'RFQ' : 'PO';
                  return (
                    <div key={subOrder.id} className={styles.subOrderItem}>
                      <div className={styles.subOrderInfo}>
                        <span className={styles.subOrderId}>
                          {subOrderPrefix} {subOrder.id}
                        </span>
                        <span className={styles.subOrderType}>{subOrder.poType || 'N/A'}</span>
                        <span className={styles.subOrderTotal}>
                          ${formatDecimalPrice(subOrder.total || 0)}
                        </span>
                        <span className={styles.subOrderDate}>
                          {moment(subOrder.createdAt).format('MMM D, YYYY h:mm A')}
                        </span>
                        <span className={`${styles.subOrderStatus} ${subStatusBadge.className}`}>
                          {subStatusBadge.label}
                        </span>
                      </div>
                      <button
                        className={styles.viewSubOrderButton}
                        onClick={() => onViewOrder?.(subOrder.id, subOrder.poType)}
                      >
                        View
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className={styles.noSubOrders}>No sub-orders found</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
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

