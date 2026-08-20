'use client';

import React, { type ReactNode, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { useRouter, useSearchParams } from 'next/navigation';
import moment from 'moment';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import { GET_CONNECTED_ORDERS, GET_ORDER_DETAIL, GET_TRADE_DOCUMENTS, UPLOAD_TRADE_DOCUMENT, ATTACH_FEDEX_POST_DOCUMENT } from 'apps/ppd/graphql/queries/new-rfq';
import { ORDER_TYPE } from 'apps/ppd/utils/constants';
import { GENERATE_LABEL, GENERATE_QR_PPD, CHECK_ORDER_STATUS, GET_MATCHING_BOXES_FOR_TRANSX_RFQ, ASSIGN_BOXES_TO_TRANSX_RFQ,GET_BLOCKCHAIN_LOGS } from 'apps/ppd/graphql/queries/new-rfq';
import { Storage } from 'aws-amplify';
import AttachmentViewer from 'apps/ppd/components/message/attachment-viewer';
import type { TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import { GET_PLATFORM_FEE } from 'apps/ppd/graphql/queries/new-rfq';
import {
  ActivityLogDrawer,
  DownloadDocumentsPopover,
  OrderOverview,
  OrderUpdatesCard,
  TradeDocumentsSection,
  ShipmentBadge,
  type OrderUpdatesCardItem,
} from '@wtx/shared/ui';
import TrackerInformation from 'apps/ppd/components/active-order/tracker-information';
import ShipmentTrackingCard, { ShipmentTrackingCardGroupWrapper } from 'apps/ppd/components/active-order/shipment-tracking-card';
import OrderStatusBanner from 'apps/ppd/components/active-order/OrderStatusBanner';
import { PpdFedexChildTradeDocSection } from 'apps/ppd/components/active-order/PpdFedexChildTradeDocSection';
import { isCancelledOrDisputed } from 'apps/ppd/utils/orderStatus';
import AddItemsTransportModal from 'apps/ppd/components/modal/AddItemsTransportModal';
import PackageSelectionModal from 'apps/ppd/components/modal/PackageSelectionModal';
import ConfirmationModal from 'apps/ppd/components/modal/ConfirmationModal';
import ShowQRPickupModal, { type PickupDetails } from 'apps/ppd/components/modal/ShowQRPickupModal';
import { PageHeader, Badge, RFQDetailsCard, TransportDetailsCard, AdditionalNotesSummaryCard, TrackerRequirementSummaryCard, PageHeaderSkeleton, DetailCardSkeleton } from '@wtx/shared/ui';
import { formatDate } from 'apps/ppd/utils/utils';
import styles from './page.module.css';
import NftSentCard from 'apps/ppd/app/nft-card/nft-sent/page';
import NftReceivedCard from 'apps/ppd/app/nft-card/nft-received/page';
import { ConfirmItemsModal } from 'apps/ppd/components/modal/confirm-items-modal';
import { AdditionalProductTable } from 'apps/ppd/components/active-order/additional-product-table';
import BuyerProfileModal from 'apps/ppd/components/new-rfq-quote/components/BuyerProfileModal';
import MessageDropdown from 'apps/ppd/components/message/message-dropdown';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import printIcon from '../../../../../../libs/shared/ui/src/assets/print-icon.png';
import NftCardPreview from 'apps/ppd/components/nft-card-preview';
import OrderDetailModal from '../../order-history/OrderDetailModal';
import PpdDsrCustodyModal from './ppd-dsr-custody-modal';
import { BlockchainDetailsModal, type BlockchainApiLog } from '@wtx/shared/ui';
import { useOrderDocumentsSections } from 'apps/ppd/components/order-documents/useOrderDocumentsSections';
import {
  fetchOrderActionLog,
  markOrderActionLogAsRead,
  type OrderActionLogEntry,
} from 'apps/ppd/utils/actionLogApi';



interface OrderDetailsPageProps {
  params: { id: string };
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

const resolvePoTypeValue = (order?: any, fallbackPoType?: string | null) => {
  return (
    order?.poType ||
    order?.transxPo?.poType ||
    fallbackPoType ||
    (order?.sellerPo ? 'Seller' : '') ||
    (order?.ppdPo ? 'Ppd' : '') ||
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
        <strong>{pickupDateChangedMatch[1]}</strong>{' '}
        {pickupDateChangedMatch[2]}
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

const ORDER_UPDATES_AUTO_MARK_DELAY_MS = 60000;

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

function normalizeDocType(apiType: string): string {
  const lower = (apiType ?? '').toLowerCase();
  if (lower === 'other') return 'other_customs';
  return lower;
}

function formatTradeDocDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  } catch {
    return iso;
  }
}

function formatUploadedByRole(role: string): string {
  const map: Record<string, string> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', transx: 'GoX' };
  return map[(role ?? '').toLowerCase()] ?? role ?? '';
}

function formatUploadedByName(doc: any): string {
  const businessName = (doc?.uploadedByBusinessName ?? '').trim();
  const name = (doc?.uploadedByName ?? '').trim();
  return businessName || name;
}

function SubOrderTradeDocuments({
  orderId,
  orderStatus,
  isInternational,
  isFedex,
  orderType,
  pickupAddress,
  deliveryAddress,
}: {
  orderId: string;
  orderStatus: string;
  isInternational: boolean;
  isFedex: boolean;
  orderType: string;
  pickupAddress?: any;
  deliveryAddress?: any;
}) {
  const [uploadMutation] = useMutation(UPLOAD_TRADE_DOCUMENT);
  const [attachPostMutation] = useMutation(ATTACH_FEDEX_POST_DOCUMENT);

  const { data, refetch } = useQuery(GET_TRADE_DOCUMENTS, {
    variables: { input: { orderId } },
    skip: !orderId || !isInternational,
    fetchPolicy: 'cache-and-network',
  });

  const documents: TradeDocument[] = (data?.getTradeDocuments?.items ?? []).map(
    (doc: any): TradeDocument => ({
      id: doc.id,
      name: doc.document?.name ?? 'Unknown',
      documentType: normalizeDocType(doc.documentType ?? ''),
      uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
      uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
      uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
      url: doc.document?.url ?? '',
    })
  );

  const handleUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];
      const docInput = { id: stored.key, url: cleanUrl, name: payload.file.name, type: payload.file.type };

      const postStatuses = ['IN_TRANSIT', 'IN_TRANSIT_PPD', 'DELIVERED'];
      const trackingNumber = data?.getTradeDocuments?.items?.find((i: any) => i.trackingNumber)?.trackingNumber ?? null;
      const isPostShipment = isFedex && !!trackingNumber && postStatuses.includes(orderStatus);

      let success = false;
      let errorMsg = 'Upload failed';

      if (isPostShipment) {
        const { data: res } = await attachPostMutation({
          variables: { input: { orderId, trackingNumber, documentType: payload.documentType.toUpperCase(), document: docInput, notes: payload.notes || null, orderType: payload.orderType } },
        });
        success = res?.attachFedexPostDocument?.success;
        errorMsg = res?.attachFedexPostDocument?.message || 'Upload failed';
      } else {
        const { data: res } = await uploadMutation({
          variables: { input: { orderId, documentType: payload.documentType.toUpperCase(), document: docInput, notes: payload.notes || null, orderType: payload.orderType } },
        });
        success = res?.uploadTradeDocument?.success;
        errorMsg = res?.uploadTradeDocument?.message || 'Upload failed';
      }

      if (success) { toast.success('Document uploaded successfully'); refetch?.(); }
      else { toast.error(errorMsg); }
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  if (!isInternational) return null;

  const canUpload = !['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED']
    .includes(orderStatus);

  return (
    <>
      <ShipmentBadge pickupAddress={pickupAddress} deliveryAddress={deliveryAddress} />
      <TradeDocumentsSection
        orderStatus={orderStatus}
        documents={documents}
        canUpload={canUpload}
        onUpload={canUpload ? handleUpload : undefined}
        AttachmentViewer={AttachmentViewer}
        orderType={orderType}
      />
    </>
  );
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderData, setOrderData] = useState<any>(null);
  const [connectedOrdersData, setConnectedOrdersData] = useState<any>(null);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [showPackageSelectionModal, setShowPackageSelectionModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [labelLoading, setLabelLoading] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState<any[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [qrModalDetails, setQrModalDetails] = useState<PickupDetails | null>(null);
  const [currentTransxRfqId, setCurrentTransxRfqId] = useState<string | null>(null);
  // Transx PO id (the PO ID shown on the shipment card) used as poId for GenerateLabel
  const [labelTransxPoId, setLabelTransxPoId] = useState<string | null>(null);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isflyUp, setFlyUp] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [showMessageDropdown, setShowMessageDropdown] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDsrCustodyModal, setShowDsrCustodyModal] = useState(false);
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [blockchainLogs, setBlockchainLogs] = useState<BlockchainApiLog[]>([]);
  const [hasSeenOrderUpdates, setHasSeenOrderUpdates] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [actionLogEntries, setActionLogEntries] = useState<OrderActionLogEntry[] | null>(
    null
  );
  const messageButtonRef = useRef<HTMLButtonElement>(null);
  const orderId = params.id;
  const poTypeParam = searchParams.get('PoType');

  const [GenerateQRDataPPD] = useMutation(GENERATE_QR_PPD);
  const [GenerateLabel] = useMutation(GENERATE_LABEL);
  const [uploadTradeDocMutation] = useMutation(UPLOAD_TRADE_DOCUMENT);
  const [attachFedexPostDocMutation] = useMutation(ATTACH_FEDEX_POST_DOCUMENT);

  // Trade docs live against the transx (GoX / third-party) leg whenever the
  // order has one, so prefer that PO id here; only orders without a transx
  // leg fall back to the main order PO id.
  const tradeDocTransxPoId =
    (Array.isArray(orderData?.transxOrderDetails)
      ? orderData.transxOrderDetails[0]?.id ||
        orderData.transxOrderDetails[0]?.transxPo?.ppdPOId ||
        orderData.transxOrderDetails[0]?.transxPo?.bstPOId
      : null) ||
    orderData?.transxPo?.poId ||
    orderData?.transxPo?.ppdPOId ||
    orderData?.transxPo?.bstPOId ||
    null;

  const tradeDocPoId =
    tradeDocTransxPoId ||
    orderData?.ppdPo?.poId ||
    orderData?.sellerPo?.poId ||
    orderData?.mainOrderId ||
    orderData?.id;

  const { data: tradeDocsData, refetch: refetchTradeDocs } = useQuery(
    GET_TRADE_DOCUMENTS,
    {
      variables: { input: { orderId: tradeDocPoId ?? '' } },
      skip: !tradeDocPoId,
      fetchPolicy: 'cache-and-network',
    }
  );

  const tradeDocuments: TradeDocument[] = (
    tradeDocsData?.getTradeDocuments?.items ?? []
  ).map((doc: any): TradeDocument => ({
    id: doc.id,
    name: doc.document?.name ?? 'Unknown',
    documentType: normalizeDocType(doc.documentType ?? ''),
    uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
    uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
    uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
    url: doc.document?.url ?? '',
  }));

  const canUploadTradeDoc = !['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED']
    .includes(orderData?.orderStatus ?? '');

  const handleTradeDocUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    let uploadError: Error | null = null;
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];

      const docInput = {
        id: stored.key,
        url: cleanUrl,
        name: payload.file.name,
        type: payload.file.type,
      };

      const postShipmentStatuses = ['IN_TRANSIT', 'IN_TRANSIT_PPD', 'DELIVERED'];
      const trackingNumber =
        orderData?.trackingNumber ??
        orderData?.masterTrackingNumber ??
        orderData?.deliveryData?.[0]?.trackingNumber ??
        null;
      const isFedex = String(orderData?.thirdPartyServiceType ?? orderData?.serviceType ?? '')
        .toUpperCase().includes('FEDEX');
      const isPostShipment =
        isFedex &&
        !!trackingNumber &&
        postShipmentStatuses.includes(orderData?.orderStatus ?? '');

      let success = false;
      let errorMsg = 'Upload failed';

      if (isPostShipment) {
        const { data: uploadData } = await attachFedexPostDocMutation({
          variables: {
            input: {
              orderId: tradeDocPoId,
              trackingNumber,
              documentType: payload.documentType.toUpperCase(),
              document: docInput,
              notes: payload.notes || null,
              orderType: payload.orderType,
            },
          },
        });
        success = uploadData?.attachFedexPostDocument?.success;
        errorMsg = uploadData?.attachFedexPostDocument?.message || 'Upload failed';
      } else {
        const { data: uploadData } = await uploadTradeDocMutation({
          variables: {
            input: {
              orderId: tradeDocPoId,
              documentType: payload.documentType.toUpperCase(),
              document: docInput,
              notes: payload.notes || null,
              orderType: payload.orderType,
            },
          },
        });
        success = uploadData?.uploadTradeDocument?.success;
        errorMsg = uploadData?.uploadTradeDocument?.message || 'Upload failed';
      }

      if (success) {
        toast.success('Document uploaded successfully');
        refetchTradeDocs?.();
      } else {
        toast.error(errorMsg);
        uploadError = new Error(errorMsg);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed');
      uploadError = err instanceof Error ? err : new Error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
    if (uploadError) throw uploadError;
  };
  const autoAssignAttemptedRef = useRef(false);
  const [fetchMatchingBoxes, { data: matchingBoxesData }] = useLazyQuery(
    GET_MATCHING_BOXES_FOR_TRANSX_RFQ,
    { fetchPolicy: 'network-only' }
  );
  const [autoAssignBoxes] = useMutation(ASSIGN_BOXES_TO_TRANSX_RFQ);
  const [fetchBlockchainLogs, { loading: blockchainLogsLoading }] = useLazyQuery(
    GET_BLOCKCHAIN_LOGS,
    { fetchPolicy: 'network-only' }
  );

  const { data, loading, refetch: refetchOrderDetails } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      viewOrderHistoryId: orderId,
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
        !['Seller', 'Ppd'].includes(resolvePoTypeValue(orderData) || ''),
      fetchPolicy: 'network-only',
      context: {
        headers: {
          Authorization: Cookies.get('accessToken') || '',
        },
      },
    });

  // Get Platform Fee from API
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const downloadSections = useOrderDocumentsSections(orderData?.id);

  useEffect(() => {
    if (data?.viewOrderHistory?.data) {
      setOrderData(data.viewOrderHistory.data);
    }
  }, [data]);

  useEffect(() => {
    if (
      !orderData?.id ||
      !['Seller', 'Ppd'].includes(resolvePoTypeValue(orderData) || '')
    ) {
      setConnectedOrdersData(null);
      return;
    }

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
  }, [connectedOrdersResponse, orderData]);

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
  // The pickup status can live on an individual transx shipment detail while
  // the parent order carries a different rollup status, so mirror the
  // effective-status pattern used elsewhere on this page (e.g. the shipment
  // cards and auto-connect effect) when deciding whether to poll.
  const effectivePickupStatus =
    orderData?.transxOrderDetails?.[0]?.orderStatus || orderData?.orderStatus;

  const isAwaitingPickup =
    effectivePickupStatus === 'READY_FOR_PICKUP_PPD' ||
    effectivePickupStatus === 'READY_FOR_PICKUP';

  // While the pickup QR is displayed we must keep polling for the
  // pickup -> in-transit transition even when the parent order's rollup status
  // is not itself a "ready for pickup" status (multi-shipment / transx orders,
  // e.g. international shipments). This mirrors the working PickupQr modal used
  // on the order-history page, which polls the whole time it is mounted with a
  // READY_FOR_PICKUP_PPD baseline. This page uses the display-only
  // ShowQRPickupModal, so the page itself must own the poll.
  const shouldPollPickupStatus = isAwaitingPickup || showQRModal;
  const pickupBaselineStatus = isAwaitingPickup
    ? effectivePickupStatus
    : 'READY_FOR_PICKUP_PPD';

  const {
    data: checkOrderData,
    startPolling: startOrderStatusPolling,
    stopPolling: stopOrderStatusPolling,
  } = useQuery(CHECK_ORDER_STATUS, {
    variables: {
      orderId: orderId,
      orderStatus: pickupBaselineStatus,
    },
    fetchPolicy: 'network-only',
    skip: !orderId || !shouldPollPickupStatus,
  });

  // Apollo does not reliably start polling when `skip` / `pollInterval` are
  // toggled dynamically after the query is created (this query begins skipped
  // because the order data loads asynchronously). Driving polling imperatively
  // guarantees the page keeps checking for the pickup -> in-transit transition
  // and auto-refreshes once the driver scans the pickup QR.
  useEffect(() => {
    if (orderId && shouldPollPickupStatus) {
      startOrderStatusPolling(5000);
    } else {
      stopOrderStatusPolling();
    }

    return () => {
      stopOrderStatusPolling();
    };
  }, [orderId, shouldPollPickupStatus, startOrderStatusPolling, stopOrderStatusPolling]);

  // Guard so the "scan detected" sequence (NFT animation -> refetch) runs
  // exactly once per pickup. Without it the 5s poll keeps returning the
  // in-transit status and would re-trigger the animation and refetch on every
  // tick (duplicate calls / animation restart / re-render loop).
  const pickupTransitionHandledRef = useRef(false);

  const OrderStatusCheckInfo = checkOrderData?.orderStatusCheck?.data;
  useEffect(() => {
    const movedToInTransit =
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD' ||
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT';

    if (movedToInTransit && !pickupTransitionHandledRef.current) {
      pickupTransitionHandledRef.current = true;

      // Stop polling immediately so the transition is handled only once.
      stopOrderStatusPolling();

      // close QR modal
      if (showQRModal) setShowQRModal(false);

      // show the NFT card animation immediately after a successful scan
      setFlyDown(false);
      setshowNftReceivedCard(true);
      setFlyUp(true);

      // once the animation completes, refresh the order state via a soft
      // refetch (no full page reload) so the latest order status renders
      // automatically without the animation being skipped
      setTimeout(() => {
        setFlyUp(false);
        setshowNftReceivedCard(false);
        refetchOrderDetails();
      }, 8000);
    }
  }, [OrderStatusCheckInfo]);

  // Get transxOrderDetails array
  const transxOrderDetails = orderData?.transxOrderDetails && Array.isArray(orderData.transxOrderDetails) && orderData.transxOrderDetails.length > 0
    ? orderData.transxOrderDetails
    : [];

  // Get first transxOrderDetail for fallback values
  const transxOrderDetail = transxOrderDetails.length > 0 ? transxOrderDetails[0] : null;

  const isFedexOrder =
    String(orderData?.thirdPartyServiceType ?? orderData?.serviceType ?? '')
      .toUpperCase().includes('FEDEX') ||
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0);
  // FedEx orders: show trade docs only when international, or when documents
  // already exist — the isInternational flag isn't set until the shipment
  // label is created, which can lag behind an already-uploaded document.
  // Normal orders: show trade docs for all (domestic + international)
  const showTradeDocsSection = isFedexOrder
    ? !!orderData?.isInternational || tradeDocuments.length > 0
    : true;
  const resolvedOrderType = isFedexOrder ? ORDER_TYPE.THIRD_PARTY : ORDER_TYPE.GOX;

  const fedexTranxOrders: any[] = Array.isArray(orderData?.fedexTranxOrder)
    ? orderData.fedexTranxOrder
    : [];

  const isFedexChildMetaOrder =
    fedexTranxOrders.length > 0 ||
    (Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0);

  // Mirrors DynamicThirdPartyLogisticsAccordion's `shipments` construction so
  // tradeDocsSections[shipmentIndex] lines up with the accordion card it belongs to.
  const fedexTradeDocSections: React.ReactNode[] | undefined = isFedexChildMetaOrder && !!orderData?.isInternational
    ? (fedexTranxOrders.length > 0
        ? fedexTranxOrders
        : (orderData?.fedexChildOrderMeta ?? []).map((child: any) => ({ id: child.childOrderId }))
      ).map((childOrder: any, index: number) => {
        const childOrderId =
          childOrder?.id || childOrder?.childPoId || childOrder?.poId || String(index);
        const childTrackingNumber =
          childOrder?.trackingNumber ??
          childOrder?.masterTrackingNumber ??
          childOrder?.deliveryData?.[0]?.trackingNumber ??
          childOrder?.deliveryData?.[0]?.masterTrackingNumber ??
          null;
        return (
          <PpdFedexChildTradeDocSection
            key={childOrderId}
            childOrderId={childOrderId}
            orderStatus={orderData?.orderStatus ?? ''}
            trackingNumber={childTrackingNumber}
          />
        );
      })
    : undefined;

  // Get PO ID for status tracker - moved before conditional returns
  const poId =
    transxOrderDetail?.id ||
    transxOrderDetail?.transxPo?.ppdPOId ||
    transxOrderDetail?.transxPo?.bstPOId ||
    orderData?.sellerPo?.poId ||
    orderData?.transxPo?.poId ||
    orderData?.transxPo?.ppdPOId ||
    orderData?.transxPo?.bstPOId ||
    orderData?.ppdPo?.poId ||
    orderData?.mainOrderId ||
    orderData?.id;
  const rfqType = orderData?.rfqType || 'Open';
  // Cancelled / Disputed orders are read-only: hide the active-order timeline
  // and operational sections/actions (guide §3, §5, §6).
  const cancelledOrDisputed = isCancelledOrDisputed(orderData?.orderStatus);
  const resolvedPoType = resolvePoTypeValue(orderData, poTypeParam);

  // Calculate items ready (this would come from API in real scenario)
  // Use childOrder if available, otherwise fallback to childOrderData
  const childOrders = orderData?.childOrder
    ? Array.isArray(orderData.childOrder)
      ? orderData.childOrder
      : [orderData.childOrder]
    : orderData?.childOrderData
      ? Array.isArray(orderData.childOrderData)
        ? orderData.childOrderData
        : [orderData.childOrderData]
      : [];
  const totalItems = childOrders.length || 1;
  const readyItems =
    childOrders.filter(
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
    }, ORDER_UPDATES_AUTO_MARK_DELAY_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [orderId, orderUpdatesVisibilityKey, shouldShowOrderUpdatesCard, unreadActionLogEntries.length]);

  // Auto-connect: when order is ready and items not yet assigned, fetch available boxes
  useEffect(() => {
    const firstDetail = transxOrderDetails[0];
    const rfqId = firstDetail?.transxPo?.rfqId;
    const effectiveStatus = firstDetail?.orderStatus || orderData?.orderStatus;
    if (
      !autoAssignAttemptedRef.current &&
      orderData &&
      effectiveStatus === 'READY_FOR_PICKUP_PPD' &&
      transxOrderDetails.length > 0 &&
      rfqId &&
      !firstDetail?.isAllItemsAdded
    ) {
      autoAssignAttemptedRef.current = true;
      fetchMatchingBoxes({ variables: { orderId, rfqId } });
    }
  }, [orderData]);

  // If exactly one box is available, assign it automatically without opening modal
  useEffect(() => {
    const packages = matchingBoxesData?.getMatchingBoxesForTransxRFQ?.requiredPackages || [];
    const firstDetail = transxOrderDetails[0];
    const rfqId = firstDetail?.transxPo?.rfqId;
    if (packages.length === 1 && rfqId) {
      autoAssignBoxes({
        variables: {
          input: { orderId, rfqId, packageNames: [packages[0].packageName] },
        },
      }).then(({ data }: any) => {
        if (data?.assignBoxesToTransxRFQ?.success) {
          toast.success(data.assignBoxesToTransxRFQ.message || 'Box connected automatically');
          refetchOrderDetails();
        }
      }).catch((err: any) => {
        console.error('Auto-assign box failed:', err);
      });
    }
  }, [matchingBoxesData]);

  // Now safe to do conditional returns after all hooks
  if (loading && !orderData) {
    return (
      <div className={styles.container}>
        <div className={styles.inner}>
          <PageHeaderSkeleton badges={2} actions={[40, 40, 120, 120, 120]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 20 }}>
            <DetailCardSkeleton rows={6} />
            <DetailCardSkeleton rows={4} showAddresses={false} />
          </div>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>Order not found</div>
      </div>
    );
  }

  // Prepare RFQ data for RFQDetailsSection
  const rfqData = {
    id:
      orderData.rfqId ||
      orderData.ppdPo?.rfqId ||
      orderData.sellerPo?.rfqId ||
      orderData.transxPo?.rfqId ||
      orderData.id,
    productName: orderData.item?.name || orderData.productName || 'N/A',
    createdAt: orderData.createdAt,
    expectedDeliveryDate:
      orderData.expectedDeliveryDate ||
      orderData.deliveryDate ||
      orderData.ppdPo?.expectedDeliveryDate ||
      undefined,
    expectedPrice: orderData.expectedPrice,
    quantity: orderData.item?.quantity,
    unit: orderData.item?.unit,
    integrityTracker: orderData.integrityTracker || false,
    additionalNotes: orderData.notes,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    buyerName: orderData.buyerBusinessName || orderData.buyer?.fullName || 'N/A',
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
    pickUpAddress: orderData.pickupAddress
      ? (() => {
          const src = orderData.pickupAddress;
          return {
            ...src,
            zipCode: src?.zipCode || src?.pincode || '',
            phoneNumber: src?.phoneNumber || src?.phone || '',
            contactName: src?.contactName || src?.contactPerson || '',
            firmName: src?.firmName || '',
            addressLableName: src?.addressLableName || '',
            email: src?.email || '',
          };
        })()
      : undefined,
    packageDimensions: undefined,
    trackerData: orderData.trackerData,

  };

  const deliveryPackageData = orderData?.packageData || [];

  const getDeliveryAddressData = () => {
    if (Array.isArray(orderData?.deliveryAddress)) {
      return orderData.deliveryAddress[0];
    }
    return orderData?.deliveryAddress;
  };

  const buildQrPickupDetails = (detail?: any): PickupDetails => {
    const deliveryAddressData = getDeliveryAddressData();
    const fallbackDriverName = orderData?.driverData?.firstName
      ? `${orderData.driverData.firstName} ${orderData.driverData.lastName || ''}`.trim()
      : deliveryAddressData?.assignedDriverName || 'N/A';
    const resolvedDriverName = detail?.assignedDriverName ?? fallbackDriverName;

    return {
      assignedDriver:
        resolvedDriverName === 'N/A' ? 'Not Assigned' : resolvedDriverName || 'Not Assigned',
      connectNumber:
        detail?.assignedDriverPhone ||
        orderData?.driverData?.phone ||
        deliveryAddressData?.phone ||
        'N/A',
      vehicle:
        detail?.assignedVehicleNumber ||
        orderData?.vehicleData?.vehicleNumber ||
        deliveryAddressData?.assignedVehicleId ||
        'N/A',
      poId:
        detail?.id ||
        detail?.transxPo?.ppdPOId ||
        detail?.transxPo?.bstPOId ||
        poId ||
        'N/A',
      expectedPickupDate: detail?.pickupDate || orderData?.pickupDate || undefined,
      expectedDeliveryDate:
        detail?.expectedDeliveryDate || orderData?.deliveryDate || undefined,
    };
  };

  // Handler for Generate QR button
  const handleGenerateQR = async (detail?: any) => {
    const targetPoId =
      detail?.id ||
      detail?.transxPo?.ppdPOId ||
      detail?.transxPo?.bstPOId ||
      poId;

    // Re-arm the pickup transition guard so a freshly displayed QR can be
    // detected again (e.g. re-generating a QR or picking up another shipment).
    pickupTransitionHandledRef.current = false;

    setQrModalDetails(buildQrPickupDetails(detail));
    setQrLoading(true);
    const toastId = toast.loading('Generating QR code...');
    try {
      const { data } = await GenerateQRDataPPD({
        variables: {
          poId: targetPoId,
        },
      });
      if (data?.generateQRDataPPD?.success) {
        toast.success(data?.generateQRDataPPD?.message || 'QR code generated successfully');
        setQrData(data?.generateQRDataPPD?.data);
        setShowQRModal(true);
        toast.dismiss(toastId);
      } else {
        toast.error(data?.generateQRDataPPD?.message || 'Failed to generate QR code');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate QR code');
      toast.dismiss(toastId);
    } finally {
      setQrLoading(false);
    }
  };

  // Handler for Shipping Label - show package selection
  const handleShippingLabel = (transxPoId?: string) => {
    setLabelTransxPoId(transxPoId || null);
    setShowConfirmationModal(true);
  };

  // Handler for package selection in shipping label
  const handlePackageSelect = async (packageName?: string) => {
    setLabelLoading(true);
    const toastId = toast.loading('Generating shipping label...');
    try {
      const { data } = await GenerateLabel({
        variables: {
          poId: labelTransxPoId || orderData?.id,
          packageName: packageName || null,
        },
      });
      if (data?.generateLabel?.success && data?.generateLabel?.labelUrl) {
        toast.success(data?.generateLabel?.message || 'Label generated successfully');
        // Download the label
        window.open(data.generateLabel.labelUrl, '_blank');
        toast.dismiss(toastId);
        setShowConfirmationModal(false);
      } else {
        toast.error(data?.generateLabel?.message || 'Failed to generate label');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate label');
      toast.dismiss(toastId);
    } finally {
      setLabelLoading(false);
    }
  };
  // Handler for confirmation modal - Yes, Done
  const handleConfirmationYes = () => {
    setShowConfirmationModal(false);
  };

  // Handler for confirmation modal - Download Label
  const handleConfirmationDownloadLabel = () => {
    setShowConfirmationModal(false);
    handleShippingLabel(labelTransxPoId || undefined);
  };

  // Handler for Add Items button - accepts optional rfqId parameter
  const handleAddItems = (rfqId?: string) => {
    setCurrentTransxRfqId(rfqId || null);
    setShowAddItemsModal(true);
  };

  // Handler for View Profile button
  const handleViewProfile = () => {
    const buyerId = orderData?.buyer?.id || orderData?.buyerId;
    if (!buyerId) {
      console.error('Buyer ID not available');
      return;
    }
    setIsProfileModalOpen(true);
  };

  // Handler for closing profile modal
  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  // Handler for Print
  const handlePrint = () => {
    window.print();
  };

  // Handler for View DSR / NFT Card
  const handleViewDSR = () => {
    if (isLoadingFirst) {
      const toastId = toast.loading('Loading..');
      setTimeout(() => {
        setShowNft(true);
        toast.dismiss(toastId);
        setIsLoadingFirst(false);
      }, 3000);
    } else {
      setShowNft(true);
    }
  };

  // Handler for Chat
  const handleChat = () => {
    setShowMessageDropdown(!showMessageDropdown);
  };

  // Parse packageDetails from API (it might be a JSON string or already an array)
  const parsePackageDetails = (packageDetails: any): any[] => {
    if (!packageDetails) return [];
    if (Array.isArray(packageDetails)) return packageDetails;
    if (typeof packageDetails === 'string') {
      try {
        return JSON.parse(packageDetails);
      } catch {
        return [];
      }
    }
    return [];
  };

  // The create-RFQ form falls back to the pickup address when the buyer
  // leaves "Preferred Location" empty, so a preferred location identical to
  // this order's own pickup address isn't a real preference — treat it the
  // same as no preferred location being set.
  const isSameAsPickupAddress = (location: any, pickup: any) => {
    if (!location || !pickup) return false;
    const normalize = (value: any) => String(value || '').trim().toLowerCase();
    return (
      normalize(location.city) === normalize(pickup.city) &&
      normalize(location.state) === normalize(pickup.state) &&
      normalize(location.country) === normalize(pickup.country)
    );
  };

  const formatPreferredLocation = (
    preferredLocation: any,
    pickupAddress?: any
  ): string | undefined => {
    if (!preferredLocation) return undefined;

    if (typeof preferredLocation === 'string') {
      return preferredLocation;
    }

    if (Array.isArray(preferredLocation)) {
      if (
        preferredLocation.length === 1 &&
        typeof preferredLocation[0] === 'object' &&
        isSameAsPickupAddress(preferredLocation[0], pickupAddress)
      ) {
        return undefined;
      }

      return preferredLocation
        .map((location: any) => {
          if (typeof location === 'string') {
            return location;
          }

          return [location?.city, location?.state, location?.country]
            .filter(Boolean)
            .join(', ');
        })
        .filter(Boolean)
        .join(', ');
    }

    if (typeof preferredLocation === 'object') {
      if (isSameAsPickupAddress(preferredLocation, pickupAddress)) return undefined;

      return [
        preferredLocation.city,
        preferredLocation.state,
        preferredLocation.country,
      ]
        .filter(Boolean)
        .join(', ');
    }

    return undefined;
  };

  // Get package data from API - prefer transxOrderDetails packageDetails, fallback to main orderData
  const packageData = parsePackageDetails(
    transxOrderDetail?.packageDetails || orderData?.packageDetails
  );
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  const handleUpdate = () => {
    setshowNftReceivedCard(false);
    refetchOrderDetails();
  };

  // Check if order status is READY_FOR_PICKUP_SELLER
  const showActionButtons = orderData?.orderStatus === 'READY_FOR_PICKUP_SELLER';
  const isInTransit = orderData?.orderStatus === 'IN_TRANSIT';
  const itemsAdded = selectedPackages.length > 0;
  const shouldShowTrackerRequirementCard = orderData?.integrityTracker === true;
  const shouldHideFallbackShipmentDetails =
    resolvedPoType === 'Ppd' &&
    transxOrderDetails.length === 0 &&
    orderData?.orderStatus === 'READY_FOR_PICKUP_PPD';

  // Combine trackerList with selected packages for display
  const displayTrackerData = () => {
    const trackerList = orderData?.trackerList && Array.isArray(orderData.trackerList) && orderData.trackerList.length > 0
      ? orderData.trackerList.map((tracker: any) => ({
        box: tracker.packageName || tracker.name || '--',
        trackerInfo: tracker.trackerId || tracker.name || null,
        temperature: tracker.temperature ?? null,
        humidity: tracker.humidity ?? null,
        lastUpdate: tracker.lastUpdatedAt || null,
        status: tracker.trackerId ? 'Active' : 'Not Found',
      }))
      : [];

    // Add selected packages that aren't already in trackerList
    const selectedPackageNames = new Set(trackerList.map((t: any) => t.box));
    const additionalPackages = selectedPackages
      .filter((pkg: any) => !selectedPackageNames.has(pkg.packageName))
      .map((pkg: any) => ({
        box: pkg.packageName,
        trackerInfo: pkg.transxId || null,
        temperature: null,
        humidity: null,
        lastUpdate: null,
        status: 'Active' as const,
      }));

    return [...trackerList, ...additionalPackages];
  };

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Header Section */}
        <PageHeader
          title={orderData.title || orderData.productName || 'Order Details'}
          onBack={() => router.back()}
          leftBadges={
            <div className='d-flex gap-2 flex-wrap align-items-center'>
              <Badge variant="active">Active</Badge>
              <Badge variant="default">Open RFQ</Badge>
            </div>
          }
          rightBadges={
            <div className={styles.actionButtonsRow}>
              <div className={styles.messageDropdownWrapper}>
                <button
                  ref={messageButtonRef}
                  className={styles.actionIconButton}
                  onClick={handleChat}
                  aria-label="Chat"
                >
                  <Image
                    src={messageIcon}
                    alt="Chat"
                    width={20}
                    height={20}
                  />
                </button>
                {orderData && showMessageDropdown && (
                  <MessageDropdown
                    orderId={orderData?.id || orderId}
                    orderDetails={orderData}
                    className={styles.messageDropdown}
                    isOpen={showMessageDropdown}
                    onToggle={setShowMessageDropdown}
                    hideButton={true}
                    triggerRef={messageButtonRef}
                  />
                )}
              </div>
              <button
                className={styles.actionIconButton}
                onClick={handlePrint}
                aria-label="Print"
              >
                <Image
                  src={printIcon}
                  alt="Print"
                  width={20}
                  height={20}
                />
              </button>
              <DownloadDocumentsPopover
                open={showDownloadModal}
                setIsOpen={setShowDownloadModal}
                sections={downloadSections}
                searchPlaceholder="Search by name or ID Number"
                trigger={
                  <button
                    className={styles.downloadButton}
                    aria-label="Download"
                  >
                    <span>Download</span>
                    <ChevronDown size={16} />
                  </button>
                }
              />
              <button
                className={styles.viewDsrButton}
                onClick={handleViewDSR}
              >
                <span>View DSR</span>
                <div className={styles.dsrBadge}>DSR</div>
              </button>
              <button
                className={styles.viewDsrButton}
                onClick={() => {
                  setShowBlockchainModal(true);
                  fetchBlockchainLogs({ variables: { orderId } }).then(({ data }: any) => {
                    if (data?.getBlockchainLogs?.success) {
                      setBlockchainLogs(data.getBlockchainLogs.data || []);
                    }
                  }).catch(() => {});
                }}
              >
                <span>Chain Log</span>
                <div className={styles.dsrBadge}>⛓</div>
              </button>
              {/* <DropdownMenu
                items={[]}
                align="right"
              /> */}
            </div>
          }
        />

        {shouldShowOrderUpdatesCard ? (
          <OrderUpdatesCard
            key={orderUpdatesVisibilityKey}
            items={previewOrderUpdates}
            countLabel={orderUpdatesCountLabel}
            markAsSeenLabel={orderUpdatesMarkAsSeenLabel}
            isCollapsed={hasSeenOrderUpdates}
            onMarkAsSeen={handleMarkOrderUpdatesAsSeen}
            onViewFullActivityLog={handleViewFullActivityLog}
            showCountdownBorder
            countdownDurationMs={ORDER_UPDATES_AUTO_MARK_DELAY_MS}
          />
        ) : null}

        {/* Status Tabs */}
        {/* <div className={styles.statusTabs}>
          <button className={`${styles.tab} ${styles.tabActive}`}>
            Active
          </button>
          <button className={styles.tab}>Open RFQ</button>
          <button className={styles.tab}>For Seller</button>
        </div> */}

        {/* Shipment Tracking Cards - Single box with one stepper when multiple transx; one card per transx when single */}
        {transxOrderDetails.length > 1 ? (
          <ShipmentTrackingCardGroupWrapper>
            <ShipmentTrackingCard
              variant="headerAndStepperOnly"
              isCancelledOrDisputed={cancelledOrDisputed}
              poId={orderData.id}
              orderDetailsData={orderData}
              connectedOrdersData={connectedOrdersData}
              nftHolder={orderData.nftDetails?.nftHolder}
              orderStatus={transxOrderDetails[0]?.orderStatus || orderData.orderStatus}
              orderId={orderData.id}
              rfqType={rfqType}
              title={transxOrderDetails[0]?.title || orderData.title}
              transx={transxOrderDetails[0]?.transx || orderData.transx}
              pickupAddress={transxOrderDetails[0]?.pickupAddress || orderData.pickupAddress}
              driverData={orderData.driverData}
              vehicleData={orderData.vehicleData}
              additionalRequiredProduct={orderData?.additionalRequiredProduct}
              transxOrderDetails={transxOrderDetails}
              trackerList={orderData.trackerList}
              pickupDate={transxOrderDetails[0]?.pickupDate || orderData.pickupDate}
              deliveryDate={transxOrderDetails[0]?.expectedDeliveryDate}
              onPostSecondaryMarket={() => { window.location.href = '/app/secondary-market'; }}
              onStatusUpdate={() => { }}
              onShippingLabel={() => handleShippingLabel(transxOrderDetails[0]?.id)}
              onAddItems={() => handleAddItems(transxOrderDetails[0]?.transxPo?.rfqId)}
              onGenerateQR={() => handleGenerateQR(transxOrderDetails[0])}
              onComm={() => { }}
              onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
              transxPo={transxOrderDetails[0]?.transxPo}
            />
            {transxOrderDetails.map((transxDetail: any, index: number) => {
              const detailPoId = transxDetail?.id || transxDetail?.transxPo?.ppdPOId || transxDetail?.transxPo?.bstPOId || poId;
              const detailPackageData = parsePackageDetails(transxDetail?.packageDetails);
              const shouldShowReviewSection =
                index === transxOrderDetails.length - 1;
              const detailIsFedex = String(transxDetail?.thirdPartyServiceType ?? transxDetail?.serviceType ?? orderData?.thirdPartyServiceType ?? '').toUpperCase().includes('FEDEX');
              return (
                <Fragment key={transxDetail?.id || index}>
                  <ShipmentTrackingCard
                    variant="contentOnly"
                    showReviewSection={shouldShowReviewSection}
                    isCancelledOrDisputed={cancelledOrDisputed}
                    poId={detailPoId || orderData.id}
                    transxOrderDetailsPoId={detailPoId}
                    orderDetailsData={orderData}
                    connectedOrdersData={connectedOrdersData}
                    refetchConnectedOrders={refetchConnectedOrders}
                    nftHolder={orderData.nftDetails?.nftHolder}
                    orderStatus={transxDetail?.orderStatus || orderData.orderStatus}
                    orderId={orderData.id}
                    rfqType={rfqType}
                    isAllItemsAdded={transxDetail?.isAllItemsAdded}
                    title={transxDetail?.title || orderData.title}
                    transx={transxDetail?.transx || orderData.transx}
                    pickupAddress={transxDetail?.pickupAddress || orderData.pickupAddress}
                    driverData={orderData.driverData}
                    vehicleData={orderData.vehicleData}
                    packageDetails={detailPackageData}
                    transxOrderDetails={transxOrderDetails}
                    trackerList={orderData.trackerList}
                    pickupDate={transxDetail?.pickupDate || orderData.pickupDate}
                    deliveryDate={transxDetail?.expectedDeliveryDate}
                    assignedDriverName={transxDetail?.assignedDriverName}
                    assignedDriverPhone={transxDetail?.assignedDriverPhone}
                    assignedVehicleNumber={transxDetail?.assignedVehicleNumber}
                    onPostSecondaryMarket={() => { window.location.href = '/app/secondary-market'; }}
                    onStatusUpdate={() => { }}
                    onShippingLabel={() => handleShippingLabel(detailPoId)}
                    onAddItems={() => handleAddItems(transxDetail?.transxPo?.rfqId)}
                    onGenerateQR={() => handleGenerateQR(transxDetail)}
                    onComm={() => { }}
                    onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
                    transxPo={transxDetail?.transxPo}
                  />
                  <SubOrderTradeDocuments
                    orderId={detailPoId || orderData.id}
                    orderStatus={transxDetail?.orderStatus || orderData.orderStatus}
                    isInternational={detailIsFedex ? !!orderData?.isInternational : true}
                    isFedex={detailIsFedex}
                    orderType={detailIsFedex ? ORDER_TYPE.THIRD_PARTY : ORDER_TYPE.GOX}
                    pickupAddress={transxDetail?.pickupAddress ?? orderData?.pickupAddress}
                    deliveryAddress={transxDetail?.deliveryAddress ?? orderData?.deliveryAddress}
                  />
                </Fragment>
              );
            })}
          </ShipmentTrackingCardGroupWrapper>
        ) : transxOrderDetails.length === 1 ? (
          (() => {
            const transxDetail = transxOrderDetails[0];
            const detailPoId = transxDetail?.id || transxDetail?.transxPo?.ppdPOId || transxDetail?.transxPo?.bstPOId || poId;
            const detailPackageData = parsePackageDetails(transxDetail?.packageDetails);
            const fallbackPackageData = parsePackageDetails(
              orderData?.packageDetails
            ).filter((pkg: any) => pkg?.transxOrderId === transxDetail?.id);
            const scopedPackageData =
              detailPackageData.length > 0
                ? detailPackageData
                : fallbackPackageData;
            return (
              <ShipmentTrackingCard
                key={transxDetail?.id || detailPoId || orderData.id}
                isCancelledOrDisputed={cancelledOrDisputed}
                poId={orderData.id}
                transxOrderDetailsPoId={detailPoId}
                orderDetailsData={orderData}
                connectedOrdersData={connectedOrdersData}
                nftHolder={orderData.nftDetails?.nftHolder}
                orderStatus={transxDetail?.orderStatus || orderData.orderStatus}
                orderId={orderData.id}
                rfqType={rfqType}
                isAllItemsAdded={transxDetail?.isAllItemsAdded}
                title={transxDetail?.title || orderData.title}
                transx={transxDetail?.transx || orderData.transx}
                pickupAddress={transxDetail?.pickupAddress || orderData.pickupAddress}
                driverData={orderData.driverData}
                vehicleData={orderData.vehicleData}
                packageDetails={scopedPackageData}
                additionalRequiredProduct={orderData?.additionalRequiredProduct}
                transxOrderDetails={transxOrderDetails}
                trackerList={orderData.trackerList}
                pickupDate={transxDetail?.pickupDate || orderData.pickupDate}
                deliveryDate={transxDetail?.expectedDeliveryDate}
                assignedDriverName={transxDetail?.assignedDriverName}
                assignedDriverPhone={transxDetail?.assignedDriverPhone}
                assignedVehicleNumber={transxDetail?.assignedVehicleNumber}
                onPostSecondaryMarket={() => { window.location.href = '/app/secondary-market'; }}
                onStatusUpdate={() => { }}
                onShippingLabel={() => handleShippingLabel(detailPoId)}
                onAddItems={() => handleAddItems(transxDetail?.transxPo?.rfqId)}
                onGenerateQR={() => handleGenerateQR(transxDetail)}
                onComm={() => { }}
                onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
                transxPo={transxDetail?.transxPo}
                tradeDocsSections={fedexTradeDocSections}
              />
            );
          })()
        ) : (
          // Fallback: Show main order data if no transxOrderDetails
          <ShipmentTrackingCard
            poId={poId || orderData.id}
            isCancelledOrDisputed={cancelledOrDisputed}
            orderStatus={orderData.orderStatus}
            orderDetailsData={orderData}
            connectedOrdersData={connectedOrdersData}
            orderId={orderData.id}
            nftHolder={orderData.nftDetails?.nftHolder}
            rfqType={rfqType}
            title={orderData.title}
            additionalRequiredProduct={orderData?.additionalRequiredProduct}
            transxOrderDetails={
              shouldHideFallbackShipmentDetails ? null : transxOrderDetails
            }
            showBuyerTransportWaitingMessage={shouldHideFallbackShipmentDetails}
            transx={orderData.transx}
            pickupAddress={orderData.pickupAddress}
            driverData={orderData.driverData}
            vehicleData={orderData.vehicleData}
            packageDetails={packageData}

            trackerList={orderData.trackerList}
            pickupDate={orderData.pickupDate}
            deliveryDate={orderData.deliveryDate}
            onPostSecondaryMarket={() => {
              window.location.href = '/app/secondary-market';
            }}
            onStatusUpdate={() => {
              // Refetch order details if needed
            }}
            onShippingLabel={() => handleShippingLabel()}
            onAddItems={showActionButtons ? () => handleAddItems(orderData?.sellerPo?.rfqId || orderData?.transxPo?.rfqId) : undefined}
            onGenerateQR={showActionButtons ? () => handleGenerateQR(orderData) : undefined}
            onComm={() => {
              // Handle communication
            }}
            onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
            transxPo={orderData?.transxPo}
            tradeDocsSections={fedexTradeDocSections}
          />
        )}

        {/* Cancelled / Disputed banner — sits between the PO ID / shipment header
            and the order details body (guide §4.1, §8) */}
        <OrderStatusBanner order={orderData} />

        {/* Show Tracker Information when trackerList exists or selected packages exist.
            Hidden for cancelled / disputed orders (operational data — guide §5, §6). */}
        {!cancelledOrDisputed &&
          ((orderData?.trackerList && Array.isArray(orderData.trackerList) && orderData.trackerList.length > 0) ||
          selectedPackages.length > 0) ? (
          <TrackerInformation trackerData={displayTrackerData()} />
        ) : null}
        {showTradeDocsSection && transxOrderDetails.length <= 1 && !fedexTradeDocSections && (
          <div>
            <ShipmentBadge pickupAddress={orderData?.pickupAddress} deliveryAddress={orderData?.deliveryAddress} />
            <TradeDocumentsSection
              orderStatus={orderData?.orderStatus ?? ''}
              documents={tradeDocuments}
              canUpload={canUploadTradeDoc}
              onUpload={canUploadTradeDoc ? handleTradeDocUpload : undefined}
              AttachmentViewer={AttachmentViewer}
              orderType={resolvedOrderType}
            />
          </div>
        )}
        <RFQDetailsCard
          rfqDetails={{
            id: rfqData.id,
            productName: rfqData.productName,
            createdAt: rfqData.createdAt,
            expectedDeliveryDate: rfqData.expectedDeliveryDate,
            expectedPrice: rfqData.expectedPrice,
            quantity: rfqData.quantity ? String(rfqData.quantity) : undefined,
            unit: rfqData.unit,
            detailRequirements: rfqData.additionalNotes,
            integrityTracker: rfqData.integrityTracker,
            productUnitPrice:
              orderData.productQuotePrice || rfqData.productQuotePrice,
            buyerName: rfqData.buyerName,
            buyerData: {
              image: orderData.buyerImage,
            },
            address: orderData.buyer?.address
              ? {
                  addressLine1: orderData.buyer.address.addressLine1,
                  addressLine2: orderData.buyer.address.addressLine2,
                  city: orderData.buyer.address.city,
                  state: orderData.buyer.address.state,
                  country: orderData.buyer.address.country,
                  zipCode:
                    orderData.buyer.address.zipCode ||
                    orderData.buyer.address.postalCode ||
                    orderData.buyer.address.pincode,
                }
              : undefined,
          }}
          businessDetails={{
            fullName: orderData.buyer?.fullName || orderData.buyer?.name,
            businessName: orderData.buyer?.businessName,
          }}
          formatDate={formatDate}
          disableExpectedPriceFallbacks
          expectedPriceFallbackPlaceholder="-"
          onViewProfile={handleViewProfile}
          preferredVendorLocation={formatPreferredLocation(
            orderData.preferredLocation,
            orderData.pickupAddress
          )}
          preferredVendorLocationDisplay="inline"
          buyerAverageRating={orderData.buyerRating}
        />
        {/* Order Overview Section */}
        <OrderOverview
          orderData={{
            ...orderData,
            trackerFee: orderData.trackerFee ?? orderData.trackerCost,
            platformFeeItem,
            rfqId:
              orderData.rfqId ||
              orderData.ppdPo?.rfqId ||
              orderData.sellerPo?.rfqId ||
              orderData.transxPo?.rfqId,
            rfqRaisedDate: orderData.rfqRaisedDate || orderData.createdAt,
            estimatedDeliveryTime: Array.isArray(orderData.estimatedDeliveryTime)
              ? orderData.estimatedDeliveryTime[0]
              : orderData.estimatedDeliveryTime,
            totalEstimatedValue:
              orderData.totalEstimatedValue ??
              orderData.quoteData?.overallPrice ??
              orderData.total,
          }}
          poType="Ppd"
          useConnectedPpdServices
        />
        <AdditionalProductTable
          additionalRequiredProduct={orderData.additionalRequiredProduct}
        />

        {/* Transport Details Card */}
        {(deliveryPackageData.length > 0 ||
          quoteData.pickUpAddress ||
          quoteData.trackerData) && (
            <TransportDetailsCard
              packages={deliveryPackageData}
              trackerData={quoteData.trackerData}
              pickupAddress={quoteData.pickUpAddress}
              farmName={orderData?.farmData?.farmName}
              integrityTracker={orderData?.integrityTracker || false}
              // PPD pickup and delivery are the same facility, so show a single
              // merged address block instead of two identical sections
              hidePreparationAddress
              pickupAddressTitle="Material Pickup & Delivery Address"
            />
          )}

        {shouldShowTrackerRequirementCard && (
          <TrackerRequirementSummaryCard
            trackerRequired={orderData?.trackerRequired}
            trackerCost={orderData?.trackerCost}
          />
        )}

        {/* Additional Notes Card */}
        <AdditionalNotesSummaryCard
          notes={orderData.notes || orderData.additionalNotes || 'N/A'}
          furtherNegotiationText={
            orderData.furtherNegotiationPossible === true
              ? 'Yes'
              : orderData.furtherNegotiationPossible === false
                ? 'No'
                : 'No'
          }
        />

        <ActivityLogDrawer
          open={isActivityLogOpen}
          onClose={() => setIsActivityLogOpen(false)}
          items={fullActivityLogItems}
        />
      </div>

      {/* Add Items Modal */}
      {showAddItemsModal && (
        <AddItemsTransportModal
          isOpen={showAddItemsModal}
          onClose={() => {
            setShowAddItemsModal(false);
            setCurrentTransxRfqId(null);
          }}
          orderId={orderId}
          refetchOrder={refetchOrderDetails}
          rfqId={currentTransxRfqId || orderData?.sellerPo?.rfqId || orderData?.transxPo?.rfqId || null}
          packages={packageData}
          onConfirm={(selectedPackageNames: string[]) => {
            // Filter selected packages from packageData
            const selected = packageData.filter((pkg: any) =>
              selectedPackageNames.includes(pkg.packageName)
            );
            setSelectedPackages(selected);
            setShowAddItemsModal(false);
            setCurrentTransxRfqId(null);
            // Note: Success toast is handled in the modal after API call
          }}
        />
      )}

      {/* Package Selection Modal for Shipping Label */}
      {showPackageSelectionModal && (
        <PackageSelectionModal
          isOpen={showPackageSelectionModal}
          onClose={() => setShowPackageSelectionModal(false)}
          packages={selectedPackages.map((pkg: any) => ({
            packageName: pkg.packageName,
            transxId: pkg.transxId,
          }))}
          onSelect={handlePackageSelect}
        />
      )}

      {/* Confirmation Modal */}
      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmationYes}
          onDownloadLabel={handlePackageSelect}
          packages={packageData.map((pkg: any) => ({
            packageName: pkg.packageName,
            transxId: pkg.transxId,
          }))}
        />
      )}
      {showNftReceivedCard && (
        <NftSentCard
          flipped={flipped}
          setFlipped={setFlipped}
          vanished={vanished}
          setVanished={setVanished}
          initial={initial}
          setInitial={setInitial}
          handleClick={handleClick}
          order={orderData}
          setshowNftReceivedCard={setshowNftReceivedCard}
          isfly={isflyDown}
          isflyUp={isflyUp}
          handleUpdate={handleUpdate}
        />
      )}
      {/* QR Modal */}
      {showQRModal && (
        <ShowQRPickupModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          details={{
            ...(qrModalDetails || {}),
            generateData: qrData || undefined,
          }}
        />
      )}

      {/* NFT Card Preview */}
      {showNft && (
        <NftCardPreview
          order={orderData}
          show={showNft}
          onClose={() => setShowNft(false)}
          handleQRClick={(e: any) => {
            e.preventDefault();
            e.stopPropagation();
            setShowOrderDetailsModal(true);
          }}
        />
      )}

      {/* Order Detail Modal - shows on click QR of card preview */}
      {showOrderDetailsModal && (
        <OrderDetailModal
          orderDetails={orderData}
          onClose={() => setShowOrderDetailsModal(false)}
        />
      )}

      <PpdDsrCustodyModal
        isOpen={showDsrCustodyModal}
        onClose={() => setShowDsrCustodyModal(false)}
        ownerName={
          orderData?.buyer?.fullName ||
          orderData?.buyer?.name ||
          orderData?.buyer?.businessName ||
          null
        }
        orderData={orderData}
        connectedOrdersData={connectedOrdersData}
      />

      {/* Blockchain Details Modal */}
      {showBlockchainModal && (
        <BlockchainDetailsModal
          onClose={() => setShowBlockchainModal(false)}
          logs={blockchainLogs}
          loading={blockchainLogsLoading}
          showCopyTxHash
        />
      )}

      {/* Buyer Profile Modal */}
      {(orderData?.buyer?.id || orderData?.buyerId) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={handleCloseProfileModal}
          buyerId={orderData?.buyer?.id || orderData?.buyerId}
          userType="buyer"
        />
      )}
    </div>
  );
}
