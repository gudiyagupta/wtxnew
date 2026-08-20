'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { useDispatch, useSelector } from 'react-redux';
import moment from 'moment';
import { CenteredLoader } from 'apps/buyer/components';
import { THIRD_PARTY_ORDER_DETAIL, CONFIRM_BOOKING, ATTACH_FEDEX_PRE_DOCUMENT, PREPARE_SHIPMENT_BOOKING } from 'apps/buyer/graphql/queries/new-rfq/third-party';
import { GET_TRADE_DOCUMENTS_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { TradeDocumentsSection, TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import { Storage } from 'aws-amplify';
import AttachmentViewer from 'apps/buyer/components/message/attachment-viewer';
import { ShipmentBadge } from 'apps/buyer/components/common/shipment-badge';
import ThirdPartyPaymentSection from 'apps/buyer/components/third-party-flow/ThirdPartyPaymentSection';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { CREATE_DIRECT_PAYMENT } from 'apps/buyer/graphql/queries/direct-bank';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import PayerModal from 'apps/buyer/app/app/rfq/shipment-option/confirm-shipment/PayerModal';
import PackageDetailsModal from 'apps/buyer/app/app/rfq/shipment-option/confirm-shipment/PackageDetailsModal';
import { toast } from 'react-hot-toast';
import Cookies from 'js-cookie';
import { buildPayxExtraBody } from 'apps/buyer/utils/functions';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  bindPayxListeners,
  emitOrderCreate,
  PayxEventHandlers,
} from 'apps/buyer/utils/SocketData';
import { usePayxPaymentState } from 'apps/buyer/hooks/usePayxPaymentState';
import { socket } from 'apps/buyer/utils/socket';
import { usePathname } from 'next/navigation';
import {
  RESET_BUYER_DATA,
  RESET_PACKAGE_DETAILS_DATA,
} from 'apps/buyer/app/(store)/constant';
import styles from './page.module.css';
import FEDEX from "../../../../../assets/third-party/fedex.png"

// Constants
const ADMIN_RECIPIENT_ID = 'ad3e07ce-c502-40fd-bce2-842616837ac9';
const ADMIN_RECIPIENT_NAME = 'WTX ADMIN';
const ADMIN_EMAIL = 'vani@yopmail.com';
const LOCAL_STORAGE_KEYS = {
  LAST_FEDEX_PICKUP: 'lastFedexPickupData',
  PICKUP_DATA: (poId: string) => `pickupData_${poId}`,
  FEDEX_PICKUP_DATA: (poId: string) => `fedexPickupData_${poId}`,
} as const;

// Helper to safely parse localStorage data
const parseLocalStorageData = (key: string): any => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// Helper to get pickup data from localStorage with fallback chain
const getPickupDataFromStorage = (poId: string) => {
  const keys = [
    LOCAL_STORAGE_KEYS.LAST_FEDEX_PICKUP,
    ...(poId ? [LOCAL_STORAGE_KEYS.PICKUP_DATA(poId), LOCAL_STORAGE_KEYS.FEDEX_PICKUP_DATA(poId)] : []),
  ];
  
  for (const key of keys) {
    const data = parseLocalStorageData(key);
    if (data) return data;
  }
  return null;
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
  } catch { return iso; }
}
function formatUploadedByRole(role: string): string {
  const map: Record<string, string> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', transx: 'GoX' };
  return map[(role ?? '').toLowerCase()] ?? role ?? '';
}

function formatUploadedByName(doc: any): string {
  return (doc?.uploadedByName ?? '').trim();
}

export default function ConfirmBookingPage() {
  const router = useRouter();
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const poId = searchParams?.get('ppdPoId') || searchParams?.get('poId') || '';

  // Redux state
  const { buyerDetails, packageDetailsData } = useSelector((state: any) => state);

  // State variables
  const [DirectOpen, setDirectOpen] = useState(false);
  const [PayxOpen, setPayxOpen] = useState(false);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'bank' | 'payx'>('bank');
  const [sendamount, setSendAmount] = useState('');
  const [platformfeeamount, setPlatformAmount] = useState('');
  const [payxResponse, setPayxResponse] = useState<any>([]);
  // `data.orderId` from prepareShipmentBooking — the staged booking the payment
  // is keyed on. Empty until the buyer commits to paying by PayX.
  const [preparedOrderId, setPreparedOrderId] = useState('');
  const [isPreparingBooking, setIsPreparingBooking] = useState(false);
  const payxEmittedRef = useRef(false);
  const [packageOpenState, setPackageOpenState] = useState<Record<number, boolean>>({});
  const [transferLoader, setTransferLoader] = useState(false);
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [isBookingConfirmed, setIsBookingConfirmed] = useState(false);
  
  // Payer and Package Details Modals
  const [openPayerDetailModal, setOpenPayerDetailModal] = useState<any>({
    show: false,
    payerData: null,
  });
  const [openPackageDetailModal, setOpenPackageDetailModal] = useState<any>({
    show: false,
    uuid: '',
  });
  
  // Delivery Data Input
  const [deliveryDataInput, setDeliveryDataInput] = useState<any>([]);

  // Socket hook
  useSocketHook(pathName);

  // Memoized user IDs (cookies don't change during render)
  const userId = useMemo(() => Cookies.get('userId') || '', []);
  const payxUserId = useMemo(() => Cookies.get('PayxId') || '', []);

  // Fetch third party order details
  const {
    data: orderData,
    loading: orderLoading,
    error: orderError,
    refetch: refetchOrder,
  } = useQuery(THIRD_PARTY_ORDER_DETAIL, {
    variables: {
      getOrderId: poId || null,
    },
    skip: !poId,
    fetchPolicy: 'network-only',
  });

  const order = orderData?.getOrder?.data;

  // Derive childPoId early so the trade-docs query can use the correct order ID for FedEx
  const storedPickupData = useMemo(() => getPickupDataFromStorage(poId), [poId]);

  const childPoId = useMemo(() => {
    return (
      searchParams?.get('childPoId') ||
      order?.childPoId ||
      storedPickupData?.childPoId ||
      order?.fedexChildOrderMeta?.[0]?.childOrderId ||
      null
    );
  }, [searchParams, order?.childPoId, order?.fedexChildOrderMeta, storedPickupData]);

  // fedexChildOrderMeta / fedexShipmentSaves have both been found to carry stale or
  // duplicated data once an order has multiple FedEx splits (the same allocation
  // list ends up attached to every child). order.fedexTranxOrder[].splitPackageAllocations
  // — read directly off the specific child order, matched by childPoId — is the
  // reliable source: it lists exactly which package types, and how many of each,
  // are actually in the shipment this page is confirming payment for. Note this
  // requires poId to always be the PARENT order's id — getOrder's OrderData type
  // has no splitPackageAllocations/splitBoxCount fields of its own, so querying by
  // a child's own id can't return this data at all (the child id is instead passed
  // separately as ?childPoId= to identify which entry in fedexTranxOrder to use).
  const currentFedexChild = useMemo(() => {
    const children = order?.fedexTranxOrder;
    if (!Array.isArray(children) || children.length === 0) return null;
    if (childPoId) {
      const matched = children.find(
        (c: any) => (c?.id || c?.childPoId || c?.poId) === childPoId
      );
      if (matched) return matched;
    }
    return children[children.length - 1];
  }, [order, order?.fedexTranxOrder, childPoId]);

  const currentAllocations = useMemo(() => {
    return Array.isArray(currentFedexChild?.splitPackageAllocations)
      ? currentFedexChild.splitPackageAllocations
      : [];
  }, [currentFedexChild]);

  // The packages to actually render for this shipment — driven by currentAllocations
  // when available (showing only what's actually in this specific booking, with its
  // own boxCount), falling back to the full order-level list if that data isn't
  // ready yet (e.g. right after this child was just created).
  const packagesToRender = useMemo(() => {
    if (currentAllocations.length > 0) {
      return currentAllocations
        .map((allocation: any) => {
          const packageType = allocation?.packageType;
          if (!packageType) return null;
          const canonicalPkg = order?.packageDimensions?.[allocation?.packageIndex];
          if (!canonicalPkg) return null;
          return {
            ...canonicalPkg,
            packageType,
            boxCount: allocation?.boxCount ?? canonicalPkg?.boxCount,
            // True position in order.packageDimensions — packageDetailsData (the
            // international customs-details form) and handleOpenPackageModal key
            // off this, not this array's own (shorter, shipment-scoped) position.
            packageIndex: allocation?.packageIndex,
          };
        })
        .filter(Boolean);
    }
    return order?.packageDimensions ?? [];
  }, [currentAllocations, order?.packageDimensions]);

  // Calculate total boxes — prefer the child's own splitBoxCount (the backend's
  // authoritative total for this specific shipment) over summing packagesToRender.
  const totalBoxes = useMemo(() => {
    if (currentFedexChild?.splitBoxCount != null) return currentFedexChild.splitBoxCount;
    return packagesToRender?.reduce((sum: number, pkg: any) => sum + (pkg.boxCount || 0), 0) || 0;
  }, [currentFedexChild, packagesToRender]);

  // Get Platform Fee
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const platformFeeItem = useMemo(() => {
    const feeDetail = platformFeeData?.getPlatFormFee?.data;
    return feeDetail?.find((fee: any) => fee.feeType === 'Platform Fee');
  }, [platformFeeData]);

  // Get Buyer Info
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: userId,
    },
    skip: !userId,
  });

  // Mutations
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [confirmBooking] = useMutation(CONFIRM_BOOKING);
  const [prepareShipmentBooking] = useMutation(PREPARE_SHIPMENT_BOOKING);
  const [attachFedexPreDocMutation] = useMutation(ATTACH_FEDEX_PRE_DOCUMENT);

  // For FedEx orders the trade docs are stored against the child order ID (fedexChildOrderMeta[0].childOrderId),
  // not the main order ID. Use childPoId when available so GET_TRADE_DOCUMENTS_LIST returns the right docs.
  const tradeDocsOrderId = childPoId || poId;
  const { data: preTradeDocsData, refetch: refetchPreTradeDocs } = useQuery(
    GET_TRADE_DOCUMENTS_LIST,
    {
      variables: { input: { orderId: tradeDocsOrderId ?? '' } },
      skip: !tradeDocsOrderId,
      fetchPolicy: 'cache-and-network',
    }
  );

  const preTradeDocuments: TradeDocument[] = (
    preTradeDocsData?.getTradeDocumentsList?.data ?? []
  ).map((doc: any): TradeDocument => ({
    id: doc.id,
    name: doc.document?.name ?? 'Unknown',
    documentType: normalizeDocType(doc.documentType ?? ''),
    uploadedBy: formatUploadedByName(doc) || formatUploadedByRole(doc.uploadedBy ?? ''),
    uploadedByRole: formatUploadedByName(doc) ? formatUploadedByRole(doc.uploadedBy ?? '') : '',
    uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
    url: doc.document?.url ?? '',
  }));

  const handlePreDocUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];
      const hasFedexChildOrders = Array.isArray(order?.fedexChildOrderMeta) && order.fedexChildOrderMeta.length > 0;
      const isFedex = hasFedexChildOrders || [order?.thirdPartyServiceType, storedPickupData?.serviceType, order?.serviceType]
        .some((s) => s?.toUpperCase().includes('FEDEX'));
      const orderType = isFedex ? 'thirdParty' : 'gox';
      const { data: uploadData } = await attachFedexPreDocMutation({
        variables: {
          input: {
            orderId: childPoId || poId,
            documentType: payload.documentType.toUpperCase(),
            orderType,
            document: {
              id: stored.key,
              url: cleanUrl,
              name: payload.file.name,
              type: payload.file.type,
            },
            notes: payload.notes || null,
          },
        },
      });
      if (uploadData?.attachFedexPreDocument?.success) {
        toast.success('Document uploaded successfully');
        refetchPreTradeDocs?.();
      } else {
        toast.error(uploadData?.attachFedexPreDocument?.message || 'Upload failed');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Prefer the charge persisted on the child order itself (totalNetFedExCharge,
  // saved via saveShipment) over localStorage — localStorage only has the right value
  // right after booking, on this exact browser; it gets overwritten by any later
  // booking, which breaks the amount shown when arriving here later via Pay Now.
  const totalNetFedExCharge = useMemo(() => {
    const persisted = currentFedexChild?.totalNetFedExCharge;
    if (persisted !== undefined && persisted !== null) {
      return parseFloat(persisted) || 0;
    }
    return storedPickupData?.totalNetFedExCharge
      ? parseFloat(storedPickupData.totalNetFedExCharge || 0)
      : 0;
  }, [currentFedexChild, storedPickupData]);

  // Calculate platform fee amount separately for display
  const platformFeeAmount = useMemo(() => {
    if (!platformFeeItem?.feeValue || !totalNetFedExCharge) return 0;
    return (totalNetFedExCharge * platformFeeItem.feeValue) / 100;
  }, [platformFeeItem?.feeValue, totalNetFedExCharge]);

  // Calculate total amount (totalNetFedExCharge + platform fee on totalNetFedExCharge)
  const totalAmount = useMemo(() => {
    return totalNetFedExCharge + platformFeeAmount;
  }, [platformFeeAmount, totalNetFedExCharge]);
  const bookedShipmentRef = useMemo(() => {
    const fromChild =
      currentFedexChild?.masterTrackingNumber || currentFedexChild?.trackingNumber;
    if (fromChild) return String(fromChild);
    const tracked = (order?.deliveryData ?? []).find(
      (d: any) => d?.trackingNumber || d?.masterTrackingNumber
    );
    if (tracked) {
      return String(tracked.trackingNumber || tracked.masterTrackingNumber);
    }
    return order?.orderStatus === 'READY_FOR_PICKUP' ? 'READY_FOR_PICKUP' : '';
  }, [currentFedexChild, order?.deliveryData, order?.orderStatus]);

  const payxPaymentKey = preparedOrderId || childPoId || poId;

  const {
    phase: payxPhase,
    refresh: refreshPaymentState,
    isRefreshing: payxRefreshing,
  } = usePayxPaymentState({
    paymentKey: payxPaymentKey,
    linkedOrderId: bookedShipmentRef,
    refetchDetail: refetchOrder,
    enabled: Boolean(payxPaymentKey),
  });

  // Toggle package expand/collapse
  const togglePackage = useCallback((index: number) => {
    setPackageOpenState((prev) => ({
      ...prev,
      [index]: !(prev[index] ?? false),
    }));
  }, []);

  // Helper to extract postal code from address
  const getPostalCode = useCallback((address: any) => {
    return address?.zipCode || address?.postalCode || address?.pincode || '';
  }, []);

  // Format address for display (country, city, state, zip) - matching image format exactly
  const formatAddressDisplay = useCallback((address: any) => {
    if (!address) return 'N/A';
    const parts = [
      address?.addressLine1,
      address.country,
      address.city,
      address.state,
      getPostalCode(address),
    ].filter(Boolean);
    return parts.join(' ') || 'N/A';
  }, [getPostalCode]);

  // Get contact person name - try from buyer data or address
  const getContactPerson = useCallback((address: any) => {
    // Try to get from buyer data first
    if (order?.buyer?.fullName) {
      return order.buyer.fullName;
    }
    // Try from address
    if (address?.contactName || address?.contactPerson) {
      return address.contactName || address.contactPerson;
    }
    // Try from assigned driver name if available
    if (address?.assignedDriverName) {
      return address.assignedDriverName;
    }
    return 'N/A';
  }, [order?.buyer?.fullName]);

  // Format phone number properly
  const formatPhoneNumber = useCallback((phone: string | undefined) => {
    if (!phone) return 'N/A';
    return phone.startsWith('+') ? phone : `+${phone}`;
  }, []);

  // Format pickup date
  const formatPickupDate = useCallback((date: string | undefined) => {
    if (!date) return 'N/A';
    return moment(date).format('DD MMM YYYY');
  }, []);

  // Check if international shipment
  const isInternationalShipment = useMemo(() => {
    const pickupCountry = order?.pickupAddress?.country;
    const deliveryCountry = order?.deliveryAddress?.country;
    return !!(pickupCountry && deliveryCountry && pickupCountry !== deliveryCountry);
  }, [order?.pickupAddress?.country, order?.deliveryAddress?.country]);

  const selectedPickupServiceType = useMemo(() => {
    return (
      order?.thirdPartyServiceType ||
      storedPickupData?.serviceType ||
      order?.serviceType ||
      (isInternationalShipment ? 'FEDEX_INTERNATIONAL_PRIORITY' : 'FEDEX_GROUND')
    );
  }, [
    order?.thirdPartyServiceType,
    storedPickupData?.serviceType,
    order?.serviceType,
    isInternationalShipment,
  ]);

  // Memoize country for payment section
  const country = useMemo(() => {
    return order?.pickupAddress?.country || order?.deliveryAddress?.country;
  }, [order?.pickupAddress?.country, order?.deliveryAddress?.country]);

  // Memoize pickup date for display
  const pickupDate = useMemo(() => {
    return order?.pickupDate || order?.pickupAddress?.pickupDate;
  }, [order?.pickupDate, order?.pickupAddress?.pickupDate]);

  // Modal Handlers
  const handleOpenPayerModal = useCallback(() => {
    setOpenPayerDetailModal({
      show: true,
      payerData: null,
    });
  }, []);

  const handleClosePayerModal = useCallback(() => {
    setOpenPayerDetailModal({
      show: false,
      payerData: null,
    });
  }, []);

  const handleOpenPackageModal = useCallback((packageIndex: number) => {
    setOpenPackageDetailModal({
      show: true,
      uuid: String(packageIndex),
    });
  }, []);

  const handleClosePackageModal = useCallback(() => {
    setOpenPackageDetailModal({ show: false, uuid: '' });
  }, []);

  // Validation Functions
  const checkPayerData = useCallback(() => {
    if (!buyerDetails) return false;
    const { personName, emailAddress, phoneNumber, companyName, payerAddressLine1, payerCity, payerState, payerCountry, payerZipCode } = buyerDetails;
    return !!(
      personName &&
      emailAddress &&
      phoneNumber &&
      companyName &&
      payerAddressLine1 &&
      payerCity &&
      payerState &&
      payerCountry &&
      payerZipCode
    );
  }, [buyerDetails]);

  const REQUIRED_PACKAGE_FIELDS = [
    'unitPrice',
    'additionalMeasures',
    'numberOfPieces',
    'quantity',
    'quantityUnits',
    'customsValue',
    'countryOfManufacture',
    'cIMarksAndNumbers',
    'harmonizedCode',
    'description',
    'name',
    'weight',
    'partNumber',
    'purpose',
    'originCriterion',
    'totalCustomsValue',
  ] as const;

  const checkAdditionalData = useCallback(() => {
    if (!isInternationalShipment || !packagesToRender?.length) return true;

    try {
      for (let position = 0; position < packagesToRender.length; position++) {
        const originalIndex = packagesToRender[position]?.packageIndex ?? position;
        const packageDetails = packageDetailsData?.[String(originalIndex)];

        if (!packageDetails) {
          toast.error(`Package details for Package ${position + 1} are missing.`);
          return false;
        }

        for (const field of REQUIRED_PACKAGE_FIELDS) {
          const value = packageDetails[field];
          if (value === undefined || value === '') {
            toast.error(`Missing field "${field}" in package details for Package ${position + 1}.`);
            return false;
          }
        }
      }
      return true;
    } catch (error: any) {
      console.error(error?.message);
      return false;
    }
  }, [isInternationalShipment, packagesToRender, packageDetailsData]);

  // Get Pickup Confirmation Code - prioritize from order data
  const pickupConfirmationCode = useMemo(() => {
    // First priority: Get from third-party order detail API
    if (order?.pickupConfirmationCode) {
      return order.pickupConfirmationCode;
    }
    
    // Fallback to localStorage if not available in order
    return storedPickupData?.pickupConfirmationCode || null;
  }, [order?.pickupConfirmationCode, storedPickupData]);

  const requestedBoxCount = useMemo(() => {
    const parsedPackageCount = Number(storedPickupData?.packageCount);
    return Number.isFinite(parsedPackageCount) && parsedPackageCount > 0
      ? parsedPackageCount
      : null;
  }, [storedPickupData]);

  // Build DeliveryData from the packages actually in this shipment (not every
  // canonical package type on the order) so what's submitted matches what's shown.
  useEffect(() => {
    if (!packagesToRender?.length) {
      setDeliveryDataInput([]);
      return;
    }

    const serviceType = selectedPickupServiceType;

    const deliveryData = packagesToRender.map((pkg: any, index: number) => {
      const originalIndex = pkg.packageIndex ?? index;
      const packageDetails = packageDetailsData?.[String(originalIndex)];

      const deliveryItem: any = {
        index: String(originalIndex),
        packageIndex: originalIndex,
        packageType: pkg.packageType || 'Box',
        fedexData: { serviceType },
        requestedBoxCount: requestedBoxCount || pkg.boxCount || 0,
      };

      // Add extraParams only if international and package details exist
      if (isInternationalShipment && packageDetails) {
        deliveryItem.extraParams = {
          totalCustomsValue: packageDetails.totalCustomsValue?.toString(),
          commodities: [
            {
              unitPrice: packageDetails.unitPrice?.toString(),
              additionalMeasures: packageDetails.additionalMeasures,
              numberOfPieces: packageDetails.numberOfPieces?.toString(),
              quantity: parseFloat(packageDetails.quantity || 0),
              quantityUnits: packageDetails.quantityUnits,
              customsValue: packageDetails.customsValue?.toString(),
              countryOfManufacture: packageDetails.countryOfManufacture,
              cIMarksAndNumbers: packageDetails.cIMarksAndNumbers,
              harmonizedCode: packageDetails.harmonizedCode,
              description: packageDetails.description,
              name: packageDetails.name,
              weight: {
                units: packageDetails.weightUnit,
                value: parseFloat(packageDetails.weight || 0).toString(),
              },
              partNumber: packageDetails.partNumber,
              purpose: packageDetails.purpose,
              usmcaDetail: {
                originCriterion: packageDetails.originCriterion,
              },
            },
          ],
        };
      }

      return deliveryItem;
    });

    setDeliveryDataInput(deliveryData);
  }, [packagesToRender, packageDetailsData, isInternationalShipment, selectedPickupServiceType, requestedBoxCount]);

  const PayxExtraBody = useMemo(() => buildPayxExtraBody(
    payxUserId,
    ADMIN_RECIPIENT_ID,
    ADMIN_RECIPIENT_NAME,
    'ADMIN',
    'SHIPMENT',
    'BUYER',
    userId,
    sendamount || totalAmount.toFixed(2),
    totalNetFedExCharge.toFixed(2),
    platformfeeamount || platformFeeAmount.toFixed(2),
    ADMIN_EMAIL,
  ), [
    payxUserId,
    userId,
    sendamount,
    totalAmount,
    totalNetFedExCharge,
    platformfeeamount,
    platformFeeAmount,
  ]);

  const payxHandlers: PayxEventHandlers = useMemo(
    () => ({
      onAccepted: (payload: any) => {
        if (payload?.accepted === false) {
          setPayxOpen(false);
          toast.error(payload?.error || 'The booking could not be confirmed.');
          refreshPaymentState();
          return;
        }

        setIsBookingConfirmed(true);
        setPayxOpen(false);
        toast.success('Booking confirmed successfully');

        dispatch({ type: RESET_BUYER_DATA });
        dispatch({ type: RESET_PACKAGE_DETAILS_DATA });

        setTimeout(() => {
          window.location.href = '/app/active-order';
        }, 2000);
      },
      // Advisory settlement confirmation with no paymentId — re-read, nothing else.
      onSettled: () => {
        refreshPaymentState();
      },
      onTerminal: ({ reason }) => {
        setPayxOpen(false);
        if (reason) toast.error(String(reason));
        refreshPaymentState();
      },
      onError: (payload: any) => {
        const message = payload?.message || payload?.error;
        if (message) toast.error(String(message));
      },
    }),
    [dispatch, refreshPaymentState]
  );

  useEffect(() => {
    return bindPayxListeners(
      socket,
      { rfqId: '', orderId: payxPaymentKey },
      setPayxResponse,
      payxHandlers
    );
  }, [socket, payxPaymentKey, payxHandlers]);


  useEffect(() => {
    if (!PayxOpen || !preparedOrderId) {
      payxEmittedRef.current = false;
      return;
    }
    if (payxEmittedRef.current) return;
    payxEmittedRef.current = true;

    emitOrderCreate(socket, {
      rfqId: '',
      orderId: preparedOrderId,
      amount: totalAmount.toFixed(2),
      createdAt: moment(order?.createdAt)
        .local()
        .format('YYYY-MM-DD[T]HH:mm:ss.SSSSSS')
        .toString(),
      extraParams: PayxExtraBody,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayxOpen, preparedOrderId]);

  const buildBookingInput = useCallback(() => {
    const input: any = {
      poId: childPoId || poId,
      pickupConfirmationCode,
      DeliveryData: deliveryDataInput,
      subOrderData: [],
      total: totalAmount.toFixed(2),
    };

    // Add payorData if buyerDetails exists
    if (buyerDetails) {
      input.payorData = {
          address: {
            addressLine1: buyerDetails.payerAddressLine1,
            addressLine2: buyerDetails.payerAddressLine2 || '',
            city: buyerDetails.payerCity,
            state: buyerDetails.payerState,
            country: buyerDetails.payerCountry,
            zipCode: buyerDetails.payerZipCode.toString(),
          },
          contact: {
            personName: buyerDetails.personName,
            emailAddress: buyerDetails.emailAddress,
            phoneNumber: buyerDetails.phoneNumber,
            phoneExtension: buyerDetails.phoneExtension || '',
            companyName: buyerDetails.companyName,
          },
          tins: buyerDetails.tinsNumber
            ? [
                {
                  number: buyerDetails.tinsNumber,
                  type: buyerDetails.tinsType || 'EIN',
                },
              ]
            : [],
      };
    }

    return input;
  }, [
    childPoId,
    poId,
    pickupConfirmationCode,
    deliveryDataInput,
    totalAmount,
    buyerDetails,
  ]);

  const handleConfirmBooking = useCallback(async (paymentId: string) => {
    if (!order || isBookingSubmitting || isBookingConfirmed) return;

    setIsBookingSubmitting(true);
    const toastId = toast.loading('Confirming booking...');

    try {
      const { data } = await confirmBooking({
        variables: { input: { ...buildBookingInput(), paymentId } },
      });

      const response = data?.confirmBooking;
      if (response?.success) {
        setIsBookingConfirmed(true);
        toast.dismiss(toastId);
        toast.success(response.message || 'Booking confirmed successfully');
        
        // Reset Redux data
        dispatch({ type: RESET_BUYER_DATA });
        dispatch({ type: RESET_PACKAGE_DETAILS_DATA });
        
        setTimeout(() => {
          window.location.href='/app/active-order';
         
        }, 2000);
      } else {
        setIsBookingSubmitting(false);
        toast.dismiss(toastId);
        toast.error(response?.message || 'Booking confirmation failed');
      }
    } catch (err: any) {
      console.error('Error confirming booking:', err);
      setIsBookingSubmitting(false);
      toast.dismiss(toastId);
      toast.error(err.message || 'Booking confirmation failed');
    }
  }, [order, buildBookingInput, confirmBooking, dispatch, isBookingSubmitting, isBookingConfirmed]);

  // Direct Bank Transfer API Call
  const makeDirectTransferApiCall = useCallback(async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    if (!order) return;

    const toastId = toast.loading('Payment Initiated');
    setTransferLoader(true);

    try {
      const { data } = await createPayment({
        variables: {
          input: {
            paymentBy: 'SHIPMENT',
            accountId: userId,
            ...(childPoId ? { orderId: childPoId } : {}),
            amount: totalAmount.toFixed(2),
            receipientEmail: ADMIN_EMAIL,
            receipientId: ADMIN_RECIPIENT_ID,
            receipientName: ADMIN_RECIPIENT_NAME,
            receipientType: 'ADMIN',
            image: receiptUrl,
            referenceId: transactionId,
          },
        },
      });

      const response = data?.createPayment;
      if (response?.success) {
        setDirectOpen(false);
        toast.dismiss(toastId);
        toast.success('Payment submitted successfully');
        await handleConfirmBooking(response.paymentId);
        setTransferLoader(false);
      } else {
        toast.dismiss(toastId);
        toast.error(response?.message || 'Payment failed');
        setTransferLoader(false);
      }
    } catch (err: any) {
      console.error('Payment error:', err);
      toast.dismiss(toastId);
      toast.error(err.message || 'Payment failed');
      setTransferLoader(false);
    }
  }, [order, userId, childPoId, totalAmount, createPayment, handleConfirmBooking]);

  const runPrepareShipmentBooking = useCallback(async (): Promise<string> => {
    if (!deliveryDataInput?.length) {
      toast.error('Shipment details are not ready yet. Please try again.');
      return '';
    }
    if (!pickupConfirmationCode) {
      toast.error('Pickup confirmation is missing. Please re-schedule the pickup.');
      return '';
    }

    const toastId = toast.loading('Preparing booking...');
    setIsPreparingBooking(true);

    try {
      const { data } = await prepareShipmentBooking({
        variables: { input: buildBookingInput() },
      });
      const response = data?.prepareShipmentBooking;

      if (!response?.success) {
        toast.error(response?.message || 'Could not prepare the booking');
        refreshPaymentState();
        return '';
      }

      const stagedOrderId = response?.data?.orderId;
      if (!stagedOrderId) {
        toast.error('Could not prepare the booking');
        return '';
      }

      return String(stagedOrderId);
    } catch (err: any) {
      console.error('Error preparing shipment booking:', err);
      toast.error(err?.message || 'Could not prepare the booking');
      return '';
    } finally {
      toast.dismiss(toastId);
      setIsPreparingBooking(false);
    }
  }, [
    prepareShipmentBooking,
    buildBookingInput,
    refreshPaymentState,
    deliveryDataInput,
    pickupConfirmationCode,
  ]);

  // Handle payment mode change
  const handlePaymentModeChange = useCallback((mode: 'bank' | 'payx') => {
    setSelectedPaymentMode(mode);
  }, []);

  // Handle pay click - opens modal based on selected payment mode
  const handlePayClick = useCallback(async (paymentMode: 'bank' | 'payx') => {
    if (
      transferLoader ||
      isBookingSubmitting ||
      isBookingConfirmed ||
      isPreparingBooking
    ) {
      return;
    }

    // Validate before payment if international
    if (isInternationalShipment) {
      if (!checkPayerData()) {
        toast.error('Payer data is missing some fields. Please add payer details.');
        return;
      }
      if (!checkAdditionalData()) {
        toast.error('Package details are missing some fields. Please add shipment details.');
        return;
      }
    }
    
    if (paymentMode === 'bank') {
      setDirectOpen(true);
      return;
    }

    if (payxPhase === 'PROCESSING') {
      toast.error(
        'A payment for this shipment is already being processed. Give it a moment, then refresh.'
      );
      refreshPaymentState();
      return;
    }
    if (payxPhase === 'ORDER_CREATED') {
      toast.error('This shipment has already been booked.');
      refreshPaymentState();
      return;
    }

    const stagedOrderId = await runPrepareShipmentBooking();
    if (!stagedOrderId) return;

    setPreparedOrderId(stagedOrderId);
    setPayxOpen(true);
  }, [
    transferLoader,
    isBookingSubmitting,
    isBookingConfirmed,
    isPreparingBooking,
    isInternationalShipment,
    checkPayerData,
    checkAdditionalData,
    payxPhase,
    refreshPaymentState,
    runPrepareShipmentBooking,
  ]);

  // Reset Redux data on unmount
  useEffect(() => {
    return () => {
      dispatch({ type: RESET_BUYER_DATA });
      dispatch({ type: RESET_PACKAGE_DETAILS_DATA });
    };
  }, [dispatch]);

  if (orderLoading) {
    return (
      <div className={styles.container}>
        <CenteredLoader />
      </div>
    );
  }

  if (orderError || !order) {
    return (
      <div className={styles.container}>
        <div className={styles.errorMessage}>
          {orderError ? 'Error loading order details' : 'Order not found'}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={styles.container}>
        <div className={styles.inner}>
          {/* Top Header */}
          <div className={styles.topHeader}>
            <div className={styles.headerLeft}>
              <div className={styles.fedexLogoContainer}>
                <img 
                  src={FEDEX.src}
                  alt="FedEx"
                  className={styles.fedexLogoImage}
                />
              </div>
              <div className={styles.fedexInfo}>
                <div className={styles.fedexText}>FedEx</div>
                <div className={styles.expressText}>Express</div>
              </div>
              <div className={styles.verticalSeparator}></div>
              <div className={styles.headerInfo}>
                <span className={styles.boxesCount}>{totalBoxes} Boxes</span>
                <span className={styles.pickupDateLabel}>
                  Pickup Date {formatPickupDate(pickupDate)}
                </span>
              </div>
            </div>
            <div className={styles.headerActions}>
              <button
                onClick={handleOpenPayerModal}
                className={styles.addButton}
              >
                Add Payer Detail
              </button>
              <button 
                className={styles.changeButton}
                onClick={() => router.back()}
              >
                Change
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className={styles.mainContent}>
            {/* Left Panel */}
            <div className={styles.leftPanel}>
              {/* Package Details */}
              <div className={styles.packageSection}>
                {packagesToRender?.length ? (
                  packagesToRender.map((pkg: any, index: number) => {
                    // pkg.packageIndex is this package's true position in
                    // order.packageDimensions — packageDetailsData and the "Add
                    // Shipment Details" modal key off that, not this loop's index.
                    const originalIndex = pkg.packageIndex ?? index;
                    const isOpen = packageOpenState[index] ?? (index === 0);
                    const dimensionUnit = pkg.dimensionUnit || pkg.measurementUnit || 'CM';
                    const weightUnit = pkg.unit || 'KG';
                    const displayBoxCount = pkg.boxCount ?? 0;
                    const packageType = pkg.packageType || 'Box';
                    const isBag = packageType === 'Bag';
                    const isBarrel = packageType === 'Barrel';
                    const isContainer = packageType === 'Container';
                    // order.packageDimensions has no diameter field for Barrel packages —
                    // borrow it from packageDetails (per-unit list, matched by packageType).
                    const packageDetail = Array.isArray(order?.packageDetails)
                      ? order.packageDetails.find((p: any) => p?.packageType === packageType)
                      : undefined;
                    const diameter = packageDetail?.diameter ?? packageDetail?.barrelDimensions?.diameter;
                    const weightLabel = isBag ? 'Weight (Per Bag):' : isBarrel ? 'Weight (Per Barrel):' : isContainer ? 'Weight (Per Container):' : 'Weight (Per Box):';
                    const countLabel = isBag ? 'No. of Bags:' : isBarrel ? 'No. of Barrels:' : isContainer ? 'No. of Containers:' : 'No. of Boxes:';
                    return (
                      <div key={index} className={styles.packageItem}>
                        <button
                          className={styles.packageHeader}
                          onClick={() => togglePackage(index)}
                        >
                          <span className={styles.packageTitle}>Package {index + 1} ({packageType})</span>
                          <span className={isOpen ? styles.minusIcon : styles.plusIcon}>
                            {isOpen ? '−' : '+'}
                          </span>
                        </button>
                        {isOpen && (
                          <div className={styles.packageContent}>
                            <div className={styles.packageSubsection}>
                              <h4 className={styles.packageSubsectionTitle}>Package dimension/weight</h4>
                              <div className={styles.packageDetails}>
                                {isBarrel ? (
                                  <>
                                    <div className={styles.packageRow}>
                                      <span className={styles.packageLabel}>Diameter:</span>
                                      <span className={styles.packageValue}>
                                        {diameter ?? 'N/A'} {dimensionUnit}
                                      </span>
                                    </div>
                                    <div className={styles.packageRow}>
                                      <span className={styles.packageLabel}>Height:</span>
                                      <span className={styles.packageValue}>
                                        {pkg.height} {pkg.measurementUnit || dimensionUnit}
                                      </span>
                                    </div>
                                  </>
                                ) : !isBag ? (
                                  <>
                                    <div className={styles.packageRow}>
                                      <span className={styles.packageLabel}>Length:</span>
                                      <span className={styles.packageValue}>
                                        {pkg.length} {dimensionUnit}
                                      </span>
                                    </div>
                                    <div className={styles.packageRow}>
                                      <span className={styles.packageLabel}>Width:</span>
                                      <span className={styles.packageValue}>
                                        {pkg.width} {dimensionUnit}
                                      </span>
                                    </div>
                                    <div className={styles.packageRow}>
                                      <span className={styles.packageLabel}>Height:</span>
                                      <span className={styles.packageValue}>
                                        {pkg.height} {pkg.measurementUnit || dimensionUnit}
                                      </span>
                                    </div>
                                  </>
                                ) : null}
                                <div className={styles.packageRow}>
                                  <span className={styles.packageLabel}>{weightLabel}</span>
                                  <span className={styles.packageValue}>
                                    {pkg.weight} {weightUnit}
                                  </span>
                                </div>
                                <div className={styles.packageRow}>
                                  <span className={styles.packageLabel}>{countLabel}</span>
                                  <span className={styles.packageValue}>
                                    {String(displayBoxCount || 0).padStart(2, '0')}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Add Shipment Details Button - Show if international */}
                            {isInternationalShipment && (
                              <div className={styles.packageActions}>
                                <button
                                  onClick={() => handleOpenPackageModal(originalIndex)}
                                  className={styles.addShipmentButton}
                                >
                                  Add Shipment Details
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className={styles.noPackages}>No packages available</div>
                )}
              </div>

              {/* Trade Documents Section - only for international shipments */}
              {order?.isInternational && (
                <>
                  <ShipmentBadge pickupAddress={order?.pickupAddress} deliveryAddress={order?.deliveryAddress} />
                  <TradeDocumentsSection
                    orderStatus={order?.orderStatus ?? ''}
                    documents={preTradeDocuments}
                    canUpload={true}
                    onUpload={handlePreDocUpload}
                    forceVisible={true}
                    AttachmentViewer={AttachmentViewer}
                  />
                </>
              )}

              {/* Delivery Details */}
              <div className={styles.detailsSection}>
                <h3 className={styles.sectionTitle}>Delivery Details</h3>
                <div className={styles.detailsContent}>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Address:</span>
                    <span className={styles.detailValue}>
                      {formatAddressDisplay(order.deliveryAddress[0])}
                    </span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Contact Person:</span>
                    <span className={styles.detailValue}>
                      {getContactPerson(order.deliveryAddress)}
                    </span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Phone Number:</span>
                    <span className={styles.detailValue}>
                      {formatPhoneNumber(order.deliveryAddress[0]?.phone)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pickup Details */}
              <div className={styles.detailsSection}>
                <h3 className={styles.sectionTitle}>Pickup Details</h3>
                <div className={styles.detailsContent}>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Address:</span>
                    <span className={styles.detailValue}>
                      {formatAddressDisplay(order.pickupAddress)}
                    </span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Contact Person:</span>
                    <span className={styles.detailValue}>
                      {order?.seller?.businessName || getContactPerson(order.pickupAddress)}
                    </span>
                  </div>
                  <div className={styles.detailRow}>
                    <span className={styles.detailLabel}>Phone Number:</span>
                    <span className={styles.detailValue}>
                      {formatPhoneNumber(order?.seller?.phone || order.pickupAddress?.phone)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - Payment Section */}
            <div className={styles.rightPanel}>
                    <ThirdPartyPaymentSection
                      orderAmount={totalNetFedExCharge}
                      trackerCost={undefined}
                      integrityTracker={false}
                      country={country}
                      selectedPaymentMode={selectedPaymentMode}
                      onPaymentModeChange={handlePaymentModeChange}
                      onPayClick={handlePayClick}
                      setsendamount={setSendAmount}
                      setplatformamount={setPlatformAmount}
                      noShowFee={undefined}
                      totalNetFedExCharge={totalNetFedExCharge}
                      useNetChargeAsBase={true}
                      isPayDisabled={transferLoader || isBookingSubmitting || isBookingConfirmed || isPreparingBooking}
                    />
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {PayxOpen && (
        <PayXPaymentModal
          payxResponse={payxResponse}
          onClose={() => {
            setPayxOpen(false);
            refreshPaymentState();
          }}
          acceptOrder={() => refreshPaymentState()}
          onTimeout={() => {
            setPayxOpen(false);
            refreshPaymentState();
          }}
          onRefreshStatus={() => refreshPaymentState()}
          isRefreshing={payxRefreshing}
        />
      )}

      {DirectOpen && (
        <DirectBankModal
          onClose={() => setDirectOpen(false)}
          country={country}
          onSubmit={makeDirectTransferApiCall}
          startWithReceipt={true}
        />
      )}

      {openPayerDetailModal?.show && (
        <PayerModal handleClose={handleClosePayerModal} />
      )}

      {openPackageDetailModal.show && (
        <PackageDetailsModal
          handleClose={handleClosePackageModal}
          uuid={openPackageDetailModal.uuid}
          currencyType={order?.currency || 'USD'}
        />
      )}
    </>
  );
}

