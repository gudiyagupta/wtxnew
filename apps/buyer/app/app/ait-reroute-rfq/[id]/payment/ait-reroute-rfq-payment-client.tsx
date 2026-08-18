'use client';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Cookies from 'js-cookie';
import moment from 'moment';
import toast from 'react-hot-toast';
import { PayxBankAccountRequiredModal } from '@wtx/shared/ui';
import { CenteredLoader } from 'apps/buyer/components';
import { NoResult } from 'apps/buyer/components/new-rfq/common/no-result';
import AitPaymentAddressCard, {
  AitPaymentBreakdownRow,
  RequestedDeliveryAddress,
} from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ait-payment-address-card';
import DirectPaymentSection from 'apps/buyer/components/direct-payment/DirectPaymentSection';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import AlertWarningModal from 'apps/buyer/components/modal/AlertWarningModal';
import PayXLoginModal from 'apps/buyer/components/modal/PayXLoginModal';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import BankDetailsModal from 'apps/buyer/components/modal/BankDetailModal';
import { GET_AIT_PURCHASE_FLOW, FETCH_PAYMENT_DETAILS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { LOGIN_PAYX_USER, VERIFY_PAYX_TOKEN } from 'apps/buyer/graphql/mutation/payx';
import { CREATE_DIRECT_PAYMENT, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { COMPLETE_AIT_PURCHASE_PAYMENT } from 'apps/buyer/graphql/mutation/secondary-market';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  bindPayxListeners,
  emitOrderCreate,
  PayxEventHandlers,
} from 'apps/buyer/utils/SocketData';
import { buildPayxExtraBody } from 'apps/buyer/utils/functions';
import {
  buildAitPaymentAmounts,
  formatAitCurrency,
  resolveAitFinalAmounts,
  resolvePlatformFeePercent,
  toAmountString,
} from 'apps/buyer/utils/ait-payment';
import { usePayxPaymentState } from 'apps/buyer/hooks/usePayxPaymentState';
import styles from './page.module.css';

interface Address {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
  latitude?: string | null;
  longitude?: string | null;
}

interface AitPurchaseFlowData {
  listingId?: string | null;
  orderId?: string | null;
  requestId?: string | null;
  productName?: string | null;
  productType?: string | null;
  purchaseTypeLabel?: string | null;
  headcount?: number | null;
  buyerId?: string | null;
  buyerName?: string | null;
  requestedAt?: string | null;
  requestedDeliveryAddress?: Address | null;
  originalDeliveryAddress?: Address | null;
  rerouteDistanceMiles?: number | null;
  maxAllowedRerouteMiles?: number | null;
  shipmentValue?: number | null;
  expiryDate?: string | null;
  expiresIn?: string | number | null;
  freightAdjustment?: {
    approvedAmount?: number | null;
    baseFreightQuote?: number | null;
    currency?: string | null;
  } | null;
  intentFee?: {
    amount?: number | null;
    status?: string | null;
    paidAt?: string | null;
  } | null;
  finalPayment?: {
    status?: string | null;
    dueAt?: string | null;
    paidAt?: string | null;
    amount?: number | null;
    grossAmount?: number | null;
    intentFeeApplied?: number | null;
  } | null;
  buyer1Details?: {
    id?: string | null;
    businessName?: string | null;
    fullName?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
}

interface GetAitPurchaseFlowResponse {
  getAitPurchaseFlow?: {
    success?: boolean;
    message?: string;
    data?: AitPurchaseFlowData | null;
  };
}

interface AitRerouteRfqPaymentClientProps {
  listingId: string;
}

const FALLBACK_VALUE = '-';
const DEFAULT_DESCRIPTION =
  'Take over a confirmed Livestock In-Transit order available on the secondary marketplace. Includes verified route tracking and health docs.';

const removeUnderscore = (value?: string | null): string => {
  const text = (value || '').trim();
  if (!text) return FALLBACK_VALUE;
  return text.replace(/_/g, ' ');
};

const formatCurrency = (value?: number | null, currency = 'USD'): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return FALLBACK_VALUE;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

const formatCreditCurrency = (value?: number | null, currency = 'USD'): string => {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return FALLBACK_VALUE;
  }
  return `-${formatCurrency(Math.abs(value), currency)}`;
};

const formatPaymentWindow = (dueAt?: string | null): { text: string; isExpired: boolean; isUrgent: boolean } => {
  if (!dueAt) return { text: FALLBACK_VALUE, isExpired: false, isUrgent: false };

  const dueTime = new Date(dueAt).getTime();
  if (Number.isNaN(dueTime)) return { text: FALLBACK_VALUE, isExpired: false, isUrgent: false };

  const now = Date.now();
  const remainingMs = dueTime - now;

  if (remainingMs <= 0) {
    return { text: 'Expired', isExpired: true, isUrgent: true };
  }

  const remainingSeconds = Math.floor(remainingMs / 1000);
  const h = Math.floor(remainingSeconds / 3600);
  const m = Math.floor((remainingSeconds % 3600) / 60);
  const s = remainingSeconds % 60;

  const text = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const isUrgent = remainingSeconds < 10 * 60; // Less than 10 minutes

  return { text, isExpired: false, isUrgent };
};

const getUserCountry = (): string | null => {
  if (typeof window !== 'undefined') {
    const profile = window.localStorage.getItem('profile') || '';
    if (profile) {
      try {
        return JSON.parse(profile)?.country || null;
      } catch {
        return null;
      }
    }
  }
  return null;
};

const AitRerouteRfqPaymentClient = ({ listingId }: AitRerouteRfqPaymentClientProps) => {
  const router = useRouter();
  const pathName = usePathname();
  useSocketHook(pathName);
  const [showPaymentMode, setShowPaymentMode] = useState(false);
  const [directOpen, setDirectOpen] = useState(false);
  const [payXOpen, setPayXOpen] = useState(false);
  // Direct: no manual bank account -> BankConfirmationModal -> BankDetailsModal.
  const [showBankConfirmation, setShowBankConfirmation] = useState(false);
  const [showBankDetailModal, setShowBankDetailModal] = useState(false);
  const [countriesList, setCountriesList] = useState<any[]>([]);
  // PayX not-linked prompt (Yes/No) -> PayX login modal (mirrors the submit-quotation Pay flow).
  const [showPayxNotLinkedAlert, setShowPayxNotLinkedAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  const [payxLoginLoading, setPayxLoginLoading] = useState(false);
  const [payLoading, setPayLoading] = useState(false);
  const [transferLoader, setTransferLoader] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  const [, setSelectedAddress] = useState<RequestedDeliveryAddress | null>(null);
  const [, setTick] = useState(0);

  const [payxResponse, setPayxResponse] = useState<any>([]);
  const [payxPaymentLive, setPayxPaymentLive] = useState(false);
  const payxEmittedRef = useRef(false);
  const settledRef = useRef(false);

  const { data, loading, error, refetch } = useQuery<GetAitPurchaseFlowResponse>(GET_AIT_PURCHASE_FLOW, {
    variables: { listingId },
    fetchPolicy: 'cache-and-network',
    skip: !listingId,
  });

  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [completeAitPurchasePayment] = useMutation(COMPLETE_AIT_PURCHASE_PAYMENT);

  // PayX sign-in + link (used by the "link PayX" prompt on the Pay flow).
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' },
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);
  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });

  const { data: platformFeeData, loading: platformFeeLoading } = useQuery(GET_PLATFORM_FEE);

  const item = data?.getAitPurchaseFlow?.data;

  const {
    phase: payxPhase,
    refresh: refreshPaymentState,
    isRefreshing: payxRefreshing,
  } = usePayxPaymentState({
    paymentKey: listingId,
    refetchDetail: refetch,
    enabled: Boolean(listingId),
  });

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (directOpen === false) {
      refetch();
    }
  }, [directOpen, refetch]);

  const handleContinue = useCallback(() => setShowPaymentMode(true), []);

  const goToPaidDestination = useCallback(() => {
    const orderNavId = (item?.orderId || '').trim();
    router.push(
      orderNavId
        ? `/app/active-order/${orderNavId}?PoType=Seller`
        : `/app/ait-reroute-rfq/${listingId}`
    );
  }, [item?.orderId, listingId, router]);

  const showFinalPaymentAccepted = useCallback(
    (message?: string | null) => {
      if (settledRef.current) return;
      settledRef.current = true;
      toast.dismiss();
      setPayXOpen(false);
      setPayxResponse([]);
      setPayxPaymentLive(false);
      setTransferLoader(false);
      toast.success(message || 'Payment complete. The order has been transferred to you.');
      refreshPaymentState();
      setTimeout(goToPaidDestination, 1500);
    },
    [goToPaidDestination, refreshPaymentState]
  );

  const handleDirectTransfer = async (uploadData: { transactionId: string; receiptUrl: string }) => {
    const toastId = toast.loading('Processing payment...');
    const userId = Cookies.get('userId') || '';
    const buyer1 = item?.buyer1Details;
    const recipientId = buyer1?.id || item?.buyerId || userId;
    const recipientName = buyer1?.fullName || buyer1?.businessName || item?.buyerName || '';
    const recipientEmail = 'vani@yopmail.com';

    setTransferLoader(true);
    try {
      const { data: paymentData } = await createPayment({
        variables: {
          input: {
            paymentBy: 'AIT_FINAL_PAYMENT',
            accountId: userId,
            amount: toAmountString(paymentAmounts.chargeAmount),
            receipientType: 'BUYER',
            receipientEmail: recipientEmail,
            receipientName: recipientName,
            receipientId: recipientId,
            image: uploadData.receiptUrl,
            referenceId: uploadData.transactionId,
          },
        },
      });

      if (!paymentData?.createPayment?.success) {
        toast.error(paymentData?.createPayment?.message || 'Payment submission failed', { id: toastId });
        setTransferLoader(false);
        return;
      }

      const { data: finalResponse } = await completeAitPurchasePayment({
        variables: {
          input: { listingId, paymentId: paymentData.createPayment.paymentId },
        },
      });

      if (!finalResponse?.completeAitPurchasePayment?.success) {
        toast.error(finalResponse?.completeAitPurchasePayment?.message || 'Failed to complete payment', { id: toastId });
        setTransferLoader(false);
        return;
      }

      toast.success(finalResponse?.completeAitPurchasePayment?.message || 'Payment completed successfully', { id: toastId });
      setDirectOpen(false);
      setTransferLoader(false);
      settledRef.current = true;
      refreshPaymentState();
      setTimeout(goToPaidDestination, 1200);
    } catch (err: any) {
      toast.error(err.message || 'An error occurred', { id: toastId });
      setTransferLoader(false);
    }
  };

  // Pre-payment readiness check for the selected rail. Direct and PayX both run
  // it, so a buyer is never dropped into a payment dialog they cannot finish.
  const runFetchPaymentDetails = async () => {
    const senderId = Cookies.get('userId') || '';
    const flow = data?.getAitPurchaseFlow?.data;
    const receiverId = flow?.buyer1Details?.id || flow?.buyerId || '';
    try {
      const { data: details } = await fetchPaymentDetails({
        variables: {
          input: {
            senderId,
            senderUserType: 'BUYER',
            receiverId,
            receiverUserType: 'BUYER',
          },
        },
      });
      const paymentInfo = details?.fetchPaymentDetails || null;
      setPaymentDetails(paymentInfo);
      return paymentInfo;
    } catch (err) {
      console.error('[fetchPaymentDetails] ait buyer error', err);
      return null;
    }
  };

  // Countries list for the bank-add modal (opened from the "add bank" prompt).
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
      .catch(() => setCountriesList([]));
  }, []);

  const handlePayClick = async (paymentMode: 'bank' | 'payx') => {
    if (payLoading) return;

    if (payxPhase === 'PROCESSING') {
      toast.error(
        'A payment for this request is already being processed. Give it a moment, then refresh.'
      );
      refreshPaymentState();
      return;
    }
    if (payxPhase === 'ORDER_CREATED' || finalPaymentSettled) {
      toast.error('This payment has already been completed.');
      refreshPaymentState();
      return;
    }
    if (paymentWindow.isExpired) {
      toast.error('The payment window for this request has expired.');
      return;
    }

    setPayLoading(true);
    try {
      const details = await runFetchPaymentDetails();

      if (paymentMode === 'bank') {
        const direct = details?.direct;
        // No manual bank account for the buyer -> prompt to add one. Without
        // this the buyer uploaded a receipt against an account that does not
        // exist and the payment failed after the fact.
        if (direct?.isSenderManual === false) {
          setShowBankConfirmation(true);
          return;
        }
        if (direct?.message) {
          toast.error(direct.message);
          return;
        }
        setDirectOpen(true);
        return;
      }

      const payx = details?.payx;
      // Buyer's PayX account is not linked -> prompt to link it.
      if (payx?.isSenderPayxLinked === false) {
        setShowPayxNotLinkedAlert(true);
        return;
      }
      // Linked, but no primary bank account on the sender side -> show the
      // how-to-add-a-bank-account steps instead of a toast.
      if (payx?.isSenderPrimaryAccount !== true) {
        setShowBankAccountRequired(true);
        return;
      }
      if (payx?.message) {
        toast.error(payx.message);
        return;
      }
      setPayXOpen(true);
    } finally {
      setPayLoading(false);
    }
  };

  // Sign in to PayX and link the account (used from the "link PayX" prompt).
  const handleLinkPayxAccount = async (values: any) => {
    const wtxUserId = Cookies.get('userId') || '';
    const wtxJwtToken = Cookies.get('accessToken') || '';
    if (!wtxUserId) {
      toast.error('Unable to link PayX account');
      return;
    }
    setPayxLoginLoading(true);
    try {
      const { data: loginData } = await SignIn({
        variables: {
          input: {
            email: values?.email,
            password: values?.password,
            grantType: 'PASSWORD',
            platformType: 'wtx',
            wtxUserId,
            wtxJwtToken,
          },
        },
      });

      if (loginData?.signIn?.status === 'success') {
        const linkResponse = await verifyAndLinkPayxAccount({
          variables: {
            input: {
              email: values?.email,
              token: loginData?.signIn?.token,
              refreshAccessToken: loginData?.signIn?.refreshToken,
              tokenExpiredIn: loginData?.signIn?.tokenExpiredIn,
              refreshTokenExpiresIn: loginData?.signIn?.refreshTokenExpiresIn,
            },
          },
        });

        if (linkResponse?.data?.verifyAndLinkPayxAccount?.success) {
          toast.success(linkResponse?.data?.verifyAndLinkPayxAccount?.message);
          setShowPayxLoginModal(false);
        } else {
          toast.error(linkResponse?.data?.verifyAndLinkPayxAccount?.message);
        }
      } else {
        toast.error(loginData?.signIn?.message);
      }
    } catch (err: any) {
      console.error('[PayX link] ait buyer error', err);
      toast.error(err?.message || 'Error signing in to PayX');
    } finally {
      setPayxLoginLoading(false);
    }
  };

  const currency = item?.freightAdjustment?.currency || 'USD';

  const finalAmounts = resolveAitFinalAmounts(item?.finalPayment, item?.intentFee);
  const platformFeePercent = resolvePlatformFeePercent(
    platformFeeData?.getPlatFormFee?.data
  );
  const paymentAmounts = buildAitPaymentAmounts({
    principal: finalAmounts.netOwed,
    feeBase: item?.shipmentValue,
    platformFeePercent,
  });

  const finalPaymentSettled =
    Boolean(item?.finalPayment?.paidAt) ||
    String(item?.finalPayment?.status ?? '').trim().toUpperCase() === 'PAID';

  const paymentComplete = payxPhase === 'ORDER_CREATED' || finalPaymentSettled;
  const paymentInFlight =
    paymentComplete ||
    payxPhase === 'PROCESSING' ||
    payxPaymentLive ||
    transferLoader;

  const paymentWindow = formatPaymentWindow(item?.finalPayment?.dueAt);

  const PayxExtraBody = buildPayxExtraBody(
    Cookies.get('PayxId') || '',
    item?.buyer1Details?.id || item?.buyerId,
    item?.buyer1Details?.fullName ||
      item?.buyer1Details?.businessName ||
      item?.buyerName ||
      '',
    'BUYER',
    'AIT_FINAL_PAYMENT',
    'BUYER',
    Cookies.get('userId') || '',
    toAmountString(paymentAmounts.chargeAmount),
    toAmountString(paymentAmounts.principal),
    toAmountString(paymentAmounts.platformFee),
    item?.buyer1Details?.email || ''
  );

  const payxKeys = useMemo(
    () => ({ rfqId: '', orderId: listingId }),
    [listingId]
  );

  const payxHandlers: PayxEventHandlers = useMemo(
    () => ({
      onPending: () => setPayxPaymentLive(true),
      onTerminal: ({ kind, reason }) => {
        setPayxPaymentLive(false);
        setPayXOpen(false);
        setPayxResponse([]);
        setTransferLoader(false);
        toast.error(
          kind === 'expired'
            ? 'The payment request expired. You can start it again.'
            : kind === 'cancelled'
              ? 'The payment request was cancelled.'
              : reason || 'The payment was declined in your PayX app.'
        );
        refreshPaymentState();
      },
      onAccepted: (payload: any) => {
        if (payload?.accepted === false) {
          setPayXOpen(false);
          setPayxPaymentLive(false);
          setTransferLoader(false);
          toast.error(
            String(payload?.error ?? '') || 'The purchase could not be completed.'
          );
          refreshPaymentState();
          return;
        }
        showFinalPaymentAccepted();
      },
      onError: (payload: any) => {
        const message = payload?.message || payload?.error;
        if (message) toast.error(String(message));
      },
    }),
    [refreshPaymentState, showFinalPaymentAccepted]
  );

  useEffect(() => {
    return bindPayxListeners(socket, payxKeys, setPayxResponse, payxHandlers);
  }, [socket, payxKeys, payxHandlers]);

  useEffect(() => {
    if (!payXOpen || !item) {
      payxEmittedRef.current = false;
      return;
    }
    if (payxEmittedRef.current) return;
    payxEmittedRef.current = true;

    emitOrderCreate(socket, {
      ...payxKeys,
      amount: toAmountString(paymentAmounts.chargeAmount),
      createdAt: moment(item?.requestedAt)
        .local()
        .format('YYYY-MM-DD[T]HH:mm:ss.SSSSSS')
        .toString(),
      extraParams: PayxExtraBody,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, payXOpen, item, payxKeys]);

  const response = data?.getAitPurchaseFlow;

  if (loading && !item) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}><CenteredLoader /></div>
      </section>
    );
  }

  if (error || !response || response.success === false || !item) {
    return (
      <section className={styles.container}>
        <div className={styles.inner}>
          <NoResult title={response?.message || 'Unable to load AIT payment details'} />
        </div>
      </section>
    );
  }

  const platformFeeText = platformFeeLoading
    ? 'Loading...'
    : formatAitCurrency(paymentAmounts.platformFee, currency);

  const breakdownRows: AitPaymentBreakdownRow[] = [
    { label: 'Shipment Value', value: formatCurrency(item.shipmentValue, currency) },
    {
      label: 'GoX Freight Adjustment',
      value: formatCurrency(
        item.freightAdjustment?.approvedAmount ?? item.freightAdjustment?.baseFreightQuote,
        currency
      ),
    },
    { label: `Platform Fee (${platformFeePercent}%)`, value: platformFeeText },
    {
      label: 'Intent Fee Paid (Credited)',
      value: `-${formatAitCurrency(Math.abs(finalAmounts.intentFeeCredited), currency)}`,
      tone: 'credit',
    },
  ];

  const headcountText =
    item.headcount == null ? FALLBACK_VALUE : `${item.headcount} Animals`;

  // Only show requestedDeliveryAddress, pre-selected by default
  const deliveryAddresses: RequestedDeliveryAddress[] = [];
  const requested = item.requestedDeliveryAddress;

  if (requested) {
    deliveryAddresses.push({
      addressLine1: requested.addressLine1 || null,
      addressLine2: requested.addressLine2 || null,
      city: requested.city || null,
      state: requested.state || null,
      country: requested.country || null,
      zipCode: requested.zipCode || null,
      latitude: requested.latitude || null,
      longitude: requested.longitude || null,
    });
  }

  const totalToPayText = platformFeeLoading
    ? 'Loading...'
    : formatAitCurrency(paymentAmounts.chargeAmount, currency);

  const renderPaymentModeSection = () =>
    paymentComplete ? (
      <div
        className="d-flex align-items-center gap-3 p-3"
        style={{
          border: '1px solid #cdebd6',
          background: '#eefaf1',
          borderRadius: '12px',
        }}
      >
        <div className="text-start">
          <div style={{ fontWeight: 500 }}>Payment complete</div>
          <div style={{ fontSize: '14px' }}>
            This reroute request has been paid for. The order transfer is being
            finalised.
          </div>
        </div>
      </div>
    ) : paymentInFlight ? (
      <div
        className="d-flex align-items-center gap-3 p-3"
        style={{
          border: '1px solid #d9e6ff',
          background: '#eef5ff',
          borderRadius: '12px',
        }}
      >
        <div
          className="spinner-border spinner-border-sm text-primary"
          role="status"
          aria-hidden="true"
        />
        <div className="text-start">
          <div style={{ fontWeight: 500 }}>Payment in progress</div>
          <div style={{ fontSize: '14px' }}>
            Complete the request in your PayX app. This page updates on its own.
          </div>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm ms-auto"
          onClick={() => refreshPaymentState()}
          disabled={payxRefreshing}
        >
          {payxRefreshing ? 'Checking…' : 'Check again'}
        </button>
      </div>
    ) : (
      <DirectPaymentSection
        payCtaLabel={`Pay ${formatAitCurrency(paymentAmounts.chargeAmount, currency)}`}
        country={getUserCountry()}
        disabled={platformFeeLoading || paymentWindow.isExpired}
        loading={payLoading || transferLoader}
        payxBreakdown={[
          {
            label: 'Amount Due (Intent Fee Credited)',
            value: formatAitCurrency(paymentAmounts.principal, currency),
          },
          {
            label: `Platform Fee (${platformFeePercent}%)`,
            value: formatAitCurrency(paymentAmounts.platformFee, currency),
          },
          {
            label: 'Total to Pay',
            value: formatAitCurrency(paymentAmounts.chargeAmount, currency),
            isTotal: true,
          },
        ]}
        onPayClick={handlePayClick}
      />
    );

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <h1 className={styles.title}>
          RFQ Details Page -&gt; Reroute Accepted: Final Escrow Payment
        </h1>

        <div className={styles.subCard}>
          <div className={styles.subHeader}>
            <h2 className={styles.subTitle}>
              {`${removeUnderscore(item.productName)} (${removeUnderscore(item.purchaseTypeLabel)})`}
            </h2>
            <div className={styles.chipRow}>
              <span className={styles.chip}>Category: {removeUnderscore(item.productType)}</span>
              <span className={styles.chip}>For GoX</span>
            </div>
          </div>

          <AitPaymentAddressCard
            mode="FINAL_ESCROW"
            description={DEFAULT_DESCRIPTION}
            headcountText={headcountText}
            expiresInText={paymentWindow.isExpired ? 'Expired' : paymentWindow.text}
            paymentWindowText={paymentWindow.text}
            paymentWindowUrgent={paymentWindow.isUrgent}
            paymentWindowExpired={paymentWindow.isExpired}
            breakdownTitle="Final Payment Breakdown"
            breakdownRows={breakdownRows}
            totalValueText={totalToPayText}
            totalLabel="Total to Pay Now"
            deliveryAddresses={deliveryAddresses}
            defaultDistanceMiles={item.rerouteDistanceMiles ?? null}
            maxAllowedRerouteMiles={item.maxAllowedRerouteMiles ?? null}
            allowAddAddress={false}
            autoSelectFirstAddress={false}
            showDistanceNotice
            showContinueButton={!paymentComplete}
            continueLabel="Continue to Payment"
            continueDisabled={platformFeeLoading}
            onAddressSelect={setSelectedAddress}
            onContinue={handleContinue}
          />
        </div>

        {(showPaymentMode || paymentInFlight) && (
          <div className={styles.paymentWrapper}>{renderPaymentModeSection()}</div>
        )}
      </div>

      {directOpen && (
        <UploadReceiptModal
          onClose={() => setDirectOpen(false)}
          onSubmit={handleDirectTransfer}
        />
      )}

      {/* Direct rail: no manual bank account -> add one */}
      {showBankConfirmation && (
        <BankConfirmationModal
          content={
            paymentDetails?.direct?.message ||
            'Please add your bank account before making a payment.'
          }
          onClose={() => setShowBankConfirmation(false)}
          onProceed={() => {
            setShowBankConfirmation(false);
            setShowBankDetailModal(true);
          }}
        />
      )}
      {/* Re-run the readiness check on save so the cached paymentDetails
          snapshot picks up the newly added account. */}
      {showBankDetailModal && (
        <BankDetailsModal
          onClose={() => setShowBankDetailModal(false)}
          countriesList={countriesList}
          isAccountAdded={paymentDetails?.direct?.isSenderManual ?? false}
          refetchUserDetails={() => {
            setShowBankDetailModal(false);
            runFetchPaymentDetails();
          }}
        />
      )}

      {showPayxNotLinkedAlert && (
        <AlertWarningModal
          textLine1={
            paymentDetails?.payx?.message ||
            "Your PayX account isn't linked yet."
          }
          textLine2="Would you like to link it now?"
          handleAlert={() => {
            setShowPayxNotLinkedAlert(false);
            setShowPayxLoginModal(true);
          }}
          handleClose={() => setShowPayxNotLinkedAlert(false)}
        />
      )}

      {/* PayX linked but no primary bank account set on the sender side */}
      <PayxBankAccountRequiredModal
        open={showBankAccountRequired}
        panelName="Buyer"
        onClose={() => setShowBankAccountRequired(false)}
      />

      {showPayxLoginModal && (
        <PayXLoginModal
          handleClose={() => setShowPayxLoginModal(false)}
          handleSuccess={handleLinkPayxAccount}
          payxloading={payxLoginLoading}
        />
      )}

      {payXOpen && (
        <PayXPaymentModal
          payxResponse={payxResponse}
          onClose={() => {
            setPayXOpen(false);
            setPayxResponse([]);
            refreshPaymentState();
          }}
          acceptOrder={() => {
            setPayXOpen(false);
            refreshPaymentState();
          }}
          onTimeout={() => {
            setPayXOpen(false);
            setPayxResponse([]);
            refreshPaymentState();
          }}
          onRefreshStatus={() => refreshPaymentState()}
          isRefreshing={payxRefreshing}
        />
      )}
    </section>
  );
};

export default AitRerouteRfqPaymentClient;
