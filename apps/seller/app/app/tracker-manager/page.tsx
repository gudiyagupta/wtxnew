'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';
import { pageEnterVariants, pageChildVariants, tableRowVariants, paginationVariants, zeroResultsVariants } from 'apps/seller/utils/motionVariants';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import moment from 'moment';
import toast from 'react-hot-toast';
import { PayxBankAccountRequiredModal } from '@wtx/shared/ui';
import { FilterToolbar } from '../../../components/table-header/filter-toolbar';
import { DynamicTable, DynamicTableColumn } from '../../../components/table/dynamic-table';
import CustomPaginationSeller from '../../../components/pagination/CustomPaginationSeller';
import { GET_ALL_TRACKERS, GET_TRACKER_INVENTORY, GET_TRACKER_ORDERS_BY_SELLER_ID } from '../../../graphql/queries/tracker';
import { useDebounce } from '../../../hooks/useDebounce';
import styles from './tracker-manager.module.css';
import Link from 'next/link';
import ConfirmTrackerBulk from '../../../components/integrityTracker/confirmTrackerBulk';
import DirectBankModal from '../../../components/modal/Direct-bank-Modal ';
import PayXPaymentModal from '../../../components/modal/PayX-Payment-Modal';
import AlertWarningModal from '../../../components/modal/AlertWarningModal';
import AddressModal from '../../../components/integrityTracker/addressModal';
import BankConfirmationModal from '../../../components/integrityTracker/bankConfirmationModal';
import BankDetailsModal from '../../../components/modal/BankDetailModal';
import PayXLoginModal from '../../../components/modal/PayXLoginModal';
import { CREATE_DIRECT_PAYMENT } from '../../../graphql/mutation/direct-bank';
import { FETCH_PAYMENT_DETAILS } from '../../../graphql/queries/new-rfq';
import { GET_USER_DETAILS } from '../../../graphql/queries/profile';
import { getKycStatus } from '../../../utils';
import { MARK_TRACKER_ORDER_AS_DELIVERED, ORDER_TRACKER_IN_BULK } from '../../../graphql/mutation/rfq';
import { GET_PLATFORM_FEE } from '../../../graphql/queries/payment';
import { useSocketHook } from '../../../utils/useSocketHook';
import {
  bindPayxTrackerListeners,
  emitTrackerOrderCreate,
  useTrackerPaymentState,
  payxLog,
} from '@wtx/payx';
import {
  decryptAES256CBC,
  encryptAES256CBC,
} from '../../../utils/socketFunctions';
import { socket } from '../../../utils/socket';
import { buildPayxExtraBody } from '../../../utils/socketFunctions';

interface Tracker {
  _id?: string;
  trackerId: string;
  orderId?: string;
  currentStatus: 'Connected' | 'Not Connected';
  connectionStatus?: string;
  createdAt?: string;
  updatedAt?: string;
}

const STATUS_OPTIONS = [
  { label: 'All Status', value: 'all' },
  { label: 'Connected', value: 'Connected' },
  { label: 'Not Connected', value: 'Not Connected' },
];

const SORT_OPTIONS = [
  { label: 'Latest to Oldest', value: 'desc' },
  { label: 'Oldest to Latest', value: 'asc' },
];

const TrackerManagerPage = () => {
  const [sellerId, setSellerId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('desc');
  const [trackerQuantity, setTrackerQuantity] = useState(100);
  const [trackerQuantityInput, setTrackerQuantityInput] = useState('100');
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 10;
  
  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showDirectBankModal, setShowDirectBankModal] = useState(false);
  const [showPayxModal, setShowPayxModal] = useState(false);
  // Pre-payment readiness check (fetchPaymentDetails) state.
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [payActionLoading, setPayActionLoading] = useState(false);
  // Direct: no bank account -> BankConfirmationModal -> BankDetailModal.
  const [showBankConfirmation, setShowBankConfirmation] = useState(false);
  const [showBankDetailModal, setShowBankDetailModal] = useState(false);
  const [countriesList, setCountriesList] = useState<any[]>([]);
  // PayX: not linked -> Yes/No prompt -> PayXLoginModal.
  const [showPayxLinkAlert, setShowPayxLinkAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  const [payxOrderId, setPayxOrderId] = useState<string | null>(null);
  const [payxResponse, setPayxResponse] = useState<any>(null);
  const [orderData, setOrderData] = useState<any>(null);
  const [sendAmount, setSendAmount] = useState<string>('');
  const [platformAmount, setPlatformAmount] = useState<string>('');
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [trackerOrders, setTrackerOrders] = useState<any[]>([]);
  // One `orderCreate` per dialog open, reset when it closes.
  const payxEmittedRef = useRef(false);
  const [hasFetchedTrackerOrders, setHasFetchedTrackerOrders] = useState(false);
  // Verification gate (same as /app/new-rfq): onboarding -> KYB before buying trackers.
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false);
  const [showKybModal, setShowKybModal] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'KYC Verification',
    line1: '',
    line2: '',
    ctaLabel: 'Start',
  });

  const debouncedSearch = useDebounce(searchTerm, 1000);

  // False until all three queries have returned at least one response after sellerId is known.
  // Stays false during: initial render, cookie read, and while any query is in-flight.
  // Once true, it never goes back to false (skeleton only shown on initial load).
  const [isPageReady, setIsPageReady] = useState(false);

  // PayX socket connection
  useSocketHook({ type: 'payx' });

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setSellerId(userid);
  }, []);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [statusFilter, sortBy, debouncedSearch]);

  // Build query input
  const queryInput = useMemo(() => {
    const input: any = {
      limit: pageSize,
      skip: currentPage * pageSize,
    };

    // Add search if present
    if (debouncedSearch && debouncedSearch.trim()) {
      input.search = debouncedSearch.trim();
    }

    // Add sort order
    if (sortBy === 'asc' || sortBy === 'desc') {
      input.sortOrder = sortBy.toUpperCase();
    }

    return input;
  }, [debouncedSearch, sortBy, currentPage, pageSize]);

  // Fetch trackers from API
  const { data, loading, refetch } = useQuery(GET_ALL_TRACKERS, {
    variables: { input: queryInput },
    fetchPolicy: 'network-only',
    skip: !sellerId,
  });

  // Fetch tracker inventory stats
  const { data: inventoryData, loading: inventoryLoading,refetch:refetchInventory } = useQuery(GET_TRACKER_INVENTORY, {
    fetchPolicy: 'network-only',
    skip: !sellerId,
  });

  // Fetch tracker orders by seller ID
  const { data: trackerOrdersData, loading: trackerOrdersLoading, refetch: refetchTrackerOrders } = useQuery(
    GET_TRACKER_ORDERS_BY_SELLER_ID,
    {
      fetchPolicy: 'network-only',
      skip: !sellerId,
    }
  );

  // Platform fee (for PayX breakdown)
  const { data: feeData } = useQuery(GET_PLATFORM_FEE);

  // Seller details — drives the onboarding/KYB verification gate on "Pay".
  const { data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId },
    skip: !sellerId,
    errorPolicy: 'all',
  });

  const SellerDetail = sellerData?.getSellerDetailsById?.data;

  // Mark the page as ready once sellerId has been resolved AND all three queries
  // have completed (loading flags all false + each query has returned data/error).
  // Using useEffect ensures this only fires after Apollo has actually settled —
  // it never triggers in the brief window between sellerId being set and loading=true.
  useEffect(() => {
    if (isPageReady) return;
    if (!sellerId) return; // still waiting for cookie
    if (loading || trackerOrdersLoading || inventoryLoading) return; // queries in-flight
    // Apollo returns data as undefined while skipped and transitions to an object once
    // the query completes. All three being non-undefined means responses have arrived.
    if (data === undefined || trackerOrdersData === undefined || inventoryData === undefined) return;
    setIsPageReady(true);
  }, [sellerId, loading, trackerOrdersLoading, inventoryLoading, data, trackerOrdersData, inventoryData, isPageReady]);

  // Map API data to Tracker interface
  const trackers: Tracker[] = useMemo(() => {
    if (!data?.getAllTrackers?.data || !Array.isArray(data.getAllTrackers.data)) {
      return [];
    }

    return data.getAllTrackers.data
      .filter((tracker: any) => !tracker.isDeleted)
      .map((tracker: any) => {
        // Map connectionStatus to currentStatus
        const currentStatus =
          tracker.connectionStatus === 'Connected' || tracker.connectionStatus === 'connected'
            ? 'Connected'
            : 'Not Connected';

        return {
          _id: tracker._id,
          trackerId: tracker.trackerId || '-',
          orderId: tracker.orderId || '-',
          currentStatus,
          connectionStatus: tracker.connectionStatus,
          createdAt: tracker.createdAt,
          updatedAt: tracker.updatedAt,
        };
      })
      .filter((tracker: Tracker) => {
        // Apply status filter on client side if needed
        if (statusFilter !== 'all') {
          return tracker.currentStatus === statusFilter;
        }
        return true;
      });
  }, [data, statusFilter]);

  // Get pagination info
  const pagination = data?.getAllTrackers?.pagination;
  const totalItems = pagination?.totalCount || pagination?.total || 0;

  // Get stats from inventory API
  const inventory = inventoryData?.getTrackerInventory?.data;
  const connectedTrackers = inventory?.connectedTrackers || 0;
  const inStock = inventory?.currentStock || 0;
  const pendingTrackers = inventory?.totalTrackerPurchased || 0;

  const handleQuantityChange = (delta: number) => {
    setTrackerQuantity((prev) => {
      const next = Math.max(1, prev + delta);
      setTrackerQuantityInput(String(next));
      return next;
    });
  };

  // Create payment mutation
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  // Pre-payment readiness check (sender-only: backend derives sender from token).
  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });
  // Order tracker in bulk (called at payment step before createPayment)
  const [orderTrackerInBulk] = useMutation(ORDER_TRACKER_IN_BULK);
  // Mark tracker order as delivered mutation
  const [markTrackerOrderAsDelivered] = useMutation(MARK_TRACKER_ORDER_AS_DELIVERED);

  // Onboarding check — mirrors /app/new-rfq: incomplete onboarding sends the
  // seller to /app/profile instead of opening the buy-trackers flow.
  const checkOnboardingStatus = () => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1: 'Please complete your onboarding before buying trackers.',
        line2: 'Click on proceed to continue.',
        ctaLabel: 'Proceed',
      });
      return false;
    }
    return true;
  };

  // KYB check — show the KYB Verification modal (AddressModal) when not verified.
  const checkKycStatus = () => {
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null);
    const isKycDone = !rawKycFlag;
    if (!isKycDone) {
      setShowKybModal(true);
      return false;
    }
    return true;
  };

  // Combined verification gate, same order as /app/new-rfq. Bank/PayX readiness
  // is checked separately by fetchPaymentDetails, right after this passes.
  const validateBeforeSubmit = () => {
    if (!checkOnboardingStatus()) return false;
    if (!checkKycStatus()) return false;
    return true;
  };

  // "Pay" click: verification gate first, then the same up-front pre-payment
  // readiness check /app/new-rfq runs before entering the quotation flow.
  // Sender-only: empty input, backend derives the sender from the token.
  // Open the buy flow when the sender has either a manual bank account or a
  // linked PayX account whose sender side is the primary account; only when
  // neither is available do we prompt them to link PayX. The result is cached
  // in `paymentDetails` so the direct/PayX rails don't re-fetch it.
  const handlePay = async () => {
    if (payActionLoading) {
      return;
    }
    if (!validateBeforeSubmit()) {
      return;
    }

    setPayActionLoading(true);
    try {
      const { data: pd } = await fetchPaymentDetails({ variables: { input: {} } });
      const details = pd?.fetchPaymentDetails ?? null;
      setPaymentDetails(details);

      if (
        details?.direct?.isSenderManual === true ||
        (details?.payx?.isSenderPayxLinked === true &&
          details?.payx?.isSenderPrimaryAccount === true)
      ) {
        setShowConfirmModal(true);
        return;
      }

      // PayX is not linked at all: prompt the user to link a PayX account.
      if (details?.payx?.isSenderPayxLinked === false) {
        setShowPayxLinkAlert(true);
        return;
      }

      // No primary account on the sender's PayX: they have to add a bank
      // account in the PayX app, so show the how-to modal.
      if (details?.payx?.isSenderPrimaryAccount !== true) {
        setShowBankAccountRequired(true);
        return;
      }

      // Any other blocker: surface the message (PayX first, then direct bank).
      toast.error(details?.payx?.message || details?.direct?.message || '');
    } catch (err) {
      console.error('[fetchPaymentDetails] seller tracker error', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setPayActionLoading(false);
    }
  };

  const handleConfirmPay = (data: any) => {
    setOrderData(data);
    setShowConfirmModal(false);
    setShowDirectBankModal(true);
  };

  const handlePayxClick = async () => {
    if (!orderData || payActionLoading) return;

    // Reuse the readiness snapshot taken on "Pay": prompt to link PayX when the
    // sender's PayX account isn't linked; otherwise gate on the PayX message.
    const payx = paymentDetails?.payx;
    if (payx?.isSenderPayxLinked === false) {
      setShowDirectBankModal(false);
      setShowPayxLinkAlert(true);
      return;
    }
    if (payx?.isSenderPrimaryAccount !== true) {
      setShowDirectBankModal(false);
      setShowBankAccountRequired(true);
      return;
    }
    if (payx?.message) {
      toast.error(payx.message);
      return;
    }

    await proceedPayxOrder();
  };

  // Create the tracker order and open the PayX payment modal.
  const proceedPayxOrder = async () => {
    if (!orderData) return;

    const toastId = toast.loading('Creating order...');
    try {
      // 1. First call orderTrackerInBulk to get orderId
      const { data: orderDataRes } = await orderTrackerInBulk({
        variables: {
          input: {
            quantity: orderData.quantity,
            trackerDeliveryAddress: orderData.selectedAddress,
          },
        },
      });

      if (!orderDataRes?.orderTrackerInBulk?.success) {
        toast.error(orderDataRes?.orderTrackerInBulk?.message || 'Failed to create order');
        toast.dismiss(toastId);
        return;
      }

      const orderId = orderDataRes.orderTrackerInBulk.orderId;
      if (!orderId) {
        toast.error('Order created but no order ID returned');
        toast.dismiss(toastId);
        return;
      }

      setPayxOrderId(orderId);
      setShowDirectBankModal(false);
      setShowPayxModal(true);
      toast.dismiss(toastId);
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || 'Failed to create order');
      toast.dismiss(toastId);
    }
  };

  // Direct-rail "Pay" click gate: reuse the readiness snapshot taken on "Pay"
  // before advancing to the bank instructions/upload step. Prompt to add a bank
  // account when the sender has no manual bank account (opens
  // BankConfirmationModal -> BankDetailModal); otherwise gate on the direct
  // message. Resolves true only when the sender is ready to proceed.
  const handleDirectPayReady = async (): Promise<boolean> => {
    if (!orderData || payActionLoading) return false;

    const direct = paymentDetails?.direct;
    if (direct?.isSenderManual === false) {
      setShowDirectBankModal(false);
      setShowBankConfirmation(true);
      return false;
    }
    if (direct?.message) {
      toast.error(direct.message);
      return false;
    }
    return true;
  };

  const makeDirectTransferApiCall = async ({
    transactionId,
    receiptUrl,
  }: {
    transactionId: string;
    receiptUrl: string;
  }) => {
    if (!orderData) return;

    const toastId = toast.loading('Creating order...');
    try {
      // 1. First call orderInBulk to get orderId (pass quantity + trackerDeliveryAddress here)
      const { data: orderDataRes } = await orderTrackerInBulk({
        variables: {
          input: {
            quantity: orderData.quantity,
            trackerDeliveryAddress: orderData.selectedAddress,
          },
        },
      });

      if (!orderDataRes?.orderTrackerInBulk?.success) {
        toast.error(orderDataRes?.orderTrackerInBulk?.message || 'Failed to create order');
        toast.dismiss(toastId);
        return;
      }

      const orderId = orderDataRes.orderTrackerInBulk.orderId;
      if (!orderId) {
        toast.error('Order created but no order ID returned');
        toast.dismiss(toastId);
        return;
      }

      toast.loading('Processing payment...', { id: toastId });

      // 2. Then call createPayment with the orderId from orderInBulk (no trackerDeliveryAddress - sent in orderInBulk)
      const { data } = await createPayment({
        variables: {
          input: {
            accountId: sellerId,
            amount: orderData.totalAmount.toFixed(2),
            receipientEmail: 'vani@yopmail.com',
            receipientName: 'WTX ADMIN',
            receipientType: 'ADMIN',
            image: receiptUrl,
            receipientId:'ad3e07ce-c502-40fd-bce2-842616837ac9',
            referenceId: transactionId,
            paymentBy: 'TRACKER',
            orderId,
          },
        },
      });

      if (data?.createPayment?.success) {
        toast.success(data?.createPayment?.message);
        setShowDirectBankModal(false);
        setOrderData(null);
        setActiveOrderId(orderId);
        refetch();
        refetchTrackerOrders();
      } else {
        toast.error(data?.createPayment?.message);
      }
      toast.dismiss(toastId);
    } catch (err: any) {
      console.error(err.message);
      toast.error(err.message || 'Payment failed');
      toast.dismiss(toastId);
    }
  };

  // Countries list for the bank-add modal.
  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((response) => response.json())
      .then((result) => {
        const mappedCountries = result?.data?.map((country: any) => ({
          name: country.name,
          label: country.name,
          code: country.iso2,
        }));
        setCountriesList(mappedCountries || []);
      })
      .catch(() => {});
  }, []);

  // "Yes" on the PayX link prompt -> open the PayX login modal.
  const handleConfirmPayxLink = () => {
    setShowPayxLinkAlert(false);
    setShowPayxLoginModal(true);
  };

  // "Yes" on the bank confirmation prompt -> open the bank-add modal.
  const handleConfirmBankAdd = () => {
    setShowBankConfirmation(false);
    setShowBankDetailModal(true);
  };

  const platformFeeItem = feeData?.getPlatFormFee?.data?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );

  const platformFeePercent = platformFeeItem?.feeValue
    ? parseFloat(platformFeeItem.feeValue)
    : undefined;

  const trackerBaseAmount = orderData?.totalAmount ?? 0;
  const platformFeeAmountValue =
    typeof platformFeePercent === 'number'
      ? (trackerBaseAmount * platformFeePercent) / 100
      : undefined;
  const payxTotalAmount =
    typeof platformFeeAmountValue === 'number'
      ? trackerBaseAmount + platformFeeAmountValue
      : trackerBaseAmount;

  const PaXUserId = () => Cookies.get('payxAccountId') || '';

  const PayxExtraBody = useMemo(
    () =>
      buildPayxExtraBody(
        PaXUserId(),
        'ad3e07ce-c502-40fd-bce2-842616837ac9',
        'WTX ADMIN',
        'ADMIN',
        'TRACKER',
        'SELLER',
        sellerId,
        payxTotalAmount?.toFixed(2),
        trackerBaseAmount?.toFixed(2),
        platformFeeAmountValue?.toFixed(2)
      ),
    [sellerId, payxTotalAmount, trackerBaseAmount, platformFeeAmountValue]
  );

  // seller and ppd each have their own AES helpers, so the lib takes them as
  // arguments rather than importing one app's copy.
  const payxCrypto = useMemo(
    () => ({ decrypt: decryptAES256CBC, encrypt: encryptAES256CBC }),
    []
  );

  /**
   * The status of the order the Buy button is gated on. `orderStatus` is read
   * case-insensitively inside the hook — both `Payment_initiated` and
   * `Payment_Initiated` are genuinely written by different services.
   */
  const activeOrderStatus = useMemo(
    () =>
      trackerOrders?.find((order: any) => order?._id === activeOrderId)
        ?.orderStatus ?? null,
    [trackerOrders, activeOrderId]
  );

  const {
    phase: trackerPhase,
    refresh: refreshTrackerPaymentState,
    isRefreshing: trackerRefreshing,
    pollExhausted: trackerPollExhausted,
  } = useTrackerPaymentState({
    activeOrderId,
    activeOrderStatus,
    refetchOrders: refetchTrackerOrders,
    enabled: Boolean(sellerId),
  });

  /**
   * Every terminal path ends the same way: close the waiting UI, then re-derive
   * state from the server. Never reset a local flag instead — a flag does not
   * survive a reload and the server state does.
   */
  const handlePayxTerminal = useCallback(
    (info: { kind: string; reason?: string }) => {
      payxLog(`terminal: ${info.kind}`, { reason: info.reason ?? null });
      setShowPayxModal(false);
      setPayxResponse(null);
      refreshTrackerPaymentState();
      toast.error(
        info.kind === 'expired'
          ? 'The payment request expired. You can start it again.'
          : info.kind === 'cancelled'
            ? 'The payment request was cancelled.'
            : info.reason || 'The payment was declined in your PayX app.'
      );
    },
    [refreshTrackerPaymentState]
  );

  /**
   * Listeners live for the whole screen, NOT for the payment dialog.
   *
   * A terminal event can arrive after the dialog closes, and binding to the
   * dialog means the events most likely to be late are listened for the
   * shortest time. Binding is also side-effect free — only the emit below
   * starts a payment.
   */
  useEffect(() => {
    if (!socket) return;
    return bindPayxTrackerListeners(socket, payxOrderId, payxCrypto, {
      onPending: (data: any) => setPayxResponse(data),
      onPurchased: (data: any) => {
        setPayxResponse(data);
        // The backend advances the tracker order on CRB settlement, so there is
        // nothing to call here — just re-read the server.
        refreshTrackerPaymentState();
      },
      onSettled: () => refreshTrackerPaymentState(),
      onTerminal: ({ kind, reason }) => handlePayxTerminal({ kind, reason }),
      onError: (payload: any) => {
        const message = payload?.message || payload?.error;
        if (message) toast.error(String(message));
      },
    });
  }, [
    socket,
    payxOrderId,
    payxCrypto,
    refreshTrackerPaymentState,
    handlePayxTerminal,
  ]);

  /**
   * Emitting is what starts a payment, so it stays gated on the dialog opening.
   * Guarded per open: the server de-duplicates with find-or-create, but a repeat
   * emit on an unrelated re-render is still noise worth avoiding.
   */
  useEffect(() => {
    if (!showPayxModal || !payxOrderId || !orderData || !socket) {
      payxEmittedRef.current = false;
      return;
    }
    if (payxEmittedRef.current) return;
    payxEmittedRef.current = true;

    const amount =
      payxTotalAmount?.toFixed(2) ?? orderData?.totalAmount?.toFixed(2) ?? '0';

    emitTrackerOrderCreate(
      socket,
      payxCrypto,
      {
        orderId: payxOrderId,
        amount,
        // ISO-8601 **UTC**, millisecond precision, `Z` suffix — e.g.
        // `2026-08-13T11:42:12.250Z`. Not the microsecond, local-time form the
        // RFQ payload uses; the tracker contract is explicitly different.
        createdAt: moment().toISOString(),
        extraParams: PayxExtraBody,
      },
      uuidv4()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, showPayxModal, payxOrderId, orderData]);

  /**
   * A PayX payment completed. The client deliberately does NOT call
   * `createPayment` here.
   *
   * On the PayX/CRB rail the backend advances the tracker order to
   * `Not_yet_shipped` on settlement, and sends the notification and email.
   * Calling `createPayment` as well would duplicate what the backend already
   * did. It is still required on the direct-bank rail, where nothing else
   * records the payment — see `makeDirectTransferApiCall`.
   */
  const handlePayxPaymentComplete = (paymentId: string) => {
    payxLog('payment complete — the backend advances the tracker order', {
      orderId: payxOrderId,
      paymentId,
    });
    setShowPayxModal(false);
    setPayxResponse(null);
    setOrderData(null);
    if (payxOrderId) setActiveOrderId(payxOrderId);
    refetch();
    refreshTrackerPaymentState();
  };

  // Get all tracker orders from API (excluding delivered orders)
  useEffect(() => {
    if (trackerOrdersData) {
      setHasFetchedTrackerOrders(true);
    }
    if (trackerOrdersData?.getTrackerOrdersBySellerId?.success && trackerOrdersData?.getTrackerOrdersBySellerId?.data) {
      const ordersData = trackerOrdersData.getTrackerOrdersBySellerId.data;
      // Handle both array and single object responses
      const orders = Array.isArray(ordersData) ? ordersData : [ordersData];

      if (orders.length > 0) {
        // Filter out delivered orders - only show non-delivered orders
        const nonDeliveredOrders = orders.filter((order: any) =>
          order.orderStatus &&
          order.orderStatus.toLowerCase() !== 'delivered'
        );

        // Store only non-delivered orders
        setTrackerOrders(nonDeliveredOrders);

        // Set the first non-delivered order as active for backward compatibility
        const activeOrder = nonDeliveredOrders.length > 0
          ? nonDeliveredOrders.find((order: any) =>
              order.orderStatus &&
              order.orderStatus.toLowerCase() !== 'cancelled'
            ) || nonDeliveredOrders[0]
          : null;

        if (activeOrder) {
          setActiveOrderId(activeOrder._id);
          const nextQuantity = activeOrder.totalTrackerQuantity || 100;
          setTrackerQuantity(nextQuantity);
          setTrackerQuantityInput(String(nextQuantity));
        }
      } else {
        setTrackerOrders([]);
      }
    }
  }, [trackerOrdersData]);

  const handleMarkAsDelivered = async (orderId: string) => {
    if (!orderId) {
      toast.error('No order ID provided');
      return;
    }

    const toastId = toast.loading('Marking order as delivered...');
    try {
      const { data } = await markTrackerOrderAsDelivered({
        variables: {
          orderId: orderId,
        },
      });

      if (data?.markTrackerOrderAsDelivered?.success) {
        toast.success(data?.markTrackerOrderAsDelivered?.message || 'Order marked as delivered successfully');
        // Refetch trackers to update the UI
        refetch();
        refetchTrackerOrders();
        refetchInventory();
      } else {
        toast.error(data?.markTrackerOrderAsDelivered?.message || 'Failed to mark order as delivered');
      }
      toast.dismiss(toastId);
    } catch (err: any) {
      console.error('Error marking order as delivered:', err);
      toast.error(err.message || 'Failed to mark order as delivered');
      toast.dismiss(toastId);
    }
  };

  const handleTrackNow = (trackingLink?: string) => {
    // Handle track now logic - open tracking link if available
    if (trackingLink) {
      window.open(trackingLink, '_blank');
    } else {
      toast.error('Tracking link not available');
    }
  };

  const handlePageChange = (selected: number) => {
    setCurrentPage(selected);
  };

  const columns: DynamicTableColumn<Tracker>[] = [
    {
      key: 'trackerId',
      header: 'TRACKER ID',
      render: (row) => (
        <span className={row.trackerId === '-' ? styles.emptyValue : ''}>{row.trackerId}</span>
      ),
    },
    {
      key: 'orderId',
      header: 'PO ID',
      render: (row) => (
        <span className={row.orderId === '-' ? styles.emptyValue : ''}>{row.orderId || '-'}</span>
      ),
    },
    {
      key: 'currentStatus',
      header: 'Current Status',
      render: (row) => (
        <span
          className={`${styles.statusBadge} ${
            row.currentStatus === 'Connected' ? styles.statusConnected : styles.statusNotConnected
          }`}
        >
          {row.currentStatus}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => (
        <div className={styles.actionCell}>
          {row.currentStatus === 'Connected' && row.orderId && row.orderId !== '-' ? (
            <Link href={`/app/active-order/${row.orderId}?PoType=Seller`} className={styles.trackLink}>
              Track Order
            </Link>
          ) : (
            <span className={styles.noAction}>-</span>
          )}
        </div>
      ),
    },
  ];

  if (!isPageReady) {
    const shimmer: React.CSSProperties = {
      background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
      backgroundSize: '200% 100%',
      animation: 'trackerManagerShimmer 1.4s ease-in-out infinite',
      borderRadius: '6px',
    };
    const block = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
      ...shimmer, width: w, height: h, ...extra,
    });
    return (
      <motion.section
        style={{ width: '100%', minHeight: 'calc(100vh - 140px)', padding: '5px', background: '#ffffff' }}
        variants={pageEnterVariants}
        initial="hidden"
        animate="visible"
      >
        <style>{`
          @keyframes trackerManagerShimmer {
            0%   { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
          @keyframes trackerManagerFadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
        <div style={{ margin: '0 auto', maxWidth: '1400px', display: 'flex', flexDirection: 'column', gap: '24px', padding: '20px' }}>
          {/* Order Banner skeleton */}
          <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: '12px', padding: '16px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', flex: 1 }}>
                <div style={block('120px', '20px')} />
                <div style={block('200px', '16px')} />
                <div style={block('80px', '16px')} />
                <div style={block('72px', '26px', { borderRadius: '6px' })} />
              </div>
            </div>
          </div>
          {/* Summary Section skeleton */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '24px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flex: 1, minWidth: 0 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ background: '#ffffff', border: '1px solid #e5e7eb', padding: '14px 24px', display: 'flex', flexDirection: 'column-reverse', flex: 1, minWidth: 150, gap: '10px', animation: `trackerManagerFadeIn 0.3s ease both`, animationDelay: `${i * 60}ms` }}>
                  <div style={block('110px', '18px')} />
                  <div style={block('64px', '36px', { borderRadius: '6px' })} />
                </div>
              ))}
            </div>
            <div style={{ background: '#ffffff', border: '1px solid #000', borderRadius: '12px', minWidth: 200, maxWidth: 250, display: 'flex', flexDirection: 'column' }}>
              <div style={{ padding: '7px 14px' }}>
                <div style={block('90px', '18px')} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderTop: '1px solid #d0d5dd' }}>
                <div style={block('32px', '32px', { borderRadius: '4px' })} />
                <div style={block('48px', '32px', { borderRadius: '4px' })} />
                <div style={block('32px', '32px', { borderRadius: '4px' })} />
                <div style={block('80px', '32px', { borderRadius: '10px' })} />
              </div>
            </div>
          </div>
          {/* Filter Toolbar skeleton */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={block('280px', '40px', { borderRadius: '8px', flex: '1', minWidth: '200px', maxWidth: '340px' })} />
            <div style={block('130px', '40px', { borderRadius: '8px' })} />
            <div style={block('150px', '40px', { borderRadius: '8px' })} />
          </div>
          {/* Table skeleton */}
          <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '12px', overflow: 'hidden' }}>
            <div style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              {[90, 50, 110, 60].map((w, i) => (
                <div key={i} style={{ padding: '16px' }}>
                  <div style={block(`${w}px`, '14px')} />
                </div>
              ))}
            </div>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', borderBottom: i < 7 ? '1px solid #e5e7eb' : 'none', animation: `trackerManagerFadeIn 0.3s ease both`, animationDelay: `${i * 40}ms` }}>
                <div style={{ padding: '16px' }}><div style={block('140px', '16px')} /></div>
                <div style={{ padding: '16px' }}><div style={block('100px', '16px')} /></div>
                <div style={{ padding: '16px' }}><div style={block('90px', '26px', { borderRadius: '6px' })} /></div>
                <div style={{ padding: '16px' }}><div style={block('80px', '16px')} /></div>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      className={styles.container}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.inner}>
        {/* Tracker Orders Banners */}
        {trackerOrdersLoading ? (
          <div className={styles.orderBanner}>
            <div className={styles.bannerContent}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', flex: 1 }}>
                <div className={styles.bannerSkeleton} style={{ width: '120px', height: '20px' }} />
                <div className={styles.bannerSkeleton} style={{ width: '200px', height: '16px' }} />
                <div className={styles.bannerSkeleton} style={{ width: '80px', height: '16px' }} />
                <div className={styles.bannerSkeleton} style={{ width: '72px', height: '26px', borderRadius: '6px' }} />
              </div>
            </div>
          </div>
        ) : hasFetchedTrackerOrders && trackerOrders.length > 0 ? (
          trackerOrders.map((order: any) => {
            const status = order.orderStatus?.toLowerCase();
            const statusLabel = order.orderStatus
              ? order.orderStatus
                  .replace(/_/g, ' ')
                  .toLowerCase()
                  .replace(/^\w/, (match: string) => match.toUpperCase())
              : '';
            const isDelivered = status === 'delivered';
            const isShipped = status === 'shipped';
            return (
              <div key={order._id} className={styles.orderBanner} style={{ marginBottom: '16px' }}>
                <div className={styles.bannerContent}>
                  <div className={styles.bannerLeft}>
                    <span className={styles.bannerLabel}>Tracker Order</span>
                    <span className={styles.orderId}>{order._id || 'N/A'}</span>
                    <span className={styles.trackerCount}>
                      {order.totalTrackerQuantity || 0} Trackers
                    </span>
                    {order.orderStatus && (
                      <span className={styles.shippedBadge}>
                        {statusLabel}
                      </span>
                    )}
                  </div>
                  {isShipped && (
                    <div className={styles.bannerActions}>
                      <button 
                        className={styles.markDeliveredBtn} 
                        onClick={() => handleMarkAsDelivered(order._id)}
                      >
                        Mark as Delivered
                      </button>
                      <button 
                        className={styles.trackNowBtn} 
                        onClick={() => handleTrackNow(order.trackingLink)}
                        disabled={!order.trackingLink}
                      >
                        Track Now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : hasFetchedTrackerOrders ? (
          <div className={styles.orderBanner}>
            <div className={styles.bannerContent}>
              <div className={styles.bannerLeft}>
                <span className={styles.bannerLabel}>No Tracker Orders</span>
                <span className={styles.orderId}>No orders found</span>
              </div>
            </div>
          </div>
        ) : null}

        {/* 1. Summary Cards — first in reveal hierarchy (primary data) */}
        <motion.div variants={pageChildVariants}>
        <div className={styles.summarySection}>
          <div className={styles.summaryCards}>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{connectedTrackers}</div>
              <div className={styles.cardLabel}>Connected Trackers</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{inStock}</div>
              <div className={styles.cardLabel}>In Stock</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.cardValue}>{pendingTrackers}</div>
              <div className={styles.cardLabel}>Trackers Purchased</div>
            </div>
          </div>
          <div className={styles.buySection}>
            <div className={styles.buySectionTitle}>Buy Trackers</div>
            <div className={styles.quantityControl}>
              <button
                className={styles.quantityBtn}
                onClick={() => handleQuantityChange(-1)}
                disabled={trackerQuantity <= 1}
              >
                -
              </button>
              <input
                type="number"
                className={styles.quantityValue}
                value={trackerQuantityInput}
                onChange={(e) => {
                  const rawValue = e.target.value;
                  setTrackerQuantityInput(rawValue);
                  if (rawValue.trim() === '') {
                    return;
                  }
                  const value = parseInt(rawValue, 10);
                  if (!isNaN(value) && value >= 1) {
                    setTrackerQuantity(value);
                  }
                }}
                onBlur={() => {
                  const value = parseInt(trackerQuantityInput, 10);
                  if (isNaN(value) || value < 1) {
                    setTrackerQuantity(1);
                    setTrackerQuantityInput('1');
                  }
                }}
                min={1}
              />
              <button className={styles.quantityBtn} onClick={() => handleQuantityChange(1)}>
                +
              </button>
            <button
              className={styles.payBtn}
              onClick={handlePay}
              disabled={payActionLoading}
            >
              {payActionLoading ? 'Checking...' : 'Pay'}
            </button>
            </div>
          </div>
        </div>
        </motion.div>

        {/* 2. Filter Toolbar — second in reveal hierarchy */}
        <motion.div variants={pageChildVariants}>
        <FilterToolbar
          searchConfig={{
            placeholder: 'Search by Order Name or ID',
            value: searchTerm,
            onChange: (value) => setSearchTerm(value),
          }}
          dropdowns={[
            {
              placeholder: 'All Status',
              value: statusFilter,
              options: STATUS_OPTIONS,
              onChange: (value) => setStatusFilter(String(value)),
              widthClassName: 'w-auto',
            },
            {
              placeholder: 'Sort By',
              value: sortBy,
              options: SORT_OPTIONS,
              onChange: (value) => setSortBy(String(value)),
              widthClassName: 'w-auto',
            },
          ]}
        />
        </motion.div>

        {/* 3. Tracker Table — third in reveal hierarchy with skeleton hydration */}
        <motion.div variants={pageChildVariants}>
        <div className={`${styles.tableWrapper} ${loading ? styles.tableLoading : styles.tableLoaded}`}>
          {loading ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>TRACKER ID</th>
                  <th>PO ID</th>
                  <th>Current Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: pageSize }).map((_, i) => (
                  <motion.tr
                    key={i}
                    className={styles.skeletonRow}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <td><div className={styles.skeletonCell} style={{ width: '140px' }} /></td>
                    <td><div className={styles.skeletonCell} style={{ width: '100px' }} /></td>
                    <td><div className={styles.skeletonCell} style={{ width: '90px', height: '26px', borderRadius: '6px' }} /></td>
                    <td><div className={styles.skeletonCell} style={{ width: '80px' }} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          ) : (
            <DynamicTable
              columns={columns}
              data={trackers}
              wrapperClassName={styles.tableInner}
              tableClassName={styles.table}
              emptyState={
                <tr className={styles.emptyRow}>
                  <td colSpan={columns.length} className={styles.emptyCell}>
                    No trackers found
                  </td>
                </tr>
              }
            />
          )}
        </div>

        {/* 4. Pagination — settles last */}
        <AnimatePresence>
          {!loading && totalItems > pageSize && (
            <motion.div
              key="tracker-pagination"
              className={styles.paginationWrapper}
              variants={paginationVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <CustomPaginationSeller
                totalItems={totalItems}
                currentPage={currentPage}
                pageSize={pageSize}
                onPageChange={handlePageChange}
              />
            </motion.div>
          )}
        </AnimatePresence>
        </motion.div>
      </div>

      {/* Onboarding incomplete prompt (verification gate) */}
      {showOnboardingAlert && (
        <AlertWarningModal
          variant={alertText.title === 'Add Bank Account' ? 'default' : 'kyc'}
          title={alertText.title}
          primaryCtaLabel={alertText.ctaLabel || 'Start'}
          handleAlert={() => {
            SetShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => SetShowOnboardingAlert(false)}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}

      {/* KYB verification modal (verification gate) */}
      {showKybModal && <AddressModal onClose={() => setShowKybModal(false)} />}

      {/* Confirm Tracker Bulk Modal */}
      {showConfirmModal && (
        <ConfirmTrackerBulk
          onClose={() => setShowConfirmModal(false)}
          quantity={trackerQuantity}
          handleConfirmPay={handleConfirmPay}
        />
      )}

      {/* PayX Payment Modal */}
      {showPayxModal && (
        <PayXPaymentModal
          payxResponse={payxResponse}
          onClose={() => {
            setShowPayxModal(false);
            setPayxOrderId(null);
            setPayxResponse(null);
            setOrderData(null);
          }}
          acceptOrder={handlePayxPaymentComplete}
        />
      )}

      {/* Direct Bank Modal */}
      {showDirectBankModal && orderData && (
        <DirectBankModal
          SellerDetail={null}
          onClose={() => {
            setShowDirectBankModal(false);
            setOrderData(null);
          }}
          onSubmit={makeDirectTransferApiCall}
          onPayx={handlePayxClick}
          onDirectPay={handleDirectPayReady}
          payLoading={payActionLoading}
          trackerCount={orderData.quantity}
          trackerCost={trackerBaseAmount}
          platformFeePercent={platformFeePercent}
          platformFeeAmount={platformFeeAmountValue}
          totalAmount={payxTotalAmount}
        />
      )}

      {/* Add-bank confirmation (direct rail, sender has no manual bank account) */}
      {showBankConfirmation && (
        <BankConfirmationModal
          content={
            paymentDetails?.direct?.message ||
            'Please add your bank account before making this payment.'
          }
          onClose={() => setShowBankConfirmation(false)}
          onProceed={handleConfirmBankAdd}
        />
      )}

      {/* Bank-add modal — re-run the readiness check so the cached
          paymentDetails snapshot picks up the newly added account. */}
      {showBankDetailModal && (
        <BankDetailsModal
          onClose={() => setShowBankDetailModal(false)}
          countriesList={countriesList}
          isAccountAdded={false}
          refetchUserDetails={() => {
            setShowBankDetailModal(false);
            handlePay();
          }}
        />
      )}

      {/* PayX not-linked prompt (payx rail) */}
      {showPayxLinkAlert && (
        <AlertWarningModal
          variant="default"
          title="Link PayX Account"
          textLine1={
            paymentDetails?.payx?.message ||
            'Your PayX account is not linked yet.'
          }
          textLine2="Would you like to link it now?"
          primaryCtaLabel="Yes"
          secondaryCtaLabel="No"
          handleAlert={handleConfirmPayxLink}
          handleClose={() => setShowPayxLinkAlert(false)}
        />
      )}

      {/* PayX linked but no primary bank account set on the sender side */}
      <PayxBankAccountRequiredModal
        open={showBankAccountRequired}
        panelName="Seller"
        onClose={() => setShowBankAccountRequired(false)}
      />

      {/* PayX login modal (self-contained: sign in + link) — re-run the
          readiness check once linked so the buy flow resumes. */}
      {showPayxLoginModal && (
        <PayXLoginModal
          handleClose={() => setShowPayxLoginModal(false)}
          handleSuccessPayXLogin={() => setShowPayxLoginModal(false)}
          handleSuccessLinkPayx={() => {
            setShowPayxLoginModal(false);
            handlePay();
          }}
        />
      )}
    </motion.section>
  );
};

export default TrackerManagerPage;

