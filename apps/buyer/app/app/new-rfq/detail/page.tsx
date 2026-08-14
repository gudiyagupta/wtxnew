'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { useCallback, useMemo, useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { Files } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  PageHeader,
  Badge,
  PageHeaderSkeleton,
  DetailCardSkeleton,
} from '@wtx/shared/ui';
import type { RFQDetailsData, AttachmentItem, BusinessAddress } from '@wtx/shared/ui';
import RfqDetailsCard from 'apps/buyer/components/new-rfq/new-rfq-card/rfq-details-card';
import { pageEnterVariants, pageChildVariants } from 'apps/buyer/utils/motionVariants';
import {
  GET_RFQ_QUOTE_DETAIL,
  GET_PPDRFQ_DETAILS,
  GET_TRANSX_RFQ_DETAIL,
  GET_ALL_OPEN_QUOTE,
  GET_ORDER_LIST,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from './page.module.css';
import { getCalendarDayDifference } from '@wtx/helper';

const defaultFormatDate = (dateValue: any, format: string = 'MM/DD/YYYY'): string => {
  if (!dateValue) return 'N/A';
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return 'N/A';
    if (format === 'MM/DD/YYYY') {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    }
    return date.toLocaleString();
  } catch {
    return 'N/A';
  }
};

const normalizePreferredLocations = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value.map((loc) => String(loc).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map((loc) => loc.trim()).filter(Boolean);
  return [];
};

type DetailPageRFQDetails = RFQDetailsData & {
  expectedDeliveryDate?: string;
  quoteStatus?: string;
  transportedBy?: string;
  pickupAddress?: any;
  pickUpAddress?: any;
  deliveryaddress?: BusinessAddress;
  buyerName?: string;
  phoneNumber?: string;
};

type DetailPageMappedData = {
  rfqDetails: DetailPageRFQDetails;
  attachments: AttachmentItem[];
  businessAddress?: BusinessAddress;
  preferredVendorLocation?: string;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
};

function mapSellerRFQToDetails(
  data: any,
  rfqId: string
): DetailPageMappedData {
  const rfq = data?.getRFQDetails?.data || data?.getQuotesRFQ?.rfqDetails;
  if (!rfq) return { rfqDetails: {}, attachments: [] };

  const preferredLoc = rfq.preferredLocation || rfq?.quote?.preferredLocation;
  const preferredLocations = normalizePreferredLocations(preferredLoc);
  const preferredLocationDetails = Array.isArray(rfq.preferredLocationDetails) && rfq.preferredLocationDetails.length > 0
    ? rfq.preferredLocationDetails
    : undefined;

  const deliveryAddr =
      rfq.address || rfq.deliveryAddress ||
    rfq.deliveryaddress ;
  const deliveryContactAddr =
    [rfq.deliveryAddress, rfq.deliveryaddress, rfq.address, deliveryAddr].find(
      (addr: any) =>
        addr &&
        (addr.contactName ||
          addr.contactPerson ||
          addr.phoneNumber ||
          addr.phone ||
          addr.contactPhone ||
          addr.email ||
          addr.addressLableName)
    ) || deliveryAddr;
  const businessAddress: BusinessAddress | undefined = deliveryAddr
    ? {
        addressLine1: deliveryAddr.addressLine1 || deliveryAddr.address_line1,
        addressLine2: deliveryAddr.addressLine2 || deliveryAddr.address_line2,
        city: deliveryAddr.city,
        state: deliveryAddr.state,
        country: deliveryAddr.country,
        zipCode: deliveryAddr.zipCode || deliveryAddr.postal_code || deliveryAddr.postalCode,
        addressLableName: deliveryContactAddr?.addressLableName,
        contactName: deliveryContactAddr?.contactName,
        contactPerson: deliveryContactAddr?.contactPerson,
        name: deliveryContactAddr?.name,
        contactPhone: deliveryContactAddr?.contactPhone,
        phoneNumber: deliveryContactAddr?.phoneNumber,
        phone: deliveryContactAddr?.phone,
        email: deliveryContactAddr?.email,
        isDefault: deliveryContactAddr?.isDefault,
      }
    : undefined;

  const rfqDetails: DetailPageRFQDetails = {
    id: rfq.id || rfqId,
    productName: rfq.productName || rfq.title,
    categoryName: rfq.category?.name,
    createdAt: rfq.createdAt,
    expiryDate: rfq.expiryDate,
    expectedDeliveryDate: rfq.expectedDeliveryDate || rfq?.quote?.expectedDeliveryDate,
    quoteStatus: rfq?.quoteStatus || rfq?.quote?.quoteStatus || rfq?.status,
    quantity: rfq.quantity?.toString(),
    unit: rfq.unit,
    detailRequirements: rfq.detailRequirements || rfq.additionalNotes,
    integrityTracker: Boolean(rfq.integrityTracker),
    expectedPrice: rfq.expectedPrice ?? rfq.productUnitPrice ?? rfq?.quote?.productQuotePrice,
    productUnitPrice: rfq.expectedPrice ?? rfq.productUnitPrice,
    buyerName: rfq.buyerName,
    phoneNumber: rfq.phoneNumber || rfq.pickupAddress?.phone || rfq.pickUpAddress?.phone,
    pickupAddress: rfq.pickupAddress,
    pickUpAddress: rfq.pickUpAddress,
    deliveryAddress: businessAddress,
    deliveryaddress: businessAddress,
  };

  const attachments: AttachmentItem[] = (rfq.attachments || []).map((att: any) => ({
    id: att.id,
    url: att.url || att.desc,
    type: att.type,
    name: att.name,
  }));

  return {
    rfqDetails,
    attachments,
    businessAddress,
    preferredVendorLocation: preferredLocations.join(', '),
    preferredLocationDetails,
  };
}

function mapPPDRFQToDetails(
  data: any,
  rfqId: string
): DetailPageMappedData {
  const rfq = data?.getPPDRFQDetails?.data;
  if (!rfq) return { rfqDetails: {}, attachments: [] };

  const preferredLoc = rfq.preferredLocation || rfq?.quote?.preferredLocation;
  const preferredLocations = normalizePreferredLocations(preferredLoc);
  const preferredLocationDetails = Array.isArray(rfq.preferredLocationDetails) && rfq.preferredLocationDetails.length > 0
    ? rfq.preferredLocationDetails
    : undefined;

  const deliveryAddr = rfq.deliveryAddress || rfq.quote?.deliveryAddress || rfq.quote?.materialsDeliveryAddress;
  const addr = Array.isArray(deliveryAddr) ? deliveryAddr[0] : deliveryAddr;
  const businessAddress: BusinessAddress | undefined = addr
    ? {
        addressLine1: addr.addressLine1 || addr.address_line1,
        addressLine2: addr.addressLine2 || addr.address_line2,
        city: addr.city,
        state: addr.state,
        country: addr.country,
        zipCode: addr.zipCode || addr.postal_code || addr.postalCode,
        addressLableName: addr.addressLableName,
        contactName: addr.contactName,
        contactPerson: addr.contactPerson,
        name: addr.name,
        contactPhone: addr.contactPhone,
        phoneNumber: addr.phoneNumber,
        phone: addr.phone,
        email: addr.email,
        isDefault: addr.isDefault,
      }
    : undefined;

  const rfqDetails: DetailPageRFQDetails = {
    id: rfq.id || rfqId,
    productName: rfq.productName || rfq.title,
    createdAt: rfq.createdAt,
    expiryDate: rfq.expiryDate,
    expectedDeliveryDate: rfq.expectedDeliveryDate || rfq?.quote?.expectedDeliveryDate,
    quoteStatus: rfq.quoteStatus || rfq?.quote?.quoteStatus,
    quantity: rfq.quantity?.toString(),
    unit: rfq.unit,
    detailRequirements: rfq.additionalNotes || rfq.detailRequirements,
    integrityTracker: Boolean(rfq.integrityTracker ?? rfq.requiredTracker),
    expectedPrice: rfq.expectedPrice ?? rfq?.quote?.productQuotePrice,
    productUnitPrice: rfq.expectedPrice,
    deliveryAddress: businessAddress,
  };

  const attachments: AttachmentItem[] = (rfq.attachments || []).map((att: any) => ({
    id: att.id,
    url: att.url || att.desc,
    type: att.type,
    name: att.name,
  }));

  return {
    rfqDetails,
    attachments,
    businessAddress,
    preferredVendorLocation: preferredLocations.join(', '),
    preferredLocationDetails,
  };
}

function mapTransxRFQToDetails(
  data: any,
  rfqId: string
): DetailPageMappedData {
  const rfq = data?.getTransxRFQDetails?.data;
  if (!rfq) return { rfqDetails: {}, attachments: [] };

  const preferredLoc = rfq.preferredLocation || rfq?.quote?.preferredLocation;
  const preferredLocations = normalizePreferredLocations(preferredLoc);
  const preferredLocationDetails = Array.isArray(rfq.preferredLocationDetails) && rfq.preferredLocationDetails.length > 0
    ? rfq.preferredLocationDetails
    : undefined;

  const deliveryAddr = rfq.deliveryAddress || rfq.quote?.deliveryAddress;
  const addr = Array.isArray(deliveryAddr) ? deliveryAddr[0] : deliveryAddr;
  const businessAddress: BusinessAddress | undefined = addr
    ? {
        addressLine1: addr.addressLine1 || addr.address_line1,
        addressLine2: addr.addressLine2 || addr.address_line2,
        city: addr.city,
        state: addr.state,
        country: addr.country,
        zipCode: addr.zipCode || addr.postal_code || addr.postalCode,
        addressLableName: addr.addressLableName,
        contactName: addr.contactName,
        contactPerson: addr.contactPerson,
        name: addr.name,
        contactPhone: addr.contactPhone,
        phoneNumber: addr.phoneNumber,
        phone: addr.phone,
        email: addr.email,
        isDefault: addr.isDefault,
      }
    : undefined;

  const rfqDetails: DetailPageRFQDetails = {
    id: rfq.id || rfqId,
    productName: rfq.productName || rfq.title,
    createdAt: rfq.createdAt,
    expiryDate: rfq.expiryDate,
    expectedDeliveryDate: rfq.expectedDeliveryDate || rfq?.quote?.expectedDeliveryDate,
    quoteStatus: rfq?.quoteStatus || rfq?.quote?.quoteStatus || rfq?.status,
    quantity:
      rfq.packageCount?.toString() ||
      rfq.quantity?.toString() ||
      rfq.headcount?.toString(),
    unit: rfq.unit || (rfq.headcount ? 'Head' : undefined),
    detailRequirements: rfq.additionalNotes || rfq.detailRequirements,
    integrityTracker: Boolean(rfq.integrityTracker),
    shipmentType: rfq.shipmentType,
    headcount: rfq.headcount,
    avgWeightPerAnimal: rfq.avgWeightPerAnimal,
    species: rfq.species,
    breed: rfq.breed,
    transportedBy:
      rfq.transportedBy ||
      rfq?.quote?.transportType ||
      rfq?.quote?.transportedBy,
    expectedPrice: rfq.expectedPrice ?? rfq.exceptedAmount ?? rfq?.quote?.overallPrice,
    productUnitPrice: rfq.expectedPrice ?? rfq.exceptedAmount,
    phoneNumber: rfq.phoneNumber || rfq.pickupAddress?.phone || rfq.pickUpAddress?.phone,
    pickupAddress: rfq.pickupAddress,
    pickUpAddress: rfq.pickUpAddress || rfq.pickupAddress,
    deliveryAddress: rfq.deliveryAddress,
    deliveryaddress: rfq.deliveryAddress,
  };

  const attachments: AttachmentItem[] = (rfq.attachments || []).map((att: any) => ({
    id: att.id,
    url: att.url || att.desc,
    type: att.type,
    name: att.name,
  }));

  return {
    rfqDetails,
    attachments,
    businessAddress,
    preferredVendorLocation: preferredLocations.join(', '),
    preferredLocationDetails,
  };
}

export default function RFQDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rfqId = searchParams?.get('rfqId') || '';
  const typename = searchParams?.get('typename') || searchParams?.get('sourcing') || '';
  const type = searchParams?.get('type') || 'open';
  const rfqStatusParam = searchParams?.get('rfqStatus') || '';
  const poIdParam = searchParams?.get('poId') || '';

  const isSeller = typename === 'SellerRFQ';
  const isPpd = typename === 'PpdrRFQ';
  const isTransx = typename === 'TransxRFQ';
  const useSellerQuotesRFQ = isSeller;

  const { data: sellerData, loading: sellerLoading } = useQuery(GET_RFQ_QUOTE_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId || null,
        quoteId: null,
        rfqType: type === 'open' ? 'Open' : 'Invited',
      },
    },
    skip: !rfqId || !isSeller || useSellerQuotesRFQ,
    fetchPolicy: 'network-only',
  });

  const { data: sellerQuotesData, loading: sellerQuotesLoading } = useQuery(
    GET_ALL_OPEN_QUOTE,
    {
      variables: {
        input: {
          rfqId: rfqId || null,
          rfqType: type === 'open' ? 'Seller' : 'Invited',
          sort: 'NEW_TO_OLD',
          rankSort: true,
          search: null,
          minRating: null,
        },
      },
      skip: !rfqId || !useSellerQuotesRFQ,
      fetchPolicy: 'network-only',
    }
  );

  const { data: ppdData, loading: ppdLoading } = useQuery(GET_PPDRFQ_DETAILS, {
    variables: {
      input: { rfqId: rfqId || null, quoteId: null },
    },
    skip: !rfqId || !isPpd,
    fetchPolicy: 'network-only',
  });

  const { data: transxData, loading: transxLoading } = useQuery(GET_TRANSX_RFQ_DETAIL, {
    variables: {
      input: { rfqId: rfqId || null, quoteId: null },
    },
    skip: !rfqId || !isTransx,
    fetchPolicy: 'network-only',
  });

  const loading = sellerLoading || sellerQuotesLoading || ppdLoading || transxLoading;

  // The RFQ's own detail API (GetTransxRFQDetails / Items / GetPPDRFQDetails) is the
  // authoritative source for pickup / delivery address. SearchOrders is only used as a
  // fallback when the detail API returns no address, so fields like addressLableName /
  // isDefault reflect the RFQ API exactly (a null there is not masked by order data).
  const [buyerUserId, setBuyerUserId] = useState('');
  useEffect(() => {
    setBuyerUserId(Cookies.get('userId') || '');
  }, []);

  const shouldFetchOrder =
    Boolean(buyerUserId && rfqId) &&
    (rfqStatusParam.trim().toLowerCase() === 'accepted' || Boolean(poIdParam));

  const { data: ordersData } = useQuery(GET_ORDER_LIST, {
    variables: {
      input: {
        buyerId: buyerUserId,
        limit: 200,
        isCompleted: false,
        skip: 0,
        asc: false,
      },
    },
    skip: !shouldFetchOrder,
    fetchPolicy: 'network-only',
  });

  const { rfqDetails, attachments, businessAddress, preferredVendorLocation, preferredLocationDetails } = useMemo<DetailPageMappedData>(() => {
    if (isSeller && (sellerQuotesData || sellerData)) {
      return mapSellerRFQToDetails(sellerQuotesData || sellerData, rfqId);
    }
    if (isPpd && ppdData) return mapPPDRFQToDetails(ppdData, rfqId);
    if (isTransx && transxData) return mapTransxRFQToDetails(transxData, rfqId);
    return { rfqDetails: {}, attachments: [], businessAddress: undefined, preferredVendorLocation: '' };
  }, [isSeller, isPpd, isTransx, sellerData, sellerQuotesData, ppdData, transxData, rfqId]);

  const handleBack = useCallback(() => {
    router.push('/app/new-rfq');
  }, [router]);

  const rfq = isSeller
    ? (sellerQuotesData?.getQuotesRFQ?.rfqDetails || sellerData?.getRFQDetails?.data)
    : isPpd
      ? ppdData?.getPPDRFQDetails?.data
      : transxData?.getTransxRFQDetails?.data;
  const metrics = {
    views: rfq?.totalView ?? 0,
    replies: rfq?.currentBids ?? 0,
    quotations: isSeller
      ? sellerQuotesData?.getQuotesRFQ?.totalCount ?? 0
      : rfq?.totalNewQuote ?? 0,
  };

  const getExpiryStatus = () => {
    const dateToCheck = rfqDetails?.expiryDate || rfqDetails?.expectedDeliveryDate;
    if (!dateToCheck) return null;

    const diffDays = getCalendarDayDifference(dateToCheck);
    if (diffDays === null) return null;

    return {
      isExpired: diffDays < 0,
      daysLeft: Math.max(0, diffDays),
      daysExpired: diffDays < 0 ? Math.abs(diffDays) : 0,
    };
  };

  const expiryStatus = getExpiryStatus();

  // Determine if RFQ is accepted and compute order navigation info
  const normalizedRfqStatusParam = rfqStatusParam.trim().toLowerCase();
  const normalizedRfqStatus = (rfq?.status || '').trim().toLowerCase();

  const isAccepted = normalizedRfqStatusParam === 'accepted' ||
    (isPpd
      ? !!(rfq?.sellerPoId || rfq?.paymentDetails?.orderId)
      : isTransx
      ? rfq?.status === 'Accepted' || !!rfq?.ppdPoId
      : isSeller
      ? normalizedRfqStatus === 'accepted' || rfq?.isSelectedForPayment === true
      : false);

  const orderNavId = poIdParam ||
    (isPpd
      ? (rfq?.paymentDetails?.orderId || rfq?.sellerPoId || rfq?.poId || '')
      : isTransx
      ? (rfq?.ppdPoId || rfq?.poId || '')
      : isSeller
      ? (
          rfq?.poId ||
          rfq?.sellerPoId ||
          rfq?.paymentDetails?.orderId ||
          rfq?.quote?.poId ||
          ''
        )
      : '');

  // Find this RFQ's order from the SearchOrders list to source the
  // pickup/delivery address (with contactName, phoneNumber, email,
  // addressLableName, isDefault). Match by the order's poId first, then rfqId.
  const matchedOrder = useMemo(() => {
    const items = ordersData?.searchOrders?.items || [];
    if (!items.length) return null;
    const targetPoIds = [orderNavId, poIdParam]
      .map((value) => (value ? String(value).trim() : ''))
      .filter(Boolean);
    const targetRfqId = rfqId ? String(rfqId).trim() : '';
    return (
      items.find((order: any) => {
        const orderPoIds = [
          order?.id,
          order?.sellerPo?.poId,
          order?.transxPo?.poId,
          order?.ppdPo?.poId,
        ]
          .filter(Boolean)
          .map((value: any) => String(value).trim());
        const orderRfqIds = [
          order?.sellerPo?.rfqId,
          order?.transxPo?.rfqId,
          order?.ppdPo?.rfqId,
        ]
          .filter(Boolean)
          .map((value: any) => String(value).trim());
        return (
          orderPoIds.some((id) => targetPoIds.includes(id)) ||
          (targetRfqId && orderRfqIds.includes(targetRfqId))
        );
      }) || null
    );
  }, [ordersData, orderNavId, poIdParam, rfqId]);

  const resolveAddress = (address: any) =>
    (Array.isArray(address) ? address[0] : address) || undefined;
  const orderDeliveryAddress = resolveAddress(matchedOrder?.deliveryAddress);
  const orderPickupAddress = resolveAddress(matchedOrder?.pickupAddress);

  const statusBadge = (() => {
    if (isAccepted) return { label: 'Active', variant: 'active' as const };
    const isExpired = expiryStatus?.isExpired;
    const label = rfqDetails.quoteStatus === 'Accepted' ? 'Active' : (isExpired ? 'Expired' : 'Active');
    const variant = isExpired ? 'expired' as const : 'active' as const;
    return { label, variant };
  })();

  const orderPoType = isPpd ? 'Ppd' : isTransx ? 'Transx' : 'Seller';

  const handleManageOrder = () => {
    if (orderNavId) {
      router.push(`/app/active-order/${orderNavId}?PoType=${orderPoType}`);
    } else {
      router.push('/app/active-order');
    }
  };

  if (!rfqId || (!isSeller && !isPpd && !isTransx)) {
    return (
      <div style={{ padding: '24px' }}>
        <PageHeader title="RFQ Details" onBack={handleBack} />
        <p>Invalid RFQ or missing parameters.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className={styles.pageContainer}>
        <PageHeaderSkeleton badges={4} />
        <div className={styles.rfqDetailsWrapper}>
          <DetailCardSkeleton rows={6} showAddresses />
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={styles.pageContainer}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={pageChildVariants}>
      <PageHeader
        title={rfqDetails?.productName || 'RFQ Details'}
        onBack={handleBack}
        leftBadges={
          <>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge>{metrics.views} Viewed</Badge>
            <Badge>{metrics.replies} Replies</Badge>
            <Badge>{metrics.quotations} New Quotations</Badge>
          </>
        }
        rightBadges={
          isAccepted
            ? <button className={styles.manageOrderButton} onClick={handleManageOrder}>Manage Order</button>
            : rfqDetails.quoteStatus !== 'Expired' && expiryStatus && expiryStatus.daysLeft >= 0 ? (
              <Badge variant={expiryStatus.isExpired ? 'expired' : 'days'}>
                {expiryStatus.isExpired
                  ? `Expired ${expiryStatus.daysExpired} days ago`
                  : expiryStatus.daysLeft === 0
                    ? 'Expiring today'
                    : expiryStatus.daysLeft === 1
                      ? 'Expiring tomorrow'
                      : `Expiring in ${expiryStatus.daysLeft} More Days`}
              </Badge>
            ) : null
        }
      />
      </motion.div>
      <motion.div variants={pageChildVariants} className={styles.rfqDetailsWrapper}>
        <RfqDetailsCard
          rfqDetails={{
            ...rfqDetails,
            totalNewQuote: rfq?.totalNewQuote != null ? Number(rfq.totalNewQuote) : undefined,
            quantity: rfqDetails?.quantity != null ? Number(rfqDetails.quantity) : undefined,
            pickupAddress:
              rfqDetails?.pickupAddress || rfqDetails?.pickUpAddress || orderPickupAddress,
            deliveryAddress:
              rfqDetails?.deliveryAddress || rfqDetails?.deliveryaddress || orderDeliveryAddress,
            address: businessAddress || orderDeliveryAddress,
            preferredLocation: preferredVendorLocation,
            preferredLocationDetails,
            attachments,
            expectedDeliveryDate: rfqDetails?.expectedDeliveryDate || rfqDetails?.expiryDate,
            productUnitPrice: rfqDetails?.expectedPrice != null ? Number(rfqDetails.expectedPrice) : undefined,
          }}
          sourcing={typename}
          isInvited={type === 'invited'}
        />

      </motion.div>
        {metrics.quotations === 0 && !isAccepted && (
        <motion.div variants={pageChildVariants} className={styles.reviewedQuotesPlaceholder}>
          <Files size={56} strokeWidth={1.6} className={styles.reviewedQuotesIcon} />
          <p className={styles.reviewedQuotesText}>Received Quotes will appear here</p>
        </motion.div>
      )}
    </motion.div>
  );
}
