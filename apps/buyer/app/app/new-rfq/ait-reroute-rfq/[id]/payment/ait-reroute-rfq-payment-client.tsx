'use client';
import { useQuery, useMutation } from '@apollo/client';
import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';
import { CenteredLoader } from 'apps/buyer/components';
import { NoResult } from 'apps/buyer/components/new-rfq/common/no-result';
import AitPaymentAddressCard, {
  AitPaymentBreakdownRow,
  RequestedDeliveryAddress,
} from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ait-payment-address-card';
import DirectPaymentSection from 'apps/buyer/components/direct-payment/DirectPaymentSection';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { GET_AIT_PURCHASE_FLOW } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { CREATE_DIRECT_PAYMENT, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { COMPLETE_AIT_PURCHASE_PAYMENT } from 'apps/buyer/graphql/mutation/secondary-market';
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
  } | null;
  finalPayment?: {
    status?: string | null;
    dueAt?: string | null;
    amount?: number | null;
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
  const [showPaymentMode, setShowPaymentMode] = useState(false);
  const [directOpen, setDirectOpen] = useState(false);
  const [payXOpen, setPayXOpen] = useState(false);
  const [, setSelectedAddress] = useState<RequestedDeliveryAddress | null>(null);
  const [, setTick] = useState(0);

  const { data, loading, error, refetch } = useQuery<GetAitPurchaseFlowResponse>(GET_AIT_PURCHASE_FLOW, {
    variables: { listingId },
    fetchPolicy: 'cache-and-network',
    skip: !listingId,
  });

  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [completeAitPurchasePayment] = useMutation(COMPLETE_AIT_PURCHASE_PAYMENT);

  const { data: platformFeeData, loading: platformFeeLoading } = useQuery(GET_PLATFORM_FEE);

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

  const handleDirectTransfer = async (uploadData: { transactionId: string; receiptUrl: string }) => {
    const toastId = toast.loading('Processing payment...');
    const userId = Cookies.get('userId') || '';
    const paymentAmount = Number(item?.finalPayment?.amount || 0);
    const buyer1 = item?.buyer1Details;
    const recipientId = buyer1?.id || item?.buyerId || userId;
    const recipientName = buyer1?.fullName || buyer1?.businessName || item?.buyerName || '';
    const recipientEmail = 'vani@yopmail.com';

    try {
      const { data: paymentData } = await createPayment({
        variables: {
          input: {
            paymentBy: 'AIT_FINAL_PAYMENT',
            accountId: userId,
            amount: paymentAmount.toFixed(2),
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
        return;
      }

      const { data: finalResponse } = await completeAitPurchasePayment({
        variables: {
          input: { listingId, paymentId: paymentData.createPayment.paymentId },
        },
      });

      if (!finalResponse?.completeAitPurchasePayment?.success) {
        toast.error(finalResponse?.completeAitPurchasePayment?.message || 'Failed to complete payment', { id: toastId });
        return;
      }

      toast.success(finalResponse?.completeAitPurchasePayment?.message || 'Payment completed successfully', { id: toastId });
      setDirectOpen(false);
      setTimeout(() => router.push(`/app/new-rfq/ait-reroute-rfq/${listingId}`), 1200);
    } catch (err: any) {
      toast.error(err.message || 'An error occurred', { id: toastId });
    }
  };

  const response = data?.getAitPurchaseFlow;
  const item = response?.data;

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

  const currency = item.freightAdjustment?.currency || 'USD';

  // Find Platform Fee percentage from the fees array
  const platformFeeDataArray = platformFeeData?.getPlatFormFee?.data || [];
  const platformFeeItem = platformFeeDataArray.find((fee: { feeType: string; feeValue: number }) => fee.feeType === 'Platform Fee');
  const platformFeePercent = platformFeeItem?.feeValue ?? 0;
  const calculatedPlatformFee = platformFeeLoading ? null : (item.shipmentValue ?? 0) * (platformFeePercent / 100);
  const platformFeeText = platformFeeLoading ? 'Loading...' : ((calculatedPlatformFee ?? 0) > 0 ? formatCurrency(calculatedPlatformFee ?? 0, currency) : FALLBACK_VALUE);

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
    { label: 'Intent Fee Paid (Credited)', value: formatCreditCurrency(item.intentFee?.amount, currency), tone: 'credit' },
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

  const totalAmount = Number(item.finalPayment?.amount || 0);
  const paymentWindow = formatPaymentWindow(item.finalPayment?.dueAt);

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
            totalValueText={formatCurrency(item.finalPayment?.amount, currency)}
            totalLabel="Total to Pay Now"
            deliveryAddresses={deliveryAddresses}
            defaultDistanceMiles={item.rerouteDistanceMiles ?? null}
            maxAllowedRerouteMiles={item.maxAllowedRerouteMiles ?? null}
            allowAddAddress={false}
            autoSelectFirstAddress={false}
            showDistanceNotice
            showContinueButton
            continueLabel="Continue to Payment"
            onAddressSelect={setSelectedAddress}
            onContinue={handleContinue}
          />
        </div>

        {showPaymentMode && (
          <div className={styles.paymentWrapper}>
            <DirectPaymentSection
              payCtaLabel={`Pay ${formatCurrency(totalAmount)}`}
              country={getUserCountry()}
              onPayClick={(paymentMode) => {
                if (paymentMode === 'bank') {
                  setDirectOpen(true);
                } else {
                  // PayX - open PayX modal (not receipt modal)
                  setPayXOpen(true);
                }
              }}
            />
          </div>
        )}
      </div>

      {directOpen && (
        <UploadReceiptModal
          onClose={() => setDirectOpen(false)}
          onSubmit={handleDirectTransfer}
        />
      )}

      {payXOpen && (
        <PayXPaymentModal
          onClose={() => setPayXOpen(false)}
          acceptOrder={(transactionId: string) => {
            setPayXOpen(false);
            toast.success('Payment initiated via PayX');
          }}
        />
      )}
    </section>
  );
};

export default AitRerouteRfqPaymentClient;
