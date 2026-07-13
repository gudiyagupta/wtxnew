'use client';

import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useRouter, useSearchParams } from 'next/navigation';
import moment from 'moment';
import Cookies from 'js-cookie';
import {
  GET_ORDER_DETAIL,
  CONNECT_GOX_RFQ_ORDER,
  CONNECTED_PPD_ORDERS,
  GET_CONNECTED_ORDERS,
} from '../../../../graphql/queries/new-rfq/new-rfq';
import { motion } from 'framer-motion';
import { QuoteCardData } from 'apps/buyer/components/new-rfq/new-rfq-card/quote-card';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import toast from 'react-hot-toast';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import {
  ActivityLogDrawer,
  type OrderUpdatesCardItem,
  PageHeaderSkeleton,
  DetailCardSkeleton,
  OrderOverviewSkeleton,
  SkeletonBone,
  EmptyState,
} from '@wtx/shared/ui';
import { pageEnterVariants } from 'apps/buyer/utils/motionVariants';
import {
  fetchOrderActionLog,
  markOrderActionLogAsRead,
  type OrderActionLogEntry,
} from 'apps/buyer/utils/actionLogApi';
import styles from './page.module.css';
import SellerOrder from './sellerorder';
import PPDOrder from './ppdorder';
import GoxOrder from './goxorder';

interface OrderDetailsPageProps {
  params: { id: string };
  hideWorkflowSection?: boolean;
}

const getTimestampValue = (timestamp?: string) => {
  if (!timestamp) {
    return 0;
  }

  const parsed = moment(timestamp);
  return parsed.isValid() ? parsed.valueOf() : 0;
};

const formatCompactRelativeTime = (timestamp?: string) => {
  if (!timestamp) {
    return '';
  }

  const parsed = moment(timestamp);
  if (!parsed.isValid()) {
    return '';
  }

  const now = moment();
  const minutes = Math.max(now.diff(parsed, 'minutes'), 0);

  if (minutes < 60) {
    return `${Math.max(minutes, 1)}m ago`;
  }

  const hours = Math.max(now.diff(parsed, 'hours'), 0);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.max(now.diff(parsed, 'days'), 0);
  if (days < 30) {
    return `${days}d ago`;
  }

  const months = Math.max(now.diff(parsed, 'months'), 0);
  if (months < 12) {
    return `${months}mo ago`;
  }

  const years = Math.max(now.diff(parsed, 'years'), 0);
  return `${years}y ago`;
};

const formatOrderStatusLabel = (status?: string) => {
  if (!status) {
    return 'Order updated';
  }

  return status
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const normalizeActionLogText = (value?: string) => {
  if (!value) {
    return '';
  }

  const trimmed = value.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!trimmed) {
    return '';
  }

  if (/^[A-Z0-9 ]+$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
};

const normalizePoType = (value?: string | null) => {
  const normalizedValue = value?.trim().toLowerCase() || '';

  if (normalizedValue === 'seller') {
    return 'Seller';
  }

  if (normalizedValue === 'ppd') {
    return 'Ppd';
  }

  if (normalizedValue === 'transx') {
    return 'Transx';
  }

  if (normalizedValue === 'gox') {
    return 'GOX';
  }

  return value?.trim() || '';
};

const resolvePoTypeValue = (order?: any, fallbackPoType?: string | null) => {
  return (
    normalizePoType(fallbackPoType) ||
    normalizePoType(order?.poType) ||
    normalizePoType(order?.transxPo?.poType) ||
    (order?.sellerPo ? 'Seller' : '') ||
    (order?.ppdPo ? 'Ppd' : '') ||
    (order?.transxPo ? 'Transx' : '') ||
    ''
  );
};

const renderOrderUpdateMessage = (message: string): ReactNode => {
  const trimmedMessage = message.trim();

  if (!trimmedMessage) {
    return 'Order updated';
  }

  const pickupDateChangedMatch = trimmedMessage.match(
    /^(.+?)\s+(Pickup date changed:\s*)(.+)$/i
  );

  if (pickupDateChangedMatch) {
    return (
      <>
        <strong>{pickupDateChangedMatch[1]}</strong> {pickupDateChangedMatch[2]}
        <strong>{pickupDateChangedMatch[3]}</strong>
      </>
    );
  }

  if (/^Status changed to /i.test(trimmedMessage)) {
    return trimmedMessage;
  }

  const actorMatch = trimmedMessage.match(
    /^(.+?)(\s+(?:moved|pickup|delivery|marked|approved|payment|po|connected|assigned|created|verified|completed)\b.*)$/i
  );

  if (actorMatch) {
    return (
      <>
        <strong>{actorMatch[1]}</strong>
        {actorMatch[2]}
      </>
    );
  }

  return trimmedMessage;
};

const getActionLogTimestamp = (entry: OrderActionLogEntry) => {
  return (
    entry.createdAt ||
    entry.updatedAt ||
    entry.timestamp ||
    entry.time ||
    entry.date ||
    ''
  );
};

const getActionLogMessageText = (entry: OrderActionLogEntry) => {
  const directMessage = [
    entry.message,
    entry.description,
    entry.actionText,
    entry.text,
    entry.title,
    entry.activity,
    entry.logMessage,
    entry.eventDescription,
  ].find((value) => typeof value === 'string' && value.trim().length > 0);

  if (directMessage) {
    return directMessage.trim();
  }

  const actorName = [
    entry.actorName,
    entry.userName,
    entry.createdByName,
    entry.performedBy,
    entry.companyName,
    entry.vendorName,
  ].find((value) => typeof value === 'string' && value.trim().length > 0);

  const actionName = [
    entry.action,
    entry.event,
    entry.activityType,
    entry.orderStatus,
    entry.status,
  ].find((value) => typeof value === 'string' && value.trim().length > 0);

  if (actorName && actionName) {
    return `${actorName.trim()} ${normalizeActionLogText(actionName)}`;
  }

  if (actionName) {
    return `Status changed to ${formatOrderStatusLabel(actionName)}`;
  }

  return 'Order updated';
};

const buildActionLogUpdates = (
  logs: OrderActionLogEntry[],
  limit?: number
): OrderUpdatesCardItem[] => {
  const normalizedLogs = [...logs]
    .filter(Boolean)
    .sort(
      (left, right) =>
        getTimestampValue(getActionLogTimestamp(right)) -
        getTimestampValue(getActionLogTimestamp(left))
    )
    .map((entry, index) => ({
      id:
        entry.id ||
        entry._id ||
        entry.logId ||
        `${getActionLogTimestamp(entry) || 'action-log'}-${index}`,
      content: renderOrderUpdateMessage(getActionLogMessageText(entry)),
      timeLabel: formatCompactRelativeTime(getActionLogTimestamp(entry)),
    }));

  if (typeof limit === 'number') {
    return normalizedLogs.slice(0, limit);
  }

  return normalizedLogs;
};

const isUnreadActionLogEntry = (entry: OrderActionLogEntry) =>
  entry.isMarkedAsRead !== true;

const ORDER_UPDATES_ANIMATION_DURATION_MS = 60000;

const parseConnectedOrdersValue = (value: any) => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }

  return value;
};

const ensureArray = (value: any) => {
  const parsedValue = parseConnectedOrdersValue(value);

  if (Array.isArray(parsedValue)) {
    return parsedValue;
  }

  if (parsedValue) {
    return [parsedValue];
  }

  return [];
};

const parseLivestockTransportDetails = (value: any) => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  return typeof value === 'object' ? value : null;
};

const hasLivestockTransportData = (details: any) => {
  if (!details || typeof details !== 'object') {
    return false;
  }

  return Boolean(
    details?.animalType ||
      details?.breed ||
      details?.transportType ||
      (details?.headcount !== undefined && details?.headcount !== null) ||
      (details?.avgWeightPerAnimal !== undefined &&
        details?.avgWeightPerAnimal !== null)
  );
}
const resolvePackageDimensions = (order: any) => {
  if (Array.isArray(order?.packageDimensions)) {
    const dims = order.packageDimensions.filter(Boolean);
    if (dims.length > 0) return dims;
  }

  if (Array.isArray(order?.deliveryData)) {
    const dims = (order.deliveryData as { packageType?: string; PackageDimensions?: Record<string, unknown>; PackageDimesions?: Record<string, unknown> }[])
      .map((delivery) => {
        // API has a known typo variant "PackageDimesions" alongside the correct spelling
        const pkg = delivery?.PackageDimensions ?? delivery?.PackageDimesions;
        if (!pkg) return null;
        return {
          ...pkg,
          packageType: (pkg['packageType'] as string | undefined) || delivery?.packageType,
        };
      })
      .filter(Boolean);
    if (dims.length > 0) return dims;
  }

  return [];
};

// Map order data to QuoteCardData format - moved outside component
const mapToQuoteCardData = (order: any): QuoteCardData | null => {
  if (!order) return null;

  // Format address from pickupAddress or deliveryAddress
  let address = 'N/A';
  if (order.pickupAddress) {
    const addr = order.pickupAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  } else if (order.deliveryAddress) {
    const addr = order.deliveryAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode || addr.postalCode,
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }

  // Get vendor information
  const vendor = order.seller || order.ppd || order.transx;

  return {
    id: order.id || '',
    productName: order.item?.name || order.productName || 'N/A',
    productId: order.item?.id || order.id || '',
    productImage: order.item?.image || '',
    sellerName: vendor?.businessName || 'N/A',
    sellerImage: vendor?.image || '',
    isVerified: false, // This would come from vendor data
    averageRating: order.averageRating || 0, // This would come from vendor/order data
    productRating: order.productRating || order.averageRating || 0,
    address: address,
    farmName: vendor?.farmName || order.farmName || '',
    aiMatch: 80, // This could be calculated or come from API
    estimatedDays: order.pickupDate
      ? moment(order.pickupDate).diff(moment(order.createdAt), 'days')
      : 5,
    productQuotePrice: order.item?.price || order.subTotal || 0,
    overallInvoiceAmount: order.total || 0,
    currency: order.currency || '$',
    hsCode: order.item?.HSNCode || 'N/A',
    category: order.categoryName || order.item?.categoryName || 'N/A',
    subCategory: order.subcategoryName || order.item?.subCategoryName || 'N/A',
    isHighlighted: false,
    isSelectedForPayment: false,
    quotationDate: order.createdAt || order.quoteCreatedAt || '',
  };
};

export function OrderDetailsContent({ params, hideWorkflowSection }: OrderDetailsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderData, setOrderData] = useState<any>(null);
  const orderId = params.id;
  const [buyerId, setBuyerId] = useState<string>('');
  const [rfqs, setRfqs] = useState<any[]>([]);
  const [rfqsLoading, setRfqsLoading] = useState(false);
  const [connectLoading, setConnectLoading] = useState<Record<string, boolean>>(
    {}
  );
  const [connectedOrdersData, setConnectedOrdersData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRFQ, setSelectedRFQ] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);
  const [hasSeenOrderUpdates, setHasSeenOrderUpdates] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [actionLogEntries, setActionLogEntries] = useState<
    OrderActionLogEntry[] | null
  >(null);
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const { fetchRFQs } = useGetAllRFQs();
  const [connectOrderToRFQ] = useMutation(CONNECT_GOX_RFQ_ORDER);
  const [connectToPPDOrder] = useMutation(CONNECTED_PPD_ORDERS);

  // Get ppdPoId from URL params or use orderId as fallback
  const ppdPoId = searchParams?.get('ppdPoId') || orderId;
  const productIdIndexFromParams = searchParams?.get('productIdIndex');
  const resolvedPoType = resolvePoTypeValue(orderData, searchParams?.get('PoType'));
  const {
    data,
    loading,
    refetch: refetchOrderDetails,
  } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      getOrderId: orderId,
    },
    skip: !orderId,
    fetchPolicy: 'network-only',
  });
  const { data: connectedOrdersResponse, refetch: refetchConnectedOrders } =
    useQuery(GET_CONNECTED_ORDERS, {
      variables: {
        orderId: orderData?.id || '',
      },
      skip:
        !orderData?.id ||
        !['Seller', 'Ppd', 'Transx', 'GOX'].includes(resolvedPoType || ''),
      fetchPolicy: 'network-only',
      context: {
        headers: {
          Authorization: Cookies.get('accessToken') || '',
        },
      },
    });
  // Show the cancellation success toast once, after the post-cancel page reload.
  useEffect(() => {
    try {
      const cancelMessage = sessionStorage.getItem('orderCancelSuccess');
      if (cancelMessage) {
        sessionStorage.removeItem('orderCancelSuccess');
        toast.success(cancelMessage);
      }
    } catch {
      // sessionStorage unavailable — ignore
    }
  }, []);

  useEffect(() => {
    if (data?.getOrder?.data) {
      setOrderData(data.getOrder.data);
    }
  }, [data]);
  useEffect(() => {
    if (
      connectedOrdersResponse &&
      !connectedOrdersResponse?.getConnectedOrders?.success
    ) {
      setConnectedOrdersData(null);
      return;
    }
    const payload = connectedOrdersResponse?.getConnectedOrders?.data;
    if (!payload) {
      setConnectedOrdersData(null);
      return;
    }

    setConnectedOrdersData({
      order: parseConnectedOrdersValue(payload.order),
      sellerOrders: ensureArray(payload.sellerOrders),
      transxOrders: ensureArray(payload.transxOrders),
    });
  }, [connectedOrdersResponse]);

  useEffect(() => {
    setHasSeenOrderUpdates(false);
    setIsActivityLogOpen(false);
    setActionLogEntries(null);
  }, [orderId]);

  useEffect(() => {
    let ignore = false;

    if (!orderId) {
      return () => {
        ignore = true;
      };
    }

    const loadActionLog = async () => {
      try {
        const response = await fetchOrderActionLog(orderId);
        const responseLogs = response?.logs;
        const logs = Array.isArray(responseLogs) ? responseLogs : [];

        if (!ignore) {
          setActionLogEntries(logs);
          setHasSeenOrderUpdates(!logs.some(isUnreadActionLogEntry));
        }
      } catch (error) {
        console.error('Error fetching order action log:', error);
        if (!ignore) {
          setActionLogEntries([]);
          setHasSeenOrderUpdates(false);
        }
      }
    };

    loadActionLog();

    return () => {
      ignore = true;
    };
  }, [orderId]);

  const handleViewFullActivityLog = async () => {
    setIsActivityLogOpen(true);

    if (!orderId) {
      return;
    }

    try {
      const response = await fetchOrderActionLog(orderId);
      const responseLogs = response?.logs;
      const logs = Array.isArray(responseLogs) ? responseLogs : [];
      setActionLogEntries(logs);
    } catch (error) {
      console.error('Error fetching full activity log:', error);
      setActionLogEntries([]);
    }
  };

  const handleMarkOrderUpdatesAsSeen = async () => {
    if (!orderId || !resolvedActionLogEntries.some(isUnreadActionLogEntry)) {
      return;
    }

    setHasSeenOrderUpdates(true);

    try {
      await markOrderActionLogAsRead(orderId);
      const response = await fetchOrderActionLog(orderId);
      const responseLogs = response?.logs;
      const logs = Array.isArray(responseLogs) ? responseLogs : [];
      setActionLogEntries(logs);
      setHasSeenOrderUpdates(!logs.some(isUnreadActionLogEntry));
    } catch (error) {
      setHasSeenOrderUpdates(false);
      console.error('Error marking order action log as read:', error);
    }
  };

  // Get buyerId from cookies
  useEffect(() => {
    const userId = Cookies.get('userId') || '';
    setBuyerId(userId);
  }, []);

  // Check if status is Processing
  const isProcessingStatus = useMemo(() => {
    if (!orderData) return false;
    return (
      orderData.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
      orderData.orderStatus === 'READY_FOR_PICKUP_BUYER'
    );
  }, [orderData]);
  const resolvedProductType = String(
    orderData?.productType ||
    orderData?.productData?.attributes?.productType ||
    orderData?.livestockData?.productSummary?.productType ||
    orderData?.livestockData?.attributes?.productType ||
    orderData?.livestockData?.shipmentDetails?.shipmentType ||
    ''
  )
    .toLowerCase()
    .trim();
  const isLivestockOrder =
    resolvedProductType === 'livestock' ||
    String(orderData?.item?.unit || '').toLowerCase().trim() === 'head' ||
    hasLivestockTransportData(
      parseLivestockTransportDetails(orderData?.livestockTransportDetails)
    );
  const shouldUseLivestockFilter =
    resolvedPoType === 'Seller' ||
    resolvedPoType === 'Transx' ||
    resolvedPoType === 'GOX';
  const isLivestockRFQForQuery = shouldUseLivestockFilter
    ? isLivestockOrder
    : false;

  // Fetch RFQs for Transx with Raised and Ongoing status
  useEffect(() => {
    const shouldWaitForSellerOrderData =
      resolvedPoType === 'Seller' && !orderData?.id;
    if (!buyerId || shouldWaitForSellerOrderData) return;

    const loadRFQs = async () => {
      setRfqsLoading(true);
      try {
        const input: any = {
          buyerId,
          createdFor: ['Transx'],
          status: ['Raised', 'Ongoing_Discussion', 'Accepted'],
          sort: 'NEW_TO_OLD' as const,
          size: 100, // Show more items for table view
          from: 0,
          isConnected: false,
          isLivestockRFQ: isLivestockRFQForQuery,
          excludeCancelledDisputed: true,
        };

        // Add search parameter only if user has entered a search term
        const trimmedSearch = debouncedSearchTerm.trim();
        if (trimmedSearch) {
          input.search = trimmedSearch;
        } else {
          input.search = null;
        }

        console.log('Fetching RFQs with input:', input);
        const response = await fetchRFQs(input);
        console.log('RFQs response:', response);

        if (
          response &&
          response.success &&
          response.items &&
          Array.isArray(response.items)
        ) {
          setRfqs(response.items);
        } else {
          setRfqs([]);
        }
      } catch (error) {
        console.error('Error fetching RFQs:', error);
        setRfqs([]);
      } finally {
        setRfqsLoading(false);
      }
    };

    loadRFQs();
  }, [
    buyerId,
    fetchRFQs,
    debouncedSearchTerm,
    isLivestockRFQForQuery,
    orderData?.id,
    resolvedPoType,
  ]);

  // Handle single selection toggle
  const handleToggleSelect = (rfqId: string) => {
    setSelectedRFQ((prev) => (prev === rfqId ? null : rfqId));
  };

  // Handle assign button click - connect single selected RFQ
  const handleAssign = async () => {
    const currentStatus = orderData?.orderStatus

    if(!currentStatus){
      toast.error('Order status is missing. Cannot assign RFQ.');
      return;
    }

    if (!selectedRFQ) {
      toast.error('Please select a transport request to assign');
      return;
    }

    if (!ppdPoId) {
      toast.error('Order ID is missing');
      return;
    }

    setIsAssigning(true);
    setConnectLoading((prev) => ({ ...prev, [selectedRFQ]: true }));

    try {
      const shouldUseConnectOrderToRFQ = resolvedPoType === 'Seller' ||
                                          resolvedPoType === 'Ppd';
      const currentStatus = orderData?.orderStatus;

      const shouldUseConnectOrderToRFQStatus = currentStatus === 'READY_FOR_PICKUP_SELLER' || currentStatus === 'READY_FOR_PICKUP_PPD';

      const { data: mutationData } = (shouldUseConnectOrderToRFQ && shouldUseConnectOrderToRFQStatus)
        ? await connectOrderToRFQ({
            variables: {
              input: {
                ppdPoId: ppdPoId,
                rfqId: selectedRFQ,
              },
            },
          })
        : await connectToPPDOrder({
            variables: {
              input: {
                ppdPoId: ppdPoId,
                rfqId: selectedRFQ,
                ...(productIdIndexFromParams
                  ? { productIdIndex: productIdIndexFromParams }
                  : {}),
              },
            },
          });

      const mutationResult = (shouldUseConnectOrderToRFQ && shouldUseConnectOrderToRFQStatus)
        ? mutationData?.connectOrderToRFQ
        : mutationData?.connectToPPDOrder;

      if (mutationResult?.success) {
        toast.success(
          mutationResult.message || 'RFQ connected successfully'
        );
        refetchOrderDetails();
        // Clear selection after successful connection
        setSelectedRFQ(null);
        // Refetch RFQs after connection
        if (buyerId) {
          const input: any = {
            buyerId,
            createdFor: ['Transx'],
            status: ['Raised', 'Ongoing_Discussion', 'Accepted'],
            sort: 'NEW_TO_OLD' as const,
            size: 100,
            from: 0,
            isLivestockRFQ: isLivestockRFQForQuery,
            excludeCancelledDisputed: true,
          };
          // Add search parameter only if user has entered a search term
          const trimmedSearch = debouncedSearchTerm.trim();
          if (trimmedSearch) {
            input.search = trimmedSearch;
          } else {
            input.search = null;
          }
          const response = await fetchRFQs(input);
          if (response && response.success && response.items) {
            setRfqs(response.items);
          }
        }
      } else {
        toast.error(mutationResult?.message || 'Failed to connect RFQ');
      }
    } catch (error: any) {
      console.error('Error connecting RFQ:', error);
      toast.error(error.message || 'Failed to connect RFQ');
    } finally {
      setIsAssigning(false);
      setConnectLoading((prev) => ({ ...prev, [selectedRFQ]: false }));
    }
  };

  // Use rfqs directly since search is handled by API
  const filteredRFQs = rfqs;

  // Get box count from RFQ data
  const getBoxCount = (rfq: any): number => {
    // Try to get from deliveryData first
    if (rfq?.packageCount) {
      return rfq?.packageCount;
    }
    return 0;
  };

  // Get vendor name from RFQ - use transxBusinessInfo.businessName first, show "-" if null
  const getVendorName = (rfq: any): string => {
    if (rfq?.transxBusinessInfo?.businessName) return rfq.transxBusinessInfo.businessName;
    if (rfq.quote?.transxName) return rfq.quote.transxName;
    if (rfq.tranxName) return rfq.tranxName;
    return '-';
  };
  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.ppdPo?.poId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';

  // Determine if this is a PPD RFQ - check poType === 'Ppd'
  const isPpdrRFQ = orderData?.poType === 'Ppd';

  // Construct ppdrData structure from order data for PPD RFQ
  const ppdrData = useMemo(() => {
    if (!isPpdrRFQ || !orderData?.additionalRequiredProduct) return null;

    // Filter materials that buyer needs to provide (isSellerOrderRequired === false means buyer provides)
    const buyerMaterials = orderData.additionalRequiredProduct.filter(
      (material: any) => !material.isSellerOrderRequired
    );

    if (buyerMaterials.length === 0) return null;

    return {
      getPPDRFQDetails: {
        data: {
          quote: {
            ppdName: orderData.ppd?.businessName || 'PPD',
            additionalRequiredProduct: buyerMaterials.map((material: any) => ({
              ...material,
              provider: 'Buyer', // Set provider as Buyer since isSellerOrderRequired is false
            })),
          },
        },
      },
    };
  }, [isPpdrRFQ, orderData]);

  // Calculate items ready (this would come from API in real scenario)
  const totalItems = orderData?.subOrders?.length || 1;
  const readyItems =
    orderData?.subOrders?.filter(
      (sub: any) =>
        sub.orderStatus === 'READY_FOR_PICKUP_BUYER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
        sub.orderStatus === 'READY_FOR_PICKUP_PPD'
    ).length || totalItems;
  const resolvedActionLogEntries = useMemo(() => {
    return Array.isArray(actionLogEntries) ? actionLogEntries : [];
  }, [actionLogEntries]);
  const unreadActionLogEntries = useMemo(() => {
    return resolvedActionLogEntries.filter(isUnreadActionLogEntry);
  }, [resolvedActionLogEntries]);
  const previewOrderUpdates = useMemo(() => {
    if (hasSeenOrderUpdates) {
      return [];
    }

    return buildActionLogUpdates(unreadActionLogEntries, 3);
  }, [hasSeenOrderUpdates, unreadActionLogEntries]);
  const fullActivityLogItems = useMemo(() => {
    return buildActionLogUpdates(resolvedActionLogEntries);
  }, [resolvedActionLogEntries]);
  const shouldShowOrderUpdatesCard = useMemo(() => {
    return !hasSeenOrderUpdates && unreadActionLogEntries.length > 0;
  }, [hasSeenOrderUpdates, unreadActionLogEntries]);
  const orderUpdatesCountLabel = useMemo(() => {
    const resolvedCount = unreadActionLogEntries.length;

    return `${resolvedCount} Update${resolvedCount === 1 ? '' : 's'}`;
  }, [unreadActionLogEntries]);
  const orderUpdatesMarkAsSeenLabel = 'Mark as Seen';
  const orderUpdatesVisibilityKey = useMemo(() => {
    return unreadActionLogEntries
      .map(
        (entry, index) =>
          String(
            entry.id ||
              entry._id ||
              entry.logId ||
              `${getActionLogTimestamp(entry) || 'action-log'}-${index}`
          )
      )
      .join('|');
  }, [unreadActionLogEntries]);

  useEffect(() => {
    if (!shouldShowOrderUpdatesCard || !orderId || !unreadActionLogEntries.length) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setHasSeenOrderUpdates(true);

      try {
        await markOrderActionLogAsRead(orderId);
        const response = await fetchOrderActionLog(orderId);
        const responseLogs = response?.logs;
        const logs = Array.isArray(responseLogs) ? responseLogs : [];
        setActionLogEntries(logs);
        setHasSeenOrderUpdates(!logs.some(isUnreadActionLogEntry));
      } catch (error) {
        setHasSeenOrderUpdates(false);
        console.error('Error auto-marking order action log as read:', error);
      }
    }, ORDER_UPDATES_ANIMATION_DURATION_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [orderId, orderUpdatesVisibilityKey, shouldShowOrderUpdatesCard, unreadActionLogEntries.length]);

  // Now safe to do conditional returns after all hooks
  if (loading && !orderData) {
    return (
      <div className={styles.container}>
        <div
          className={styles.inner}
          style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
        >
          {/* Page header: title + status badges + action buttons
              (Chat, Print, Download, View DSR, Chain Log) */}
          <PageHeaderSkeleton showBack badges={3} actions={[40, 40, 120, 120, 120]} />

          {/* Order-updates card */}
          <DetailCardSkeleton rows={2} showAddresses={false} />

          {/* Workflow section: PO heading + status stepper */}
          {!hideWorkflowSection && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <SkeletonBone width={180} height={20} />
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    style={{ display: 'flex', alignItems: 'center', flex: i < 4 ? 1 : '0 0 auto' }}
                  >
                    <SkeletonBone width={32} circle />
                    {i < 4 && (
                      <SkeletonBone
                        height={4}
                        radius={2}
                        style={{ flex: 1, marginLeft: 8, marginRight: 8 }}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Order overview (product header + identifiers + pricing) */}
          <OrderOverviewSkeleton />

          {/* Additional notes */}
          <DetailCardSkeleton rows={2} showAddresses={false} />
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className={styles.inner}>
          <EmptyState
            message="Order not found"
            description="We couldn't load this order. It may have been removed, or the link is no longer valid."
          />
        </div>
      </div>
    );
  }

  // Prepare RFQ data for RFQDetailsSection
  const rfqData = {
    id: orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || orderData.id,
    productName: orderData.item?.name || orderData.productName || 'N/A',
    createdAt: orderData.createdAt,
    quantity: orderData.item?.quantity,
    unit: orderData.item?.unit,
    integrityTracker: orderData.integrityTracker || false,
    additionalNotes: orderData.notes,
  };

  const quoteData = {
    id: orderData.sellerPo?.quoteId || orderData.transxPo?.quoteId || 'N/A',
    productName: orderData.item?.name || orderData.productName,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    overallPrice: orderData.total,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    additionalNotes: orderData.notes,
    pickUpAddress: orderData.pickupAddress,
    packageDimensions: resolvePackageDimensions(orderData),
    trackerData: orderData.trackerData,
    livestockData: orderData.livestockData,
    livestockDetails: (() => {
      const shouldUseTransportDetailsSource =
        resolvedPoType === 'Transx' || resolvedPoType === 'GOX';
      if (!shouldUseTransportDetailsSource) {
        return undefined;
      }

      const details = parseLivestockTransportDetails(
        orderData?.livestockTransportDetails
      );

      // Get data from livestockData.productSummary
      const productSummary = orderData?.livestockData?.productSummary;
      const attributes = orderData?.livestockData?.attributes;
      const customAttrs = attributes?.customAttributes;
      const customLivestock = typeof customAttrs === 'string' ? JSON.parse(customAttrs || '{}')?.livestock : customAttrs?.livestock;

      // Get data from productData.attributes.customAttributes.livestock
      const productDataAttrs = orderData?.productData?.attributes;
      const productCustomAttrs = productDataAttrs?.customAttributes;
      const productCustomLivestock = isLivestockOrder
        ? (typeof productCustomAttrs === 'string' ? JSON.parse(productCustomAttrs || '{}')?.livestock : productCustomAttrs?.livestock)
        : undefined;

      // Merge all data sources, productCustomLivestock takes precedence
      const mergedLivestockData = {
        ...productSummary,
        ...attributes,
        ...(typeof customAttrs === 'object' ? customAttrs : {}),
        ...customLivestock,
        ...productCustomLivestock,
      };

      if (!details && !productSummary && !customLivestock && !productCustomLivestock) {
        return undefined;
      }

      const hasDetails = details && hasLivestockTransportData(details);
      const hasProductSummary = Boolean(productSummary);
      const hasCustomLivestock = Boolean(customLivestock || productCustomLivestock);

      if (!hasDetails && !hasProductSummary && !hasCustomLivestock) {
        return undefined;
      }

      // Determine animalType from categoryName first, then productSummary.productType
      const resolvedAnimalType = orderData?.categoryName || details?.animalType || productSummary?.productType || undefined;
      // Determine breed from subcategoryName first, then productSummary.livestockWeight as weight
      const resolvedBreed = orderData?.subcategoryName || details?.breed || undefined;

      return {
        animalType: resolvedAnimalType,
        breed: resolvedBreed,
        totalHeadcountAvailable: orderData?.livestockData?.shipmentDetails?.headcount ?? details?.headcount ?? undefined,
        averageWeightKg: mergedLivestockData?.averageWeightKg ?? mergedLivestockData?.livestockWeight ?? details?.avgWeightPerAnimal ?? undefined,
        transportType: details?.transportType || mergedLivestockData?.transportType || undefined,
        age: mergedLivestockData?.age || mergedLivestockData?.livestockAge || undefined,
        ageUnit: mergedLivestockData?.ageUnit || undefined,
        gender: mergedLivestockData?.gender || mergedLivestockData?.livestockGender || undefined,
        intendedUse: mergedLivestockData?.intendedUse || mergedLivestockData?.livestockIntendedUse || undefined,
        vaccinationStatus: mergedLivestockData?.vaccinationStatus || undefined,
        lastVetCheckDate: mergedLivestockData?.lastVetCheckDate || mergedLivestockData?.vetCheckDate || undefined,
        healthConditionDescription: mergedLivestockData?.healthConditionDescription || mergedLivestockData?.healthCondition || undefined,
        healthCertificates: mergedLivestockData?.healthCertificates || productSummary?.healthCertificates || undefined,
      };
    })(),
    isLivestockProduct: isLivestockOrder,
    buyerData: orderData.buyer,
    sellerData: orderData.seller,
    goxData: orderData.transx,
  };

  // Get vendor information
  const vendor = orderData.seller || orderData.ppd || orderData.transx;

  // Payment information
  const paymentMethod = orderData.paymentMethod || 'Credit/debit card';
  const currency = orderData.currency || 'USD';

  const paymentStatus =
    orderData.orderStatus === 'PAYMENT_INITIATED' ||
    orderData.orderStatus === 'PAYMENT_VERIFIED'
      ? 'Paid'
      : 'Pending';

  // Payment date - use updatedAt if payment was made, otherwise createdAt
  const paymentDate = orderData.updatedAt || orderData.createdAt;

  const poType = resolvedPoType;

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Order Type Specific Components - Render all UI */}
        <motion.div variants={pageEnterVariants} initial="hidden" animate="visible">
        {poType === 'Seller' && (
          <SellerOrder
            orderData={orderData}
            connectedOrdersData={connectedOrdersData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.seller}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            refetchOrderDetails={refetchOrderDetails}
            refetchConnectedOrders={refetchConnectedOrders}
            poType={poType}
            orderUpdates={previewOrderUpdates}
            orderUpdatesCountLabel={orderUpdatesCountLabel}
            orderUpdatesMarkAsSeenLabel={orderUpdatesMarkAsSeenLabel}
            orderUpdatesCollapsed={hasSeenOrderUpdates}
            onMarkOrderUpdatesAsSeen={handleMarkOrderUpdatesAsSeen}
            onViewFullActivityLog={handleViewFullActivityLog}
            orderUpdatesAnimationKey={orderUpdatesVisibilityKey}
            orderUpdatesCountdownDurationMs={ORDER_UPDATES_ANIMATION_DURATION_MS}
            hideWorkflowSection={hideWorkflowSection}
          />
        )}
        {poType === 'Ppd' && (
          <PPDOrder
            orderData={orderData}
            connectedOrdersData={connectedOrdersData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.seller}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            refetchOrderDetails={refetchOrderDetails}
            refetchConnectedOrders={refetchConnectedOrders}
            poType={poType}
            orderUpdates={previewOrderUpdates}
            orderUpdatesCountLabel={orderUpdatesCountLabel}
            orderUpdatesMarkAsSeenLabel={orderUpdatesMarkAsSeenLabel}
            orderUpdatesCollapsed={hasSeenOrderUpdates}
            onMarkOrderUpdatesAsSeen={handleMarkOrderUpdatesAsSeen}
            onViewFullActivityLog={handleViewFullActivityLog}
            orderUpdatesAnimationKey={orderUpdatesVisibilityKey}
            orderUpdatesCountdownDurationMs={ORDER_UPDATES_ANIMATION_DURATION_MS}
            hideWorkflowSection={hideWorkflowSection}
          />
        )}
        {(poType === 'Transx' || poType === 'GOX') && (
          <GoxOrder
            orderData={orderData}
            connectedOrdersData={connectedOrdersData}
            poId={poId}
            rfqType={rfqType}
            vendor={orderData.transx}
            paymentInfo={{
              method: paymentMethod,
              currency,
              status: paymentStatus,
              date: paymentDate,
            }}
            quoteData={quoteData}
            rfqData={rfqData}
            readyItems={readyItems}
            totalItems={totalItems}
            ppdPoId={ppdPoId}
            router={router}
            isProcessingStatus={isProcessingStatus}
            rfqs={filteredRFQs}
            rfqsLoading={rfqsLoading}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedRFQ={selectedRFQ}
            isAssigning={isAssigning}
            handleToggleSelect={handleToggleSelect}
            handleAssign={handleAssign}
            getBoxCount={getBoxCount}
            getVendorName={getVendorName}
            poType={poType}
            refetchOrderDetails={refetchOrderDetails}
            orderUpdates={previewOrderUpdates}
            orderUpdatesCountLabel={orderUpdatesCountLabel}
            orderUpdatesMarkAsSeenLabel={orderUpdatesMarkAsSeenLabel}
            orderUpdatesCollapsed={hasSeenOrderUpdates}
            onMarkOrderUpdatesAsSeen={handleMarkOrderUpdatesAsSeen}
            onViewFullActivityLog={handleViewFullActivityLog}
            orderUpdatesAnimationKey={orderUpdatesVisibilityKey}
            orderUpdatesCountdownDurationMs={ORDER_UPDATES_ANIMATION_DURATION_MS}
            hideWorkflowSection={hideWorkflowSection}
          />
        )}
        </motion.div>

        <ActivityLogDrawer
          open={isActivityLogOpen}
          onClose={() => setIsActivityLogOpen(false)}
          items={fullActivityLogItems}
        />
      </div>
    </div>
  );
}
