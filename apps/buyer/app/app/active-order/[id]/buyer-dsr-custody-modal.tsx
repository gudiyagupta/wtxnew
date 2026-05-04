'use client';

import {
  DsrCustodyModal,
  type DsrCustodyPreview,
  type DsrCustodyRowStatus,
} from '@wtx/shared/ui';
import { getDsrCustodyStatus } from './dsr-custody-status';

interface BuyerDsrCustodyModalProps {
  isOpen: boolean;
  onClose: () => void;
  ownerName?: string | null;
  orderData?: any;
  connectedOrdersData?: any;
  orderStatus?: string | null;
}

export interface BuyerDsrCustodyPreview extends DsrCustodyPreview {
  macroStatus: string;
}

const EXPLORER_FALLBACK_BASE_URL = 'https://sepolia.basescan.org/tx';

const EXPLORER_BASE_URL = String(
  process.env.NEXT_PUBLIC_BASE_URL_EXPOLOER || EXPLORER_FALLBACK_BASE_URL
).trim();

const normalizeStatus = (value?: string | null) =>
  String(value || '')
    .trim()
    .replace(/[\s-]+/g, '_')
    .toUpperCase();

const ensureArray = (value: any): any[] => {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  if (value) {
    return [value];
  }

  return [];
};

const getExplorerUrl = (hash?: string | null) => {
  const normalizedHash = String(hash || '').trim();

  if (!EXPLORER_BASE_URL || !normalizedHash) {
    return '';
  }

  return `${EXPLORER_BASE_URL.replace(/\/+$/, '')}/${normalizedHash}`;
};

const formatMintedOn = (value?: string | null) => {
  const normalizedValue = String(value || '').trim();

  if (!normalizedValue) {
    return 'N/A';
  }

  const parsedDate = new Date(normalizedValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return normalizedValue;
  }

  return parsedDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

const formatOwnerName = (value?: string | null) => {
  const normalizedValue = String(value || '').trim();
  return normalizedValue ? `${normalizedValue} (Buyer)` : 'N/A';
};

const getCustodianLabel = (record?: any) => {
  const normalizedLocation = normalizeStatus(
    record?.currentLocationStatus || record?.nftDetails?.nftHolder
  );

  switch (normalizedLocation) {
    case 'TRANSX_DRIVER':
    case 'GOX_DRIVER':
    case 'DRIVER':
      return 'Driver';
    case 'SELLER':
      return 'Seller';
    case 'PPD':
      return 'PPD';
    case 'BUYER':
      return 'Buyer';
    case 'TRANSX':
    case 'GOX':
      return 'GoX';
    default:
      return 'N/A';
  }
};

const getStatusLabelKey = (record?: any): DsrCustodyRowStatus => {
  const normalizedOrderStatus = normalizeStatus(
    record?.orderStatus || record?.status || record?.actualOrderStatus
  );

  switch (normalizedOrderStatus) {
    case 'DELIVERED':
      return 'DELIVERED';
    case 'DELIVERED_TO_PPD':
      return 'DELIVERED_TO_PPD';
    case 'PROCESSING':
      return 'PRODUCTION_IN_PROGRESS';
    case 'READY_FOR_PICKUP':
    case 'READY_FOR_PICKUP_BUYER':
    case 'READY_FOR_PICKUP_SELLER':
    case 'READY_FOR_PICKUP_PPD':
      return 'READY_FOR_PICKUP';
    case 'IN_TRANSIT':
    case 'IN_TRANSIT_PPD':
      return 'IN_TRANSIT';
    default:
      return 'READY_FOR_PICKUP';
  }
};

const getPoId = (record?: any) => {
  return (
    record?.id ||
    record?.poId ||
    record?.transxPo?.poId ||
    record?.sellerPo?.poId ||
    record?.ppdPo?.poId ||
    record?.transxOrderId ||
    'N/A'
  );
};

const getGoxLabel = (record?: any) => {
  return (
    record?.transx?.businessName ||
    record?.transx?.name ||
    record?.transxName ||
    record?.transportedBy ||
    '--'
  );
};

const getPrimaryNftDetails = (orderData?: any, connectedOrdersData?: any) => {
  const candidateRecords = [
    connectedOrdersData?.order,
    ...ensureArray(connectedOrdersData?.order?.transxOrders),
    ...ensureArray(connectedOrdersData?.order?.sellerOrders),
    ...ensureArray(connectedOrdersData?.transxOrders),
    ...ensureArray(connectedOrdersData?.sellerOrders),
    orderData,
    ...ensureArray(orderData?.transxOrderDetails),
    ...ensureArray(orderData?.sellerOrderDetails),
  ];

  return (
    candidateRecords.find((record) => {
      const nftHash = String(record?.nftDetails?.nftHash || '').trim();
      return nftHash.length > 0;
    })?.nftDetails || orderData?.nftDetails
  );
};

const getDeliverySourceRecords = (orderData?: any, connectedOrdersData?: any) => {
  const connectedTransxOrders = ensureArray(connectedOrdersData?.transxOrders);
  const connectedSellerOrders = ensureArray(connectedOrdersData?.sellerOrders);
  const connectedOrderTransxOrders = ensureArray(
    connectedOrdersData?.order?.transxOrders
  );
  const connectedOrderSellerOrders = ensureArray(
    connectedOrdersData?.order?.sellerOrders
  );
  const orderTransxDetails = ensureArray(orderData?.transxOrderDetails);
  const orderSellerDetails = ensureArray(orderData?.sellerOrderDetails);

  if (connectedTransxOrders.length > 0) {
    return connectedTransxOrders;
  }

  if (connectedSellerOrders.length > 0) {
    return connectedSellerOrders;
  }

  if (connectedOrderTransxOrders.length > 0) {
    return connectedOrderTransxOrders;
  }

  if (connectedOrderSellerOrders.length > 0) {
    return connectedOrderSellerOrders;
  }

  if (orderTransxDetails.length > 0) {
    return orderTransxDetails;
  }

  if (orderSellerDetails.length > 0) {
    return orderSellerDetails;
  }

  return orderData ? [orderData] : [];
};

const getDeliveryRows = (
  orderData?: any,
  connectedOrdersData?: any
): DsrCustodyPreview['rows'] => {
  const primaryNftHash =
    getPrimaryNftDetails(orderData, connectedOrdersData)?.nftHash || '';

  return getDeliverySourceRecords(orderData, connectedOrdersData).map(
    (record) => ({
      poId: getPoId(record),
      gox: getGoxLabel(record),
      currentCustodian: getCustodianLabel(record),
      status: getStatusLabelKey(record),
      explorerUrl: getExplorerUrl(
        record?.nftDetails?.nftHash || primaryNftHash
      ),
    })
  );
};

export const buildBuyerDsrCustodyPreview = (
  ownerName?: string | null,
  orderStatus?: string | null,
  orderData?: any,
  connectedOrdersData?: any
): BuyerDsrCustodyPreview => {
  const nftDetails = getPrimaryNftDetails(orderData, connectedOrdersData);

  return {
    owner: formatOwnerName(ownerName),
    dsrId: nftDetails?.nftHash || 'N/A',
    mintedOn: formatMintedOn(
      nftDetails?.mintedupdate || nftDetails?.mintedUpdate
    ),
    transferable: 'Yes',
    macroStatus: getDsrCustodyStatus({
      context: 'buyer',
      orderStatus,
      orderData,
      connectedOrdersData,
      rfqType: orderData?.rfqType,
      sourcing: orderData?.sourcing,
      serviceType: orderData?.serviceType,
      title: orderData?.title || orderData?.productName,
      description: orderData?.description,
    }),
    mainExplorerUrl: getExplorerUrl(nftDetails?.nftHash),
    rows: getDeliveryRows(orderData, connectedOrdersData),
  };
};

export default function BuyerDsrCustodyModal({
  isOpen,
  onClose,
  ownerName,
  orderData,
  connectedOrdersData,
  orderStatus,
}: BuyerDsrCustodyModalProps) {
  const preview = buildBuyerDsrCustodyPreview(
    ownerName,
    orderStatus,
    orderData,
    connectedOrdersData
  );

  return (
    <DsrCustodyModal
      isOpen={isOpen}
      onClose={onClose}
      preview={preview}
      dialogIdPrefix="buyer-dsr-custody"
      overlayAlign="top"
    />
  );
}
