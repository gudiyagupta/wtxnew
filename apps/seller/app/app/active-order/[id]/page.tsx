'use client';

import React, { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import moment from 'moment';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { GET_CONNECTED_ORDERS, GET_ORDER_DETAIL, GET_TRADE_DOCUMENTS_LIST, UPLOAD_TRADE_DOCUMENT, ATTACH_FEDEX_POST_DOCUMENT } from 'apps/seller/graphql/queries/new-rfq';
import { Storage } from 'aws-amplify';
import AttachmentViewer from 'apps/seller/components/message/attachment-viewer';
import type { TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import {
  GENERATE_RQ_CODE_SELLER,
  GENERATE_LABEL,
  CheckOrderStatus,
  ASSIGN_BOXES_TO_TRANSX_RFQ,
  GET_BLOCKCHAIN_LOGS,
} from 'apps/seller/graphql/queries/order';
import { GET_PLATFORM_FEE } from 'apps/seller/graphql/queries/payment';
import { motion } from 'framer-motion';
import { ActiveOrderDetailSkeleton } from './ActiveOrderDetailSkeleton';
import {
  ActivityLogDrawer,
  DownloadDocumentsPopover,
  OrderOverview,
  OrderUpdatesCard,
  TradeDocumentsSection,
  ShipmentBadge,
  type OrderUpdatesCardItem,
} from '@wtx/shared/ui';
import RFQDetailsSection from 'apps/seller/components/rfq-components/rfq-details-section';
import RFQStatusTracker from 'apps/seller/components/rfq-components/rfq-status-tracker';
import TrackerInformation from 'apps/seller/components/active-order/tracker-information';
import ShipmentTrackingCard from 'apps/seller/components/active-order/shipment-tracking-card';
import AddItemsTransportModal from 'apps/seller/components/modal/AddItemsTransportModal';
import PackageSelectionModal from 'apps/seller/components/modal/PackageSelectionModal';
import ConfirmationModal from 'apps/seller/components/modal/ConfirmationModal';
import ShowQRPickupModal from 'apps/seller/components/modal/ShowQRPickupModal';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  TransportDetailsCard,
  AdditionalNotesSummaryCard,
} from '@wtx/shared/ui';
import { formatDate } from 'apps/seller/utils/functions';
import { isCancelledOrDisputed } from 'apps/seller/utils/orderStatus';
import OrderStatusBanner from 'apps/seller/components/active-order/OrderStatusBanner';
import styles from './page.module.css';
import NftSentCard from 'apps/seller/app/(todo)/nft-sent/page';
import NftCardPreview from 'apps/seller/app/(todo)/nft-preview/page';
import OrderDetailModal from '../../order/OrderDetailModal';
import SellerDsrCustodyModal from './seller-dsr-custody-modal';
import BlockchainDetailsModal from './blockchain-details-modal';
import BuyerProfileModal from '../../../../components/new-rfq/BuyerProfileModal';
import MessageDropdown from '../../../../components/message/message-dropdown';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import messageIcon from '../../../../../../libs/shared/ui/src/assets/message-icon.png';
import printIcon from '../../../../../../libs/shared/ui/src/assets/print-icon.png';
import { useOrderDocumentsSections } from 'apps/seller/components/order-documents/useOrderDocumentsSections';
import { SellerFedexChildTradeDocSection } from 'apps/seller/components/order-documents/SellerFedexChildTradeDocSection';
import {
  fetchOrderActionLog,
  markOrderActionLogAsRead,
  type OrderActionLogEntry,
} from 'apps/seller/utils/actionLogApi';
import { isReviewSubmittedForStep } from 'apps/seller/components/active-order/review-utils';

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
  return (doc?.uploadedByName ?? '').trim();
}

function SubOrderTradeDocuments({
  orderId,
  orderStatus,
  isInternational,
  isFedex,
  orderType,
  pickupAddress,
  deliveryAddress,
  trackingNumber,
}: {
  orderId: string;
  orderStatus: string;
  isInternational: boolean;
  isFedex: boolean;
  orderType: string;
  pickupAddress?: any;
  deliveryAddress?: any;
  trackingNumber?: string | null;
}) {
  const [uploadMutation] = useMutation(UPLOAD_TRADE_DOCUMENT);
  const [attachPostMutation] = useMutation(ATTACH_FEDEX_POST_DOCUMENT);

  const { data, refetch } = useQuery(GET_TRADE_DOCUMENTS_LIST, {
    variables: { input: { orderId } },
    skip: !orderId || !isInternational,
    fetchPolicy: 'cache-and-network',
  });

  const documents: TradeDocument[] = (data?.getTradeDocumentsList?.data ?? []).map(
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

      let success = false;
      let errorMsg = 'Upload failed';

      if (isFedex) {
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

  const PRE_ON_HOLD_STATUSES = ['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED'];

  if (!isInternational || PRE_ON_HOLD_STATUSES.includes(orderStatus)) return null;

  const canUpload = !PRE_ON_HOLD_STATUSES.includes(orderStatus);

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
  const [orderData, setOrderData] = useState<any>(null);
  const [connectedOrdersData, setConnectedOrdersData] = useState<any>(null);
  const [showAddItemsModal, setShowAddItemsModal] = useState(false);
  const [showPackageSelectionModal, setShowPackageSelectionModal] =
    useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);
  const [labelLoading, setLabelLoading] = useState(false);
  const [selectedPackages, setSelectedPackages] = useState<any[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [currentTransxRfqId, setCurrentTransxRfqId] = useState<string | null>(
    null
  );
  // Transx PO id (the PO ID shown on the shipment card) used as poId for GenerateLabel
  const [labelTransxPoId, setLabelTransxPoId] = useState<string | null>(null);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [transxDetail, setTransxDetail] = useState<any>(null);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isflyUp, setFlyUp] = useState(true);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<
    'Active' | 'Open RFQ' | 'For Seller'
  >('Active');
  const [showNft, setShowNft] = useState<boolean>(false);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [showDsrCustodyModal, setShowDsrCustodyModal] = useState(false);
  const [showBlockchainModal, setShowBlockchainModal] = useState(false);
  const [blockchainLogs, setBlockchainLogs] = useState<any[]>([]);
  const [isMessageDropdownOpen, setIsMessageDropdownOpen] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [hasSeenOrderUpdates, setHasSeenOrderUpdates] = useState(false);
  const [isActivityLogOpen, setIsActivityLogOpen] = useState(false);
  const [actionLogEntries, setActionLogEntries] = useState<OrderActionLogEntry[] | null>(
    null
  );
  const orderId = params.id;

  const [GenerateQRData] = useMutation(GENERATE_RQ_CODE_SELLER);
  const [GenerateLabel] = useMutation(GENERATE_LABEL);
  const [uploadTradeDocMutation] = useMutation(UPLOAD_TRADE_DOCUMENT);
  const [attachFedexPostDocMutation] = useMutation(ATTACH_FEDEX_POST_DOCUMENT);

  const fedexChildOrderId =
    Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0
      ? orderData.fedexChildOrderMeta[0]?.childOrderId
      : null;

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
    fedexChildOrderId ||
    tradeDocTransxPoId ||
    orderData?.sellerPo?.poId ||
    orderData?.ppdPo?.poId ||
    orderData?.mainOrderId ||
    orderData?.id;

  const { data: tradeDocsData, refetch: refetchTradeDocs } = useQuery(
    GET_TRADE_DOCUMENTS_LIST,
    {
      variables: { input: { orderId: tradeDocPoId ?? '' } },
      skip: !tradeDocPoId,
      fetchPolicy: 'cache-and-network',
    }
  );

  const tradeDocuments: TradeDocument[] = (
    tradeDocsData?.getTradeDocumentsList?.data ?? []
  ).map((doc: any): TradeDocument => ({
    id: doc.id,
    name: doc.document?.name ?? 'Unknown',
    documentType: normalizeDocType(doc.documentType ?? ''),
    uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
    uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
    uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
    url: doc.document?.url ?? '',
  }));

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
          <SellerFedexChildTradeDocSection
            key={childOrderId}
            childOrderId={childOrderId}
            orderStatus={orderData?.orderStatus ?? ''}
            trackingNumber={childTrackingNumber}
            pickupAddress={childOrder?.pickupAddress || orderData?.pickupAddress}
            deliveryAddress={childOrder?.deliveryAddress || orderData?.deliveryAddress}
          />
        );
      })
    : undefined;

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

      const fedexChildMeta = Array.isArray(orderData?.fedexChildOrderMeta) && orderData.fedexChildOrderMeta.length > 0
        ? orderData.fedexChildOrderMeta[0]
        : null;
      const isFedexChildOrder = !!fedexChildMeta;

      const matchedFedexOrder = fedexChildMeta
        ? (orderData?.fedexTranxOrder ?? []).find(
            (fo: any) => fo?.id === fedexChildMeta.childOrderId
          )
        : null;
      const postShipmentStatuses = ['IN_TRANSIT', 'IN_TRANSIT_PPD', 'DELIVERED'];
      const trackingNumber =
        matchedFedexOrder?.trackingNumber ??
        matchedFedexOrder?.masterTrackingNumber ??
        matchedFedexOrder?.deliveryData?.[0]?.trackingNumber ??
        matchedFedexOrder?.deliveryData?.[0]?.masterTrackingNumber ??
        orderData?.masterTrackingNumber ??
        null;
      const isFedexLegacy = String(orderData?.thirdPartyServiceType ?? orderData?.serviceType ?? '')
        .toUpperCase().includes('FEDEX') ||
        (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0);
      const isPostShipment =
        isFedexLegacy &&
        !!trackingNumber &&
        postShipmentStatuses.includes(orderData?.orderStatus ?? '');

      let success = false;
      let errorMsg = 'Upload failed';

      if (isFedexChildOrder) {
        const { data: uploadData } = await attachFedexPostDocMutation({
          variables: {
            input: {
              orderId: fedexChildMeta.childOrderId,
              trackingNumber,
              documentType: payload.documentType.toUpperCase(),
              document: docInput,
              notes: payload.notes || null,
            },
          },
        });
        success = uploadData?.attachFedexPostDocument?.success;
        errorMsg = uploadData?.attachFedexPostDocument?.message || 'Upload failed';
      } else if (isPostShipment) {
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
      console.error('[TradeDocUpload] failed:', err);
      toast.error(err?.message || 'Upload failed');
      uploadError = err instanceof Error ? err : new Error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
    if (uploadError) throw uploadError;
  };
  const autoAssignDoneRef = useRef(false);
  const [autoAssignBoxes] = useMutation(ASSIGN_BOXES_TO_TRANSX_RFQ);
  const [fetchBlockchainLogs, { loading: blockchainLogsLoading }] = useLazyQuery(
    GET_BLOCKCHAIN_LOGS,
    { fetchPolicy: 'network-only' }
  );
  const {
    data,
    loading,
    refetch: refetchOrderDetails,
  } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      orderId: orderId,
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

  //Get Platform Fee from API
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const downloadSections = useOrderDocumentsSections(orderData?.id);

  useEffect(() => {
    if (data?.getOrderDetailsById?.data) {
      setOrderData(data.getOrderDetailsById.data);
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

  // Get transxOrderDetails array
  const transxOrderDetails =
    orderData?.transxOrderDetails &&
      Array.isArray(orderData.transxOrderDetails) &&
      orderData.transxOrderDetails.length > 0
      ? orderData.transxOrderDetails
      : [];

  // Check if there are multiple transx orders
  const hasMultipleTransxOrders = transxOrderDetails.length > 1;

  const isFedexOrder =
    String(orderData?.thirdPartyServiceType ?? orderData?.serviceType ?? '')
      .toUpperCase().includes('FEDEX') ||
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0);
  // orderData?.isInternational is only set once the shipment label is
  // created, which lags behind when the seller can start uploading trade
  // docs (e.g. during Processing). Fall back to comparing pickup/delivery
  // country — same signal ShipmentBadge already uses — so the section isn't
  // hidden just because the backend flag hasn't caught up yet.
  const deliveryAddressForIntlCheck = Array.isArray(orderData?.deliveryAddress)
    ? orderData?.deliveryAddress?.[0]
    : orderData?.deliveryAddress;
  const isInternationalByAddress = !!(
    orderData?.pickupAddress?.country &&
    deliveryAddressForIntlCheck?.country &&
    orderData.pickupAddress.country !== deliveryAddressForIntlCheck.country
  );
  // FedEx orders: show trade docs when international (by flag or address),
  // or when documents already exist.
  // Normal orders: show trade docs for all (domestic + international)
  const showTradeDocsSection = isFedexOrder
    ? !!orderData?.isInternational || isInternationalByAddress || tradeDocuments.length > 0
    : true;
  const resolvedOrderType = isFedexOrder ? 'thirdParty' : 'gox';

  // Determine which orderId and orderStatus to use for CheckOrderStatus
  // For multiple orders: use the specific transxOrderDetail that QR was generated for
  // For single order: use the main orderId and orderStatus
  const checkOrderId = transxDetail?.id
    ? transxDetail.id
    : orderId;

  const checkOrderStatus = transxDetail?.orderStatus
    ? transxDetail.orderStatus
    : orderData?.orderStatus;

  // Determine if polling should be active
  // For multiple orders: check if transxDetail status is PROCESSING or READY_FOR_PICKUP_SELLER
  // For single order: check if main orderStatus is READY_FOR_PICKUP_SELLER
  const shouldPoll = qrData && (
    hasMultipleTransxOrders
      ? (transxDetail?.orderStatus === 'PROCESSING' ||
         transxDetail?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
         transxDetail?.orderStatus === 'DRIVER_CONFIRMED')
      : (orderData?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
         orderData?.orderStatus === 'DRIVER_CONFIRMED')
  );

  const { data: checkOrderData } = useQuery(CheckOrderStatus, {
    pollInterval: shouldPoll ? 5000 : 0,
    variables: {
      orderId: checkOrderId,
      orderStatus: checkOrderStatus,
    },
    fetchPolicy: 'network-only',
    skip: !checkOrderId || !qrData,
  });

  const OrderStatusCheckInfo = checkOrderData?.orderStatusCheck?.data;
  useEffect(() => {
    if (
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD' ||
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT'
    ) {
      // close QR modal
      if (showQRModal) {
        setShowQRModal(false);
        setQrData(null);
      }
      // show card animation
      setFlyDown(false);
      setshowNftReceivedCard(true);
      setFlyUp(true);
      setTimeout(() => {
        setFlyUp(false);
        setshowNftReceivedCard(false);
        window.location.reload();
        refetchOrderDetails();
      }, 8000);
    }
  }, [OrderStatusCheckInfo]);

  // Get first transxOrderDetail for fallback values
  const transxOrderDetail =
    transxOrderDetails.length > 0 ? transxOrderDetails[0] : null;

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

  // Calculate items ready (this would come from API in real scenario)
  const childOrders = orderData?.childOrder
    ? Array.isArray(orderData.childOrder)
      ? orderData.childOrder
      : [orderData.childOrder]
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
    }, ORDER_UPDATES_ANIMATION_DURATION_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [orderId, orderUpdatesVisibilityKey, shouldShowOrderUpdatesCard, unreadActionLogEntries.length]);

  // Automatic box assignment for a single, unambiguous TransX sub-order.
  // Mirrors the Flutter app (order_detailed_screen.dart): when the main order
  // has exactly ONE TransX sub-order, still has unassigned boxes, and that
  // sub-order hasn't had all its items added, assign ALL of the seller's
  // packages (orderData.packageDetails[].packageName) to that sub-order's RFQ —
  // no Add Items picker, no GetMatchingBoxesForTransxRFQ round trip. Fires once
  // per page visit (autoAssignDoneRef); no automatic retry on failure. Multiple
  // sub-orders (ambiguous) keep the manual Add Items flow.
  useEffect(() => {
    if (autoAssignDoneRef.current || !orderData) return;

    const firstDetail = transxOrderDetails[0];
    const rfqId = firstDetail?.transxPo?.rfqId;
    const isSingleTransxOrder = transxOrderDetails.length === 1;
    const shouldAutoAssign =
      isSingleTransxOrder &&
      (orderData?.remainingBoxesToAssign ?? 0) > 0 &&
      !firstDetail?.isAllItemsAdded;

    if (!shouldAutoAssign || !rfqId) return;

    // Guard immediately so an unrelated re-render can't fire a second call,
    // even if the mutation below fails (matches Flutter: no auto-retry).
    autoAssignDoneRef.current = true;

    const packageNames = parsePackageDetails(orderData?.packageDetails)
      .map((pkg: any) => pkg?.packageName)
      .filter((name: any): name is string => Boolean(name));

    // An order with no packages recorded cannot be auto-assigned.
    if (packageNames.length === 0) return;

    autoAssignBoxes({
      variables: { input: { orderId, rfqId, packageNames } },
    })
      .then(({ data }: any) => {
        if (data?.assignBoxesToTransxRFQ?.success) {
          toast.success(
            data.assignBoxesToTransxRFQ.message ||
              'Boxes have been assigned to Transx RFQ'
          );
          // Re-fetch to refresh remainingBoxesToAssign / isAllItemsAdded.
          refetchOrderDetails();
        } else {
          toast.error(
            data?.assignBoxesToTransxRFQ?.message || 'Something went wrong'
          );
        }
      })
      .catch((err: any) => {
        console.error('Auto-assign boxes failed:', err);
        toast.error('Something went wrong');
      });
  }, [orderData]);

  // Now safe to do conditional returns after all hooks
  if (loading && !orderData) {
    return <ActiveOrderDetailSkeleton />;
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
    id: orderData.sellerPo?.rfqId || orderData.transxPo?.rfqId || orderData.id,
    expectedPrice: orderData?.expectedPrice,
    productName: orderData.item?.name || orderData.productName || 'N/A',
    createdAt: orderData.createdAt,
    expectedDeliveryDate:
      orderData.expectedDeliveryDate ||
      orderData.deliveryDate ||
      undefined,
    quantity: orderData.item?.quantity,
    unit: orderData.item?.unit,
    integrityTracker: orderData.integrityTracker || false,
    additionalNotes: orderData.notes,
    productQuotePrice: orderData.item?.price || orderData.subTotal,
    estimateTime: orderData.pickupDate
      ? moment(orderData.pickupDate).diff(moment(orderData.createdAt), 'days')
      : undefined,
    buyerName: orderData.buyer?.name || orderData.buyer?.fullName || 'N/A',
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
    packageDimensions: orderData.packageData
      ? orderData.packageData
      : undefined,
    trackerData: orderData.trackerData,
  };

  const isLivestockProduct =
    (typeof orderData?.item?.unit === 'string' &&
      orderData.item.unit.trim().toLowerCase() === 'head') ||
    Boolean(orderData?.livestockData);
  const buyerAddress = Array.isArray(orderData.buyer?.address)
    ? orderData.buyer.address[0]
    : orderData.buyer?.address;

  // Handler for Generate QR button
  const handleGenerateQR = async (transxOrderDetail: any) => {
    setQrLoading(true);
    setTransxDetail(transxOrderDetail);
    const toastId = toast.loading('Generating QR code...');
    try {
      // Get the specific PO ID from transxOrderDetail, fallback to main poId
      const specificPoId =
        transxOrderDetail?.id || poId;

      const { data } = await GenerateQRData({
        variables: {
          poId: specificPoId,
        },
      });
      if (data?.generateQRData?.success) {
        toast.success(
          data?.generateQRData?.message || 'QR code generated successfully'
        );
        setQrData(data?.generateQRData?.data);
        setShowQRModal(true);
        toast.dismiss(toastId);
      } else {
        toast.error(
          data?.generateQRData?.message || 'Failed to generate QR code'
        );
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

  // Handler for View DSR / NFT Card
  const handleViewCardClick = () => {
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
        toast.success(
          data?.generateLabel?.message || 'Label generated successfully'
        );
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

  // Check if order status is READY_FOR_PICKUP_SELLER or DRIVER_CONFIRMED (new driver confirmation flow)
  const showActionButtons =
    orderData?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
    orderData?.orderStatus === 'DRIVER_CONFIRMED';
  const isInTransit = orderData?.orderStatus === 'IN_TRANSIT';
  const itemsAdded = selectedPackages.length > 0;

  // Combine trackerList with packageDetails for display
  const displayTrackerData = () => {
    // Get all packageNames from packageDetails
    const packageDetailsList = parsePackageDetails(
      transxOrderDetail?.packageDetails || orderData?.packageDetails
    );
    const packageNames = packageDetailsList
      .map((pkg: any) => pkg.packageName)
      .filter(Boolean);

    // Create a map of trackerList by packageName for quick lookup
    const trackerMap = new Map<string, any>();
    if (orderData?.trackerList && Array.isArray(orderData.trackerList)) {
      orderData.trackerList.forEach((tracker: any) => {
        const pkgName = tracker.packageName || tracker.name;
        if (pkgName) {
          trackerMap.set(pkgName, tracker);
        }
      });
    }

    // Helper function to parse temperature from string like "25.35 °C" or number
    const parseTemperature = (
      tempStr: string | number | null | undefined
    ): number | null => {
      if (tempStr === null || tempStr === undefined) return null;
      if (typeof tempStr === 'number') return tempStr;
      const match = tempStr
        .toString()
        .trim()
        .match(/([\d.]+)/);
      return match ? parseFloat(match[1]) : null;
    };

    // Helper function to parse humidity from string like "68.18 %" or number
    const parseHumidity = (
      humStr: string | number | null | undefined
    ): number | null => {
      if (humStr === null || humStr === undefined) return null;
      if (typeof humStr === 'number') return humStr;
      const match = humStr
        .toString()
        .trim()
        .match(/([\d.]+)/);
      return match ? parseFloat(match[1]) : null;
    };

    // Process each packageName from packageDetails
    const trackerData = packageNames.map((packageName: string) => {
      const tracker = trackerMap.get(packageName);

      if (tracker) {
        // Tracker found - use tracker data
        return {
          box: packageName,
          trackerInfo: tracker.trackerId || tracker.name || null,
          temperature: parseTemperature(tracker.temperature),
          humidity: parseHumidity(tracker.humidity),
          lastUpdate: tracker.lastUpdatedAt || null,
          status: tracker.trackerId
            ? ('Active' as const)
            : ('Not Found' as const),
        };
      } else {
        // Tracker not found - show packageName with "Not Found" status
        return {
          box: packageName,
          trackerInfo: null,
          temperature: null,
          humidity: null,
          lastUpdate: null,
          status: 'Not Found' as const,
        };
      }
    });

    return trackerData;
  };

  return (
    <motion.div
      className={styles.container}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <div className={styles.inner}>
        {/* Header Section */}
        <PageHeader
          title={
            orderData.item?.name || orderData.productName || 'Order Details'
          }
          onBack={() => router.back()}
          leftBadges={
            <>
              <button
                onClick={() => setActiveFilter('Active')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Badge
                  variant={activeFilter === 'Active' ? 'active' : 'default'}
                >
                  Active
                </Badge>
              </button>
              <button
                onClick={() => setActiveFilter('Open RFQ')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Badge
                  variant={activeFilter === 'Open RFQ' ? 'active' : 'default'}
                >
                  {orderData?.rfqType === 'Invited'
                    ? 'Invited RFQ'
                    : 'Open RFQ'}
                </Badge>
              </button>
              <button
                onClick={() => setActiveFilter('For Seller')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Badge
                  variant={activeFilter === 'For Seller' ? 'active' : 'default'}
                >
                  For Seller
                </Badge>
              </button>
            </>
          }
          rightBadges={
            <>
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  onClick={() =>
                    setIsMessageDropdownOpen(!isMessageDropdownOpen)
                  }
                  style={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label="Chat"
                >
                  <Badge>
                    <Image
                      src={messageIcon}
                      alt="Chat"
                      width={18}
                      height={18}
                    />
                  </Badge>
                </button>
                {orderData && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      marginTop: '8px',
                      zIndex: 1050,
                    }}
                  >
                    <MessageDropdown
                      orderId={orderData?.id || orderId}
                      orderDetails={orderData}
                      className=""
                      isOpen={isMessageDropdownOpen}
                      onToggle={setIsMessageDropdownOpen}
                      hideButton={true}
                    />
                  </div>
                )}
              </div>
              <button
                onClick={() => console.log('Print clicked')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Print"
              >
                <Badge>
                  <Image src={printIcon} alt="Print" width={18} height={18} />
                </Badge>
              </button>
              <DownloadDocumentsPopover
                open={showDownloadModal}
                setIsOpen={setShowDownloadModal}
                sections={downloadSections}
                searchPlaceholder="Search by name or ID Number"
                trigger={
                  <button
                    style={{
                      border: 'none',
                      background: 'transparent',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    aria-label="Download"
                  >
                    <Badge>
                      Download
                      <ChevronDown size={14} style={{ marginLeft: '6px' }} />
                    </Badge>
                  </button>
                }
              />
              <button
                onClick={handleViewCardClick}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Badge>
                  View DSR
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      background: 'transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '2px solid black',
                      justifyContent: 'center',
                      fontSize: '6px',
                      fontWeight: 600,
                      color: 'black',
                      marginLeft: '6px',
                    }}
                  >
                    DSR
                  </span>
                </Badge>
              </button>
              <button
                onClick={() => {
                  setShowBlockchainModal(true);
                  fetchBlockchainLogs({ variables: { orderId } }).then(({ data }: any) => {
                    if (data?.getBlockchainLogs?.success) {
                      setBlockchainLogs(data.getBlockchainLogs.data || []);
                    }
                  }).catch(() => {});
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <Badge>
                  Chain Log
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '4px',
                      background: 'transparent',
                      display: 'inline-flex',
                      alignItems: 'center',
                      border: '2px solid black',
                      justifyContent: 'center',
                      fontSize: '6px',
                      fontWeight: 600,
                      color: 'black',
                      marginLeft: '6px',
                    }}
                  >
                    ⛓
                  </span>
                </Badge>
              </button>
              {/* <button
                onClick={() => console.log('More options clicked')}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="More options"
              >
                <Badge>
                  <MoreVertical size={18} color="#666666" />
                </Badge>
              </button> */}
            </>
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
            countdownDurationMs={ORDER_UPDATES_ANIMATION_DURATION_MS}
          />
        ) : null}

        {/* Shipment Tracking - Single UI for main order: one status stepper, consolidated transport sections */}
        {transxOrderDetails.length > 0 ? (
          transxOrderDetails.length > 1 ? (
            /* Multiple orders: consolidated UI - one header + status stepper, then per-transport content sections */
            <div className={styles.consolidatedShipmentCard}>
              <ShipmentTrackingCard
                poId={orderData.id}
                orderDetailsData={orderData}
                connectedOrdersData={connectedOrdersData}
                nftHolder={orderData.nftDetails?.nftHolder}
                transxOrderDetails={transxOrderDetails[0]}
                orderStatus={orderData.orderStatus}
                orderId={orderData.id}
                rfqType={rfqType}
                refetchConnectedOrders={refetchConnectedOrders}
                renderMode="headerAndStepperOnly"
                isCancelledOrDisputed={cancelledOrDisputed}
                onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
              />
              {transxOrderDetails.map((transxDetail: any, index: number) => {
                const detailPoId =
                  transxDetail?.id ||
                  transxDetail?.transxPo?.ppdPOId ||
                  transxDetail?.transxPo?.bstPOId ||
                  poId;
                const detailPackageData = parsePackageDetails(
                  transxDetail?.packageDetails
                );
                const productImageUrl =
                  orderData.item?.extraImage?.[0]?.url ||
                  orderData.item?.image ||
                  null;
                const detailIsFedex = String(transxDetail?.thirdPartyServiceType ?? transxDetail?.serviceType ?? orderData?.thirdPartyServiceType ?? '').toUpperCase().includes('FEDEX');
                const detailShowTradeDocs = detailIsFedex ? !!orderData?.isInternational : true;
                const matchedDetailFedexOrder = (orderData?.fedexTranxOrder ?? []).find(
                  (fo: any) => fo?.id === transxDetail?.id
                );
                const detailTrackingNumber =
                  transxDetail?.trackingNumber ??
                  transxDetail?.masterTrackingNumber ??
                  matchedDetailFedexOrder?.trackingNumber ??
                  matchedDetailFedexOrder?.masterTrackingNumber ??
                  matchedDetailFedexOrder?.deliveryData?.[0]?.trackingNumber ??
                  matchedDetailFedexOrder?.deliveryData?.[0]?.masterTrackingNumber ??
                  null;

                return (
                  <React.Fragment key={transxDetail?.id || index}>
                    <ShipmentTrackingCard
                      poId={detailPoId || orderData.id}
                      orderDetailsData={orderData}
                      connectedOrdersData={connectedOrdersData}
                      nftHolder={orderData.nftDetails?.nftHolder}
                      transxOrderDetails={transxDetail}
                      orderStatus={orderData.orderStatus}
                      orderId={orderData.id}
                      rfqType={rfqType}
                      isAllItemsAdded={transxDetail?.isAllItemsAdded}
                      title={transxDetail?.title || orderData.title}
                      transx={transxDetail?.transx || orderData.transx}
                      pickupAddress={
                        transxDetail?.pickupAddress || orderData.pickupAddress
                      }
                      driverData={orderData.driverData}
                      vehicleData={orderData.vehicleData}
                      packageDetails={detailPackageData}
                      refetchOrder={refetchOrderDetails}
                      refetchConnectedOrders={refetchConnectedOrders}
                      trackerList={orderData.trackerList}
                      pickupDate={
                        transxDetail?.pickupDate || orderData.pickupDate
                      }
                      deliveryDate={transxDetail.expectedDeliveryDate}
                      productImage={productImageUrl}
                      renderMode="contentOnly"
                      isCancelledOrDisputed={cancelledOrDisputed}
                      onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
                      onPostSecondaryMarket={() => {
                        window.location.href = '/app/secondary-market';
                      }}
                      onStatusUpdate={() => { }}
                      onShippingLabel={() => handleShippingLabel(detailPoId)}
                      onAddItems={
                        showActionButtons
                          ? () => handleAddItems(transxDetail?.transxPo?.rfqId)
                          : undefined
                      }
                      onGenerateQR={
                        showActionButtons
                          ? () => handleGenerateQR(transxDetail)
                          : undefined
                      }
                      onComm={() => { }}
                      transxPo={transxDetail?.transxPo}
                    />
                    <SubOrderTradeDocuments
                      orderId={detailPoId || orderData.id}
                      orderStatus={orderData.orderStatus}
                      isInternational={detailShowTradeDocs}
                      isFedex={detailIsFedex}
                      orderType={detailIsFedex ? 'thirdParty' : 'gox'}
                      pickupAddress={transxDetail?.pickupAddress ?? orderData?.pickupAddress}
                      deliveryAddress={transxDetail?.deliveryAddress ?? orderData?.deliveryAddress}
                      trackingNumber={detailTrackingNumber}
                    />
                  </React.Fragment>
                );
              })}
            </div>
          ) : (
            /* Single transx order: render full card as before */
            (() => {
              const transxDetail = transxOrderDetails[0];
              const detailPoId =
                transxDetail?.id ||
                transxDetail?.transxPo?.ppdPOId ||
                transxDetail?.transxPo?.bstPOId ||
                poId;
              const detailPackageData = parsePackageDetails(
                transxDetail?.packageDetails
              );
              const productImageUrl =
                orderData.item?.extraImage?.[0]?.url ||
                orderData.item?.image ||
                null;

              return (
                <ShipmentTrackingCard
                  key={transxDetail?.id}
                  poId={orderData.id}
                  isCancelledOrDisputed={cancelledOrDisputed}
                  orderDetailsData={orderData}
                  connectedOrdersData={connectedOrdersData}
                  nftHolder={orderData.nftDetails?.nftHolder}
                  transxOrderDetails={transxDetail}
                  orderStatus={orderData.orderStatus}
                  orderId={orderData.id}
                  rfqType={rfqType}
                  isAllItemsAdded={transxDetail?.isAllItemsAdded}
                  title={transxDetail?.title || orderData.title}
                  transx={transxDetail?.transx || orderData.transx}
                  pickupAddress={
                    transxDetail?.pickupAddress || orderData.pickupAddress
                  }
                  driverData={orderData.driverData}
                  vehicleData={orderData.vehicleData}
                  packageDetails={detailPackageData}
                  refetchOrder={refetchOrderDetails}
                  refetchConnectedOrders={refetchConnectedOrders}
                  trackerList={orderData.trackerList}
                  pickupDate={transxDetail?.pickupDate || orderData.pickupDate}
                  deliveryDate={transxDetail.expectedDeliveryDate}
                  productImage={productImageUrl}
                  onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
                  onPostSecondaryMarket={() => {
                    window.location.href = '/app/secondary-market';
                  }}
                  onStatusUpdate={() => { }}
                  onShippingLabel={() => handleShippingLabel(detailPoId)}
                  onAddItems={
                    showActionButtons
                      ? () => handleAddItems(transxDetail?.transxPo?.rfqId)
                      : undefined
                  }
                  onGenerateQR={
                    showActionButtons
                      ? () => handleGenerateQR(transxDetail)
                      : undefined
                  }
                  onComm={() => { }}
                  transxPo={transxDetail?.transxPo}
                  tradeDocsSections={fedexTradeDocSections}
                />
              );
            })()
          )
        ) : (
          // Fallback: Show main order data if no transxOrderDetails
          <ShipmentTrackingCard
            poId={poId || orderData.id}
            isCancelledOrDisputed={cancelledOrDisputed}
            orderStatus={orderData.orderStatus}
            orderId={orderData.id}
            orderDetailsData={orderData}
            connectedOrdersData={connectedOrdersData}
            nftHolder={orderData.nftDetails?.nftHolder}
            rfqType={rfqType}
            title={orderData.title}
            refetchOrder={refetchOrderDetails}
            refetchConnectedOrders={refetchConnectedOrders}
            transx={orderData.transx}
            pickupAddress={orderData.pickupAddress}
            driverData={orderData.driverData}
            vehicleData={orderData.vehicleData}
            packageDetails={packageData}
            productImage={
              orderData.item?.extraImage?.[0]?.url ||
              orderData.item?.image ||
              null
            }
            onOpenDsrCustodyModal={() => setShowDsrCustodyModal(true)}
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
            onAddItems={
              showActionButtons
                ? () =>
                  handleAddItems(
                    orderData?.sellerPo?.rfqId || orderData?.transxPo?.rfqId
                  )
                : undefined
            }
            onGenerateQR={
              showActionButtons
                ? () => handleGenerateQR(orderData?.transxOrderDetails)
                : undefined
            }
            onComm={() => {
              // Handle communication
            }}
            transxPo={orderData?.transxPo}
            tradeDocsSections={fedexTradeDocSections}
          />
        )}

        {/* Cancelled / Disputed banner — sits between the PO ID header and the
            order details body (guide §4.1, §8) */}
        <OrderStatusBanner order={orderData} />
        {/* Trade Documents — non-FedEx orders only; FedEx docs are shown per child above */}
        {showTradeDocsSection && transxOrderDetails.length <= 1 && !fedexTradeDocSections &&
          !['OPEN', 'PAYMENT_INITIATED', 'PAYMENT_INITIALED', 'PAYMENT_VERIFIED'].includes(orderData?.orderStatus ?? '') && (
          <>
            <ShipmentBadge pickupAddress={orderData?.pickupAddress} deliveryAddress={orderData?.deliveryAddress} />
            <TradeDocumentsSection
              orderStatus={orderData?.orderStatus ?? ''}
              documents={tradeDocuments}
              canUpload={canUploadTradeDoc}
              onUpload={canUploadTradeDoc ? handleTradeDocUpload : undefined}
              AttachmentViewer={AttachmentViewer}
              orderType={resolvedOrderType}
            />
          </>
        )}

        {/* Track Order button - Show when status is IN_TRANSIT */}

        {/* Show Tracker Information when trackerList exists or selected packages exist.
            Hidden for cancelled / disputed orders (operational data — guide §5, §6). */}
        {!cancelledOrDisputed &&
          ((orderData?.trackerList &&
            Array.isArray(orderData.trackerList) &&
            orderData.trackerList.length > 0) ||
            selectedPackages.length > 0) ? (
          <TrackerInformation trackerData={displayTrackerData()} />
        ) : null}
        <RFQDetailsCard
          rfqDetails={{
            id: rfqData.id,
            expectedPrice: rfqData?.expectedPrice,
            productName: rfqData.productName,
            createdAt: rfqData.createdAt,
            expectedDeliveryDate: rfqData.expectedDeliveryDate,
            quantity: rfqData.quantity ? String(rfqData.quantity) : undefined,
            unit: rfqData.unit,
            detailRequirements: rfqData.additionalNotes,
            integrityTracker: rfqData.integrityTracker,
            buyerName: rfqData.buyerName,
              buyerData: {
              image: orderData?.buyer?.image,
            },
          }}
          businessDetails={{
            fullName: orderData.buyer?.fullName || orderData.buyer?.name,
            businessName: orderData.buyer?.businessName,
          }}
          businessAddress={
            buyerAddress
              ? {
                addressLine1: buyerAddress.addressLine1,
                addressLine2: buyerAddress.addressLine2,
                city: buyerAddress.city,
                state: buyerAddress.state,
                country: buyerAddress.country,
                zipCode: buyerAddress.zipCode || buyerAddress.postalCode,
                postalCode: buyerAddress.postalCode || buyerAddress.zipCode,
              }
              : orderData.pickupAddress
                ? {
                  addressLine1: orderData.pickupAddress.addressLine1,
                  addressLine2: orderData.pickupAddress.addressLine2,
                  city: orderData.pickupAddress.city,
                  state: orderData.pickupAddress.state,
                  country: orderData.pickupAddress.country,
                  zipCode:
                    orderData.pickupAddress.zipCode ||
                    orderData.pickupAddress.postalCode,
                }
              : undefined
          }
          hideDeliveryAddress={rfqType === 'Invited' || isLivestockProduct}
          hideIntegrityTrackerRow={isLivestockProduct}
          formatDate={formatDate}
          onViewProfile={() => {
            const buyerId = orderData?.buyer?.id || orderData?.buyerId;
            if (!buyerId) {
              console.error('Buyer ID not available');
              return;
            }
            setIsProfileModalOpen(true);
          }}
          buyerAverageRating={orderData?.buyer?.averageRating}
          isFeedbackSubmitted={isReviewSubmittedForStep(orderData, 'buyer')}
        />
        {/* Order Overview Section */}
        <OrderOverview orderData={{ ...orderData, platformFeeItem }} />

        {/* Transport Details Card */}
        {(isLivestockProduct ||
          quoteData.packageDimensions?.length > 0 ||
          quoteData.pickUpAddress ||
          quoteData.trackerData) && (
            <TransportDetailsCard
              packages={quoteData.packageDimensions || []}
              trackerData={quoteData.trackerData}
              pickupAddress={quoteData.pickUpAddress}
              deliveryAddress={orderData?.deliveryAddress?.[0] || null}
              hideDeliveryAddress={rfqType === 'Invited' || isLivestockProduct}
              farmName={orderData?.farmData?.farmName}
              poType={orderData?.poType}
              seller={orderData?.seller}
              buyer={orderData?.buyer}
              ppd={orderData?.ppd}
              transx={orderData?.transx}
              isLivestockProduct={isLivestockProduct}
              livestockData={orderData?.livestockData}
              integrityTracker={orderData?.integrityTracker || false}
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
          rfqId={
            currentTransxRfqId ||
            orderData?.sellerPo?.rfqId ||
            orderData?.transxPo?.rfqId ||
            null
          }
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
          transxDetail={transxDetail}
          details={{
            assignedDriver: orderData?.driverData?.firstName
              ? `${orderData.driverData.firstName} ${orderData.driverData.lastName || ''
                }`.trim()
              : orderData?.deliveryAddress?.assignedDriverName || 'N/A',
            connectNumber:
              orderData?.driverData?.phone ||
              orderData?.deliveryAddress?.phone ||
              'N/A',
            vehicle:
              orderData?.vehicleData?.vehicleNumber ||
              orderData?.deliveryAddress?.assignedVehicleId ||
              'N/A',
            poId: poId || 'N/A',
            expectedPickupDate:
              transxDetail?.pickupDate || orderData.pickupDate,
            expectedDeliveryDate: transxDetail.expectedDeliveryDate,
            generateData: qrData || undefined,
          }}
        />
      )}

      {/* Buyer Profile Modal */}
      {(orderData?.buyer?.id || orderData?.buyerId) && (
        <BuyerProfileModal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          buyerId={orderData?.buyer?.id || orderData?.buyerId}
          userType="buyer"
        />
      )}

      {/* NFT Card Preview */}
      {showNft && (
        <NftCardPreview
          order={orderData}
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

      <SellerDsrCustodyModal
        isOpen={showDsrCustodyModal}
        onClose={() => setShowDsrCustodyModal(false)}
        buyerName={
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
    </motion.div>
  );
}
