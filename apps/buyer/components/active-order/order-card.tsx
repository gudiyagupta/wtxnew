'use client';

import moment from 'moment';
import { ReactNode } from 'react';
import { formatDecimalPrice } from 'apps/buyer/utils/functions';
import styles from './order-card.module.css';
import parse from 'html-react-parser';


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
    transxOrders?: any[];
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
    'IN_TRANSIT_PPD': { label: 'In Transit (PPD)', className: styles.statusActive },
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
  const normalized = poType?.toLowerCase();
  if (normalized === 'seller') return 'Sub PO';
  if (normalized === 'ppd') return 'PPD';
  if (normalized === 'transx') return 'Main PO';
  if (normalized === 'transx_delivery') return 'Transx';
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

const getSubOrderDisplay = (subOrder: any) => {
  const id =
    subOrder.id ||
    subOrder.transxOrderId ||
    subOrder.transxPo?.transxOrderId ||
    subOrder.transxPo?.bstPOId ||
    subOrder.transxPo?.ppdPOId ||
    subOrder.transxId ||
    'N/A';

  const rawPoType =
    subOrder.poType ||
    subOrder.transXOrderType ||
    (subOrder.transxPo?.isBST ? 'Ppd' : undefined);
  const poType =
    rawPoType === 'Transx_Delivery'
      ? 'Transx'
      : rawPoType?.toLowerCase() === 'ppd'
        ? 'Ppd'
        : rawPoType || 'Transx';

  const total = subOrder.total ?? subOrder.transxPo?.total ?? 0;
  const createdAt =
    subOrder.createdAt ||
    subOrder.updatedAt ||
    subOrder.transxPo?.createdAt ||
    new Date().toISOString();
  const orderStatus =
    subOrder.orderStatus || subOrder.transxPo?.orderStatus || 'N/A';

  const businessName =
    subOrder?.transx?.businessName ||
    subOrder?.seller?.businessName ||
    subOrder?.ppd?.businessName ||
    subOrder?.transxPo?.businessName ||
    'N/A';

  const title = subOrder.title || undefined;
  const transxNotes = subOrder.transxNotes || undefined;
  const productName =
    subOrder.productName || subOrder.item?.name || subOrder.title || 'N/A';

  return { id, poType, total, createdAt, orderStatus, businessName, productName, title, transxNotes };
};

type NormalizedOrder = {
  id: string;
  productName: string;
  createdAt: string;
  statusBadge: { label: string; className: string };
  poTypeLabel: string;
  poType?: string;
  businessName: string;
  description?: string;
  variant: 'order' | 'sub';
  total?: number;
  title?: string;
  transxNotes?: string;
};

const buildNormalizedOrder = (
  order: OrderCardProps['order'],
  description?: string,
): NormalizedOrder => ({
  id: order.id,
  productName: getProductName(order),
  createdAt: order.createdAt || new Date().toISOString(),
  statusBadge: getOrderStatusBadge(order.orderStatus),
  poTypeLabel: getPoTypeLabel(order.poType),
  businessName: getBusinessName(order),
  description,
  poType: order.poType,
  variant: 'order',
  total: order.total,
});

const buildNormalizedSubOrder = (subOrder: any): NormalizedOrder => {
  const { id, poType, total, createdAt, orderStatus, businessName, productName, title, transxNotes } =
    getSubOrderDisplay(subOrder);

  return {
    id,
    productName,
    createdAt,
    statusBadge: getOrderStatusBadge(orderStatus),
    poTypeLabel: getPoTypeLabel(poType),
    businessName,
    poType,
    variant: 'sub',
    total,
    title,
    transxNotes,
  };
};

const OrderSummary = ({
  data,
  onClick,
  rightContent,
  footerContent,
}: {
  data: NormalizedOrder;
  onClick?: () => void;
  rightContent?: ReactNode;
  footerContent?: ReactNode;
}) => {
  const prefix = 'PO';
  const isSubOrder = data.variant === 'sub';
  
  // For sub-orders, use title if available, otherwise fall back to productName
  const displayTitle = isSubOrder 
    ? (data.title || data.productName)
    : data.productName;
  
  const titleText = isSubOrder 
    ? `${prefix} ${data.id}${displayTitle ? ` - ${displayTitle}` : ''}`
    : `${prefix} ${data.id} - ${displayTitle}`;

  // Use transxNotes as description for sub-orders if available
  const description = isSubOrder 
    ? (data.transxNotes || data.description)
    : (data.description);

  return (
    <div
      className={`${styles.orderCard} ${isSubOrder ? styles.subOrderCard : ''}`}
      onClick={onClick}
    >
      <div className={styles.orderHeaderRow}>
        <h4 className={styles.orderId}>
          {titleText}
        </h4>
        <div className={styles.orderHeaderRight}>
          <span className={styles.orderDate}>
            {moment(data.createdAt).format('MMM D, YYYY h:mm A')}
          </span>
          {rightContent}
        </div>
      </div>
      <div className={styles.orderBody}>
        {description && (
          <p className={styles.orderDescription}>{parse(description)}</p>
        )}
        <div className={styles.orderTags}>
          <span className={`${styles.tag} ${data.statusBadge.className}`}>
            {data.statusBadge.label}
          </span>
          <span className={styles.tag}>{data.poTypeLabel}</span>
          {!isSubOrder && <span className={styles.tag}>Order</span>}
          {data.businessName && <span className={styles.tag}>{data.businessName}</span>}
        </div>
      </div>
      {footerContent}
    </div>
  );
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
  const preFetchedCount = order.transxOrders?.length || 0;
  const hasSubOrders = isLoadingSubs || subOrders.length > 0 || preFetchedCount > 0;
  const normalizedOrder = buildNormalizedOrder(order);

  return (
    <OrderSummary
      data={normalizedOrder}
      onClick={() => onViewOrder?.(order.id, order.poType)}
      rightContent={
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
      }
      footerContent={
        hasSubOrders && (
          <div
            className={styles.subOrderSection}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.subOrderHeader}>
              <span className={styles.subOrderCount}>
                {subOrders.length > 0
                  ? `${subOrders.length} Products`
                  : `${preFetchedCount} Products`}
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

            {isExpanded && (
              <div className={styles.subOrderList}>
                {isLoadingSubs ? (
                  <div className={styles.loadingSubs}>Loading...</div>
                ) : subOrders.length > 0 ? (
                  subOrders.map((subOrder: any) => {
                    const normalizedSub = buildNormalizedSubOrder(subOrder);

                    return (
                      <OrderSummary
                        key={normalizedSub.id}
                        data={normalizedSub}
                        onClick={() => onViewOrder?.(normalizedSub.id, normalizedSub.poType)}
                        rightContent={undefined}
                      />
                    );
                  })
                ) : (
                  <div className={styles.noSubOrders}>No sub-orders found</div>
                )}
              </div>
            )}
          </div>
        )
      }
    />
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

