'use client';

import { useRouter, useParams, usePathname } from 'next/navigation';
import { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_DETAIL } from 'apps/buyer/graphql/queries';
import { CREATE_DIRECT_PAYMENT, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import {
  GET_MY_ADDRESSES,
  GET_AIT_PURCHASE_PREVIEW_BY_COORDINATES,
  FETCH_PAYMENT_DETAILS,
  GET_CURRENT_ORDER_STATUS_BY_ORDER_ID,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { LOGIN_PAYX_USER, VERIFY_PAYX_TOKEN } from 'apps/buyer/graphql/mutation/payx';
import { DistanceOverride } from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ait-payment-address-card';
import { CONFIRM_SECONDARY_ORDER, SUBMIT_AIT_INTENT_FEE } from 'apps/buyer/graphql/mutation/secondary-market';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import { Breadcrumb } from '../../../../../components/breadcrumb';
import { PageHeader } from '@wtx/shared/ui';
import DirectBankModal from 'apps/buyer/components/modal/Direct-bank-Modal ';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import MovingCard from 'apps/buyer/app/(todo)/nft-minting/page';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import BankDetailsModal from 'apps/buyer/components/modal/BankDetailModal';
import AlertWarningModal from 'apps/buyer/components/modal/AlertWarningModal';
import PayXLoginModal from 'apps/buyer/components/modal/PayXLoginModal';
import { PayxBankAccountRequiredModal } from '@wtx/shared/ui';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { ChevronDown } from 'lucide-react';
import styles from './checkout.module.css';
import LivestockIntentCheckout from './LivestockIntentCheckout';
import DirectPaymentSection from 'apps/buyer/components/direct-payment/DirectPaymentSection';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import moment from 'moment';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { PayxSocketListeners } from 'apps/buyer/utils/SocketData';
import { buildPayxExtraBody } from 'apps/buyer/utils/functions';

type RequestedDeliveryAddress = {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  latitude: string | null;
  longitude: string | null;
};

type DeliveryAddressSource = {
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  zipCode?: string | null;
  postalCode?: string | null;
  pincode?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
};

export default function CheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const pathName = usePathname();
  const id = params?.id as string;
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);
  const [DirectOpen, setDirectOpen] = useState(false);
  const [PayXOpen, setPayXOpen] = useState(false);
  const [sendAmount, setSendAmount] = useState<string>('');
  const [platformAmount, setPlatformAmount] = useState<string>('');
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showLivestockPaymentMode, setShowLivestockPaymentMode] = useState(false);
  const [paymentDetails, setPaymentDetails] = useState<any>(null);
  // Pay button loading while the pre-payment readiness check is in flight.
  const [payLoading, setPayLoading] = useState(false);
  // Direct rail: "add bank account" prompt -> bank-add modal.
  const [showBankConfirmation, setShoBankConfimation] = useState(false);
  const [showBankDetailModal, setShowBankDetailModal] = useState(false);
  const [countriesList, setCountriesList] = useState<any[]>([]);
  // PayX not-linked prompt (Yes/No) -> PayX login modal.
  const [showPayxNotLinkedAlert, setShowPayxNotLinkedAlert] = useState(false);
  const [showBankAccountRequired, setShowBankAccountRequired] = useState(false);
  const [showPayxLoginModal, setShowPayxLoginModal] = useState(false);
  const [payxLoginLoading, setPayxLoginLoading] = useState(false);
  // Direct/PayX transfer in flight -> Pay button loading + processing animation.
  const [transferLoader, setTranferLoader] = useState(false);
  const [isComponentVisible, setIsComponentVisible] = useState(false);
  // MovingCard animation state. While the payment is in flight the card floats
  // blurred (isCardMove); once the order is confirmed `apiSuccess` starts the
  // flip -> reveal -> countdown sequence, which redirects to /app/active-order.
  const [PoIDData, setPoIdData] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [isCardMove, setCardMove] = useState(true);
  const [showNFTCard, setShowNFTCard] = useState(false);
  const [apiSuccess, setApiSuccess] = useState(false);
  // Payload pushed by the PayX socket events, consumed by PayXPaymentModal.
  const [payxResponse, setPayxResponse] = useState<any>([]);
  // Guards the PayX Manual Bank Transfer auto-refresh: prevents the polling
  // fallback from double-settling an order the socket flow already settled.
  // Reset each time the PayX modal opens.
  const payxSettledRef = useRef(false);
  // Order status captured when the PayX modal opens, so the poll only reacts to
  // a change rather than to whatever status was already there.
  const payxBaselineStatusRef = useRef<string | undefined>(undefined);
  const [distanceOverride, setDistanceOverride] = useState<DistanceOverride | null>(null);
  const [selectedRequestedDeliveryAddress, setSelectedRequestedDeliveryAddress] =
    useState<RequestedDeliveryAddress | null>(null);

  // Fetch product details
  const { data, loading } = useQuery(SECONDARY_PRODUCT_DETAIL, {
    variables: { secondaryProductDetailsId: id },
    skip: !id,
  });

  const SecondaryProductDetail = data?.secondaryProductDetails?.data;
  const resolvedLivestockData =
    SecondaryProductDetail?.livestockData ||
    SecondaryProductDetail?.poDetails?.livestockData ||
    null;
  const livestockShipmentDetails = resolvedLivestockData?.shipmentDetails || {};
  const livestockProductSummary = resolvedLivestockData?.productSummary || {};
  const isLivestockProduct =
    String(
      SecondaryProductDetail?.productType ||
      livestockProductSummary?.productType ||
      livestockShipmentDetails?.shipmentType ||
      ''
    )
      .trim()
      .toLowerCase() === 'livestock';

  const getUserCountry = () => {
    if (typeof window !== 'undefined') {
      const profile = window.localStorage.getItem('profile') || '';
      if (profile) {
        const ProfileData = JSON.parse(profile);
        return ProfileData?.country;
      }
    }
    return null;
  };

  const country = SecondaryProductDetail?.country || getUserCountry();

  // Fetch platform fee
  const { loading: platformFeeLoading, data: platformFeeData } = useQuery(GET_PLATFORM_FEE);

  // Fetch buyer addresses
  const { data: addressesData, refetch: refetchMyAddresses } = useQuery(GET_MY_ADDRESSES);

  const [fetchPreview, { data: previewData, loading: previewLoading }] = useLazyQuery(
    GET_AIT_PURCHASE_PREVIEW_BY_COORDINATES,
    { fetchPolicy: 'network-only' }
  );

  useEffect(() => {
    if (previewLoading) return;
    if (previewData) {
      const preview = previewData?.getAitPurchasePreviewByCoordinates?.data;
      setDistanceOverride({
        loading: false,
        distanceMiles: preview?.rerouteDistanceMiles ?? null,
        withinAllowedRadius: preview?.withinAllowedRadius ?? null,
      });
    }
  }, [previewData, previewLoading]);

  const handleAddressSelect = useCallback(
    (address: RequestedDeliveryAddress | null) => {
      setSelectedRequestedDeliveryAddress(address);
      const lat = address?.latitude != null ? Number(address.latitude) : null;
      const lng = address?.longitude != null ? Number(address.longitude) : null;
      if (lat !== null && lng !== null && !Number.isNaN(lat) && !Number.isNaN(lng)) {
        setDistanceOverride({ loading: true, distanceMiles: null, withinAllowedRadius: null });
        fetchPreview({
          variables: {
            input: {
              secondaryOrderId: id,
              requestedRerouteCoordinates: { latitude: lat, longitude: lng },
            },
          },
        });
      } else {
        setDistanceOverride(null);
      }
    },
    [id, fetchPreview]
  );
  const Feedetail = platformFeeData?.getPlatFormFee?.data;
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');

  // Direct payment mutation
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [confirmOrder] = useMutation(CONFIRM_SECONDARY_ORDER);
  const [submitAitIntentFee] = useMutation(SUBMIT_AIT_INTENT_FEE);

  // PayX sign-in + link (used by the "link PayX" prompt on the Pay flow).
  const [SignIn] = useMutation(LOGIN_PAYX_USER, {
    context: { clientName: 'payx' },
  });
  const [verifyAndLinkPayxAccount] = useMutation(VERIFY_PAYX_TOKEN);

  const [fetchPaymentDetails] = useLazyQuery(FETCH_PAYMENT_DETAILS, {
    fetchPolicy: 'network-only',
  });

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
      .catch(() => {});
  }, []);

  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
  const PaXUserId = () => {
    const PayxId = Cookies.get('PayxId') || '';
    return PayxId;
  };

  const HandleConfirmOrder = async (paymentId: any) => {
    const UserId = getUserId();
    // The socket flow is settling this payment; keep the PayX Manual Bank
    // Transfer poll fallback from also firing for the same order.
    payxSettledRef.current = true;
    try {
      const { data: confirm } = await confirmOrder({
        variables: {
          input: {
            accountId: UserId,
            orderId: id,
            paymentBy: 'MANUAL',
            paymentId: paymentId,
          },
        },
      });

      if (confirm?.confirmOrder?.success) {
        toast.dismiss();
        setDirectOpen(false);
        setPayXOpen(false);
        setPoIdData(SecondaryProductDetail?.poDetails?.poId || '');
        setIsComponentVisible(true);
        // Hand off to the MovingCard sequence: stop the float, flip + reveal the
        // card, then it counts down and redirects to /app/active-order itself.
        setCardMove(false);
        setApiSuccess(true);
        setTimeout(() => {
          router.push('/app/active-order');
        }, 1500);
      } else {
        // Confirm failed: allow the PayX poll fallback to settle a later
        // confirmation for this order.
        payxSettledRef.current = false;
        setTranferLoader(false);
        setIsComponentVisible(false);
        toast.error(confirm?.confirmOrder?.message);
      }
    } catch (err: any) {
      console.log(err.message);
      payxSettledRef.current = false;
      setTranferLoader(false);
      setIsComponentVisible(false);
      toast.error('Failed to confirm order');
    }
  };

  const handleDirectTransfer = async (data: { transactionId: string; receiptUrl: string }) => {
    const toastId = toast.loading('Processing payment...');
    // Reset the animation to its "waiting" state in case this is a retry.
    setApiSuccess(false);
    setShowNFTCard(false);
    setCardMove(true);
    setCountdown(0);
    setIsComponentVisible(true);
    setTranferLoader(true);
    const UserId = getUserId();
    const paymentBy = isLivestockProduct ? 'AIT_INTENT_FEE' : 'SECONDARY_ORDER';
    const paymentAmount = isLivestockProduct
      ? Number(intentFeeAmount || 0)
      : Number(
          SecondaryProductDetail?.fixedPriceDetails?.price ||
            SecondaryProductDetail?.listedPrice ||
            0
        );
    
    try {
      const { data: paymentData } = await createPayment({
        variables: {
          input: {
            paymentBy,
            accountId: UserId,
            amount: paymentAmount.toFixed(2),
            receipientEmail: "vani@yopmail.com",
            receipientId: SecondaryProductDetail?.createdBy,
            receipientName: SecondaryProductDetail?.poDetails?.buyer?.fullName,
            receipientType: 'BUYER',
            image: data.receiptUrl,
            referenceId: data.transactionId,
          },
        },
      });

      if (paymentData?.createPayment?.success) {
        const createdPaymentId = paymentData?.createPayment?.paymentId;

        if (isLivestockProduct) {
          const parseFloatOrNull = (value: unknown) => {
            if (value === undefined || value === null || value === '') {
              return null;
            }
            const parsedValue = Number(value);
            return Number.isFinite(parsedValue) ? parsedValue : null;
          };

          const withOptionalString = (
            target: Record<string, string | number>,
            key: string,
            value?: string | null
          ) => {
            if (typeof value === 'string' && value.trim()) {
              target[key] = value.trim();
            }
          };

          const buildRequestedDeliveryAddressPayload = (
            source?: DeliveryAddressSource | null
          ) => {
            const payload: Record<string, string | number> = {};
            if (!source) return payload;

            const latitude = parseFloatOrNull(source.latitude);
            const longitude = parseFloatOrNull(source.longitude);

            if (latitude !== null) {
              payload.latitude = latitude;
            }
            if (longitude !== null) {
              payload.longitude = longitude;
            }

            withOptionalString(payload, 'addressLine1', source.addressLine1);
            withOptionalString(payload, 'addressLine2', source.addressLine2);
            withOptionalString(payload, 'city', source.city);
            withOptionalString(payload, 'state', source.state);
            withOptionalString(payload, 'country', source.country);
            withOptionalString(
              payload,
              'zipCode',
              source.zipCode || source.postalCode || source.pincode || null
            );

            return payload;
          };

          const requestedDeliveryAddressSource: DeliveryAddressSource | null =
            selectedRequestedDeliveryAddress || livestockDeliveryAddresses?.[0] || null;
          const requestedDeliveryAddressPayload = buildRequestedDeliveryAddressPayload(
            requestedDeliveryAddressSource
          );

          const submitAitInput: Record<string, unknown> = {
            listingId: id,
            paymentId: createdPaymentId,
            requestedDeliveryAddress: requestedDeliveryAddressPayload,
          };

          const { data: aitIntentResponse } = await submitAitIntentFee({
            variables: {
              input: submitAitInput,
            },
          });

          if (!aitIntentResponse?.submitAitIntentFee?.success) {
            toast.error(
              aitIntentResponse?.submitAitIntentFee?.message ||
                'Failed to submit intent fee request',
              { id: toastId }
            );
            setTranferLoader(false);
            setIsComponentVisible(false);
            return;
          }

          toast.success(
            aitIntentResponse?.submitAitIntentFee?.message ||
              'Intent fee submitted successfully',
            { id: toastId }
          );
          setDirectOpen(false);
          setTranferLoader(false);
          setIsComponentVisible(false);
          setTimeout(() => {
            router.push('/app/ait-reroute-rfq');
          }, 1200);
          return;
        }

        // Close the modal on success, then give the payment a moment to settle
        // server-side before confirming the order (mirrors the ongoing-RFQ Pay
        // flow). The processing animation stays up for the duration.
        setDirectOpen(false);
        toast.success('Payment submitted successfully', { id: toastId });
        setTimeout(() => {
          HandleConfirmOrder(createdPaymentId);
          setTranferLoader(false);
        }, 6000);
      } else {
        toast.error(paymentData?.createPayment?.message || 'Payment submission failed', { id: toastId });
        setTranferLoader(false);
        setIsComponentVisible(false);
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred', { id: toastId });
      setTranferLoader(false);
      setIsComponentVisible(false);
    }
  };

  // Pre-payment readiness check for the selected rail.
  const runFetchPaymentDetails = async () => {
    const senderId = getUserId();
    const receiverId = SecondaryProductDetail?.createdBy;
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
      console.error('[fetchPaymentDetails] secondary checkout error', err);
      return null;
    }
  };

  // Pay click: run the readiness check for the chosen rail before opening its
  // payment modal.
  // - Direct: if the buyer has no manual bank account (direct.isSenderManual ===
  //   false) prompt to add one; otherwise gate on direct.message and proceed.
  // - PayX: if the buyer's PayX is not linked (payx.isSenderPayxLinked === false)
  //   prompt to link it; if linked without a primary bank account show the
  //   how-to-add-a-bank-account steps; otherwise gate on payx.message.
  const handlePayClick = async (paymentMode: 'bank' | 'payx') => {
    if (payLoading) {
      return;
    }

    setPayLoading(true);
    try {
      const details = await runFetchPaymentDetails();

      if (paymentMode === 'bank') {
        const direct = details?.direct;
        // No manual bank account for the buyer -> prompt to add one.
        if (direct?.isSenderManual === false) {
          setShoBankConfimation(true);
          return;
        }
        if (direct?.message) {
          toast.error(direct.message);
          return;
        }
        setDirectOpen(true);
      } else {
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
      }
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
        const response = await verifyAndLinkPayxAccount({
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

        if (response?.data?.verifyAndLinkPayxAccount?.success) {
          toast.success(response?.data?.verifyAndLinkPayxAccount?.message);
          setShowPayxLoginModal(false);
        } else {
          toast.error(response?.data?.verifyAndLinkPayxAccount?.message);
        }
      } else {
        toast.error(loginData?.signIn?.message);
      }
    } catch (err: any) {
      console.error('[PayX link] secondary checkout error', err);
      toast.error(err?.message || 'Error signing in to PayX');
    } finally {
      setPayxLoginLoading(false);
    }
  };

  // Calculate order amount
  const orderAmount = useMemo(() => {
    return SecondaryProductDetail?.listedPrice || 
           SecondaryProductDetail?.fixedPriceDetails?.price || 
           0;
  }, [SecondaryProductDetail]);

  // Calculate tracker cost
  const trackerCost = SecondaryProductDetail?.poDetails?.trackerFee || 0;
  const integrityTracker = SecondaryProductDetail?.poDetails?.integrityTracker || false;

  // Calculate price breakdown
  const paymentBreakdown = useMemo(() => {
    if (!orderAmount || !dsrFeeItem) {
      return {
        itemSubtotal: orderAmount || 0,
        platformCharge: 0,
        subTotal: orderAmount || 0,
        total: orderAmount || 0,
      };
    }

    const baseAmount = parseFloat(String(orderAmount));
    const actualOrder = integrityTracker && trackerCost 
      ? baseAmount - parseFloat(String(trackerCost))
      : baseAmount;
    const trackerFee = integrityTracker && trackerCost ? parseFloat(String(trackerCost)) : 0;
    
    const TotalDsrFee = dsrFeeItem ? ((actualOrder * dsrFeeItem?.feeValue) / 100) : 0;
    const TotalDsrOrderAmount = (actualOrder + TotalDsrFee).toFixed(2);
    const totalToPay = parseFloat(TotalDsrOrderAmount) + trackerFee;

    if (setSendAmount && TotalDsrOrderAmount) {
      setSendAmount(TotalDsrOrderAmount);
    }
    if (setPlatformAmount) {
      setPlatformAmount(TotalDsrFee.toFixed(2));
    }

    return {
      itemSubtotal: actualOrder,
      platformCharge: TotalDsrFee,
      tracker: trackerFee > 0 ? trackerFee : null,
      subTotal: totalToPay,
      total: totalToPay,
      currency: 'USD',
    };
  }, [orderAmount, dsrFeeItem, trackerCost, integrityTracker, setSendAmount, setPlatformAmount]);

  useEffect(() => {
    setShowLivestockPaymentMode(false);
  }, [id]);

  const livestockHeadcountRaw =
    livestockShipmentDetails?.headcount ??
    SecondaryProductDetail?.quantity ??
    SecondaryProductDetail?.poDetails?.item?.quantity ??
    null;
  const livestockHeadcountNumber = Number(livestockHeadcountRaw);
  const hasLivestockHeadcount =
    Number.isFinite(livestockHeadcountNumber) && livestockHeadcountNumber > 0;
  const livestockHeadcountText = hasLivestockHeadcount
    ? `${livestockHeadcountNumber} Animals`
    : '-';
  const livestockExpiresInRaw =
    SecondaryProductDetail?.expiresIn ??
    SecondaryProductDetail?.estimatedPreparationTime ??
    0;
  const livestockExpiresInText = `${livestockExpiresInRaw || 0} ${
    Number(livestockExpiresInRaw || 0) === 1 ? 'Day' : 'Days'
  }`;
  const shipmentValue =
    SecondaryProductDetail?.aitPurchaseFlow?.shipmentValue ??
    (hasLivestockHeadcount ? Number(orderAmount || 0) * livestockHeadcountNumber : Number(orderAmount || 0));
  const intentFeePercent = Number(
    SecondaryProductDetail?.aitPurchaseFlow?.intentFee?.percentage ?? 0.05
  );
  const intentFeeAmount =
    SecondaryProductDetail?.aitPurchaseFlow?.intentFee?.amount ??
    (Number(shipmentValue || 0) * intentFeePercent) / 100;
  const paymentCtaAmount = isLivestockProduct
    ? Number(intentFeeAmount || 0)
    : Number(paymentBreakdown.total || 0);

  // ---------------------------------------------------------------- PayX rail
  const PayxExtraBody = buildPayxExtraBody(
    PaXUserId(),
    SecondaryProductDetail?.createdBy,
    SecondaryProductDetail?.poDetails?.buyer?.fullName,
    'BUYER',
    'SECONDARY_ORDER',
    'BUYER',
    getUserId(),
    sendAmount,
    paymentCtaAmount.toFixed(2).toString(),
    platformAmount,
    SecondaryProductDetail?.poDetails?.buyer?.email
  );

  useEffect(() => {
    if (PayXOpen && SecondaryProductDetail) {
      // Charge the buyer the fee-INCLUSIVE total shown on the Pay button —
      // `sendAmount` is that value. Fall back to the CTA amount if it isn't
      // populated yet.
      const cleanup = PayxSocketListeners(
        socket,
        id,
        null,
        sendAmount || paymentCtaAmount.toFixed(2).toString(),
        moment(SecondaryProductDetail?.poDetails?.createdAt)
          .local()
          .format('YYYY-MM-DD')
          .toString(),
        PayxExtraBody,
        setPayxResponse
      );
      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, PayXOpen, SecondaryProductDetail, id]);

  // Current order status, used by the PayX Manual Bank Transfer fallback below.
  const {
    data: orderStatusData,
    refetch: refetchOrderStatus,
    startPolling: startOrderStatusPolling,
    stopPolling: stopOrderStatusPolling,
  } = useQuery(GET_CURRENT_ORDER_STATUS_BY_ORDER_ID, {
    variables: { orderId: id },
    skip: !id,
    fetchPolicy: 'network-only',
  });
  const currentOrderStatus =
    orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;

  // PayX Manual Bank Transfer auto-refresh.
  // With an instant PayX payment the socket event arrives quickly and drives
  // HandleConfirmOrder. With a Manual Bank Transfer the payment is confirmed
  // asynchronously (funds settle later), so that socket event can be delayed or
  // never reach this client even though PayX has marked the payment successful
  // and the order has settled server-side. Relying on the socket alone leaves
  // the page stuck on the "Waiting for PayX app..." modal. While the PayX modal
  // is open we poll the order status; when it changes the payment has settled.
  useEffect(() => {
    if (!PayXOpen) return;
    payxSettledRef.current = false;
    payxBaselineStatusRef.current = currentOrderStatus;
    startOrderStatusPolling?.(5000);
    return () => {
      stopOrderStatusPolling?.();
    };
    // Intentionally only depends on PayXOpen: we snapshot the baseline status
    // once, when the modal opens, and stop polling when it closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayXOpen]);

  useEffect(() => {
    if (!PayXOpen || payxSettledRef.current) return;
    // An order status only exists once the payment has been received
    // server-side, so a status that appears (or changes) while we are waiting
    // means the payment settled.
    if (currentOrderStatus && currentOrderStatus !== payxBaselineStatusRef.current) {
      payxSettledRef.current = true;
      stopOrderStatusPolling?.();
      setPayXOpen(false);
      setPayxResponse([]);
      setTranferLoader(false);
      setIsComponentVisible(false);
      refetchOrderStatus?.();
      toast.success('Payment received. Your order status has been updated.');
      setTimeout(() => {
        router.push('/app/active-order');
      }, 1500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PayXOpen, currentOrderStatus]);
  const livestockCategoryBadge =
    SecondaryProductDetail?.productType ||
    livestockProductSummary?.productType ||
    'Livestock';
  const livestockSubcategoryBadge =
    livestockShipmentDetails?.breed ||
    SecondaryProductDetail?.poDetails?.item?.subCategoryName ||
    'N/A';
  const livestockDeliveryAddresses = (addressesData?.getMyAddresses?.items ?? []).map(
    (addr: any) => ({
      addressLine1: addr.addressLine1 || null,
      addressLine2: addr.addressLine2 || null,
      city: addr.city || null,
      state: addr.state || null,
      country: addr.country || null,
      zipCode: addr.zipCode || null,
      latitude: addr.latitude != null ? String(addr.latitude) : null,
      longitude: addr.longitude != null ? String(addr.longitude) : null,
      contactName: addr.contactName || null,
      phone: addr.contactPhone || null,
    })
  );

  const formatCurrency = (amount: number, showDecimals = true) => {
    const numericAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    }).format(numericAmount);
  };

  // Description with character limit
  const description = SecondaryProductDetail?.description || 'N/A';
  const charLimit = 150;
  const shouldTruncate = description.length > charLimit;
  const displayDescription = shouldTruncate && !showFullDescription 
    ? `${description.substring(0, charLimit)}...` 
    : description;

  const renderPaymentModeSection = () => (
    <DirectPaymentSection
      payCtaLabel={`Pay $${paymentCtaAmount.toFixed(2)}`}
      country={country}
      disabled={platformFeeLoading}
      loading={payLoading || transferLoader}
      onPayClick={handlePayClick}
    />
  );

  if (loading) {
    return <CenteredLoader size="lg" minHeight="60vh" />;
  }

  if (!SecondaryProductDetail) {
    return (
      <div className="container-fluid mt-14">
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h3>Product not found</h3>
          <button onClick={() => router.back()}>Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`container-fluid mt-14 ${styles.checkoutContainer}`}>
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Home', href: '/' },
          { label: 'Secondary Markets', href: '/secondary-market' },
          { label: SecondaryProductDetail?.productName || 'Product', href: `/productdetailpage?id=${id}` },
          { label: 'Checkout' },
        ]}
      />

      {/* Page Header */}
      <PageHeader
        title={SecondaryProductDetail?.productName || 'Checkout'}
        // onBack={() => router.push(`/productdetailpage/${id}`)}
        leftBadges={
          <>
            {(isLivestockProduct
              ? livestockCategoryBadge
              : SecondaryProductDetail?.poDetails?.item?.categoryName) && (
              <span className={styles.badge}>
                {isLivestockProduct
                  ? `Category: ${livestockCategoryBadge}`
                  : SecondaryProductDetail?.poDetails?.item?.categoryName}
              </span>
            )}
            {(isLivestockProduct
              ? livestockSubcategoryBadge
              : SecondaryProductDetail?.poDetails?.item?.subCategoryName) && (
              <span className={styles.badge}>
                {isLivestockProduct
                  ? `Subcategory: ${livestockSubcategoryBadge}`
                  : SecondaryProductDetail?.poDetails?.item?.subCategoryName}
              </span>
            )}
          </>
        }
      />

      {/* Main Content */}
      {isLivestockProduct ? (
        <div className={styles.livestockCheckoutFlow}>
          <LivestockIntentCheckout
            productImage={SecondaryProductDetail?.poDetails?.item?.image || SecondaryProductDetail?.productImages?.[0]}
            description={SecondaryProductDetail?.description}
            headcountText={livestockHeadcountText}
            expiresInText={livestockExpiresInText}
            shipmentValueText={formatCurrency(Number(shipmentValue || 0))}
            intentFeePercentText={`${intentFeePercent}%`}
            intentFeeText={formatCurrency(Number(intentFeeAmount || 0))}
            totalToPayNowText={formatCurrency(Number(intentFeeAmount || 0))}
            deliveryAddresses={livestockDeliveryAddresses}
            distanceOverride={distanceOverride}
            onAddressSelect={handleAddressSelect}
            onAddressSaved={refetchMyAddresses}
            onContinue={() => setShowLivestockPaymentMode(true)}
          />

          {showLivestockPaymentMode && (
            <div className={styles.livestockPaymentWrapper}>
              {renderPaymentModeSection()}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.checkoutContent}>
          {/* Left Column - 60% width */}
          <div className={styles.leftColumn}>
            {/* Top Section - NFT Card Left, Description Right */}
            <div className={styles.topSection}>
              {/* Left - NFT Card */}
              <div className={styles.nftCardSection}>
                <NFTCard
                  size="secondary-market"
                  id={id}
                  name={SecondaryProductDetail?.productName}
                  quantity={SecondaryProductDetail?.quantity || SecondaryProductDetail?.poDetails?.item?.quantity}
                  unit={SecondaryProductDetail?.unit || SecondaryProductDetail?.poDetails?.item?.unit}
                  productImage={SecondaryProductDetail?.poDetails?.item?.image}
                />
              </div>

              {/* Right - Description and Time Info */}
              <div className={styles.rightInfoSection}>
                {/* Description Section */}
                <div className={styles.descriptionSection}>
                  <p className={styles.descriptionText}>{displayDescription}</p>
                  {shouldTruncate && (
                    <button
                      className={styles.seeMoreButton}
                      onClick={() => setShowFullDescription(!showFullDescription)}
                    >
                      {showFullDescription ? 'See Less' : 'See More'}
                      <ChevronDown size={16} className={showFullDescription ? styles.chevronRotated : ''} />
                    </button>
                  )}
                </div>

                {/* Time Information - Inline below description */}
                <div className={styles.timeInfoSection}>
                  <span className={styles.timeInfoText}>
                    <span className={styles.timeLabel}>Est. Preparation Time</span>
                    <span className={styles.timeValue}>
                      {SecondaryProductDetail?.estimatedPreparationTime || 'N/A'} Days
                    </span>
                  </span>
                  <span className={styles.timeInfoText}>
                    <span className={styles.timeLabel}>Expires In</span>
                    <span className={styles.timeValue}>{SecondaryProductDetail?.expiresIn || 0} Days</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Section - Price Breakdown */}
            <div className={styles.bottomSection}>
              <div className={styles.priceBreakdownSection}>
                <h3 className={styles.sectionTitle}>Price Breakdown</h3>
                {platformFeeLoading ? (
                  <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
                ) : (
                  <>
                    <div className={styles.priceList}>
                      <div className={styles.priceItem}>
                        <span className={styles.priceLabel}>item subtotal:</span>
                        <span className={styles.priceValue}>
                          ${integrityTracker && trackerCost
                            ? (parseFloat(String(orderAmount || 0)) - parseFloat(String(trackerCost))).toFixed(2)
                            : (orderAmount
                              ? parseFloat(String(orderAmount)).toFixed(2)
                              : paymentBreakdown.itemSubtotal.toFixed(2))}
                        </span>
                      </div>
                      {integrityTracker && trackerCost && (
                        <div className={styles.priceItem}>
                          <span className={styles.priceLabel}>Tracker Cost:</span>
                          <span className={styles.priceValue}>
                            ${parseFloat(String(trackerCost)).toFixed(2)}
                          </span>
                        </div>
                      )}
                      {dsrFeeItem && dsrFeeItem.feeValue > 0 && (
                        <div className={styles.priceItem}>
                          <span className={styles.priceLabel}>
                            DSR Fee ({dsrFeeItem.feeValue}%):
                          </span>
                          <span className={styles.priceValue}>
                            ${paymentBreakdown.platformCharge.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                    <hr className={styles.sectionDivider} />
                    <div className={styles.subTotalRow}>
                      <span className={styles.subTotalLabel}>SubTotal:</span>
                      <span className={styles.subTotalValue}>USD {paymentBreakdown.subTotal.toFixed(2)}</span>
                    </div>
                    <div className={styles.totalRow}>
                      <span className={styles.totalLabel}>Total:</span>
                      <span className={styles.totalValue}>${paymentBreakdown.total.toFixed(2)}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 40% width - Payment */}
          <div className={styles.rightColumn}>{renderPaymentModeSection()}</div>
        </div>
      )}

      {/* Direct rail: no manual bank account -> add one */}
      {showBankConfirmation && (
        <BankConfirmationModal
          content={
            paymentDetails?.direct?.message ||
            'Please add your bank account before making a payment.'
          }
          onClose={() => setShoBankConfimation(false)}
          onProceed={() => {
            setShoBankConfimation(false);
            setShowBankDetailModal(true);
          }}
        />
      )}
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

      {/* PayX rail: account not linked -> link it */}
      {showPayxNotLinkedAlert && (
        <AlertWarningModal
          textLine1={
            paymentDetails?.payx?.message || "Your PayX account isn't linked yet."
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

      {/* Direct bank transfer: receipt step */}
      {DirectOpen && (
        <DirectBankModal
          onClose={() => {
            setDirectOpen(false);
          }}
          country={country}
          onSubmit={(values: any) => {
            handleDirectTransfer(values);
          }}
          startWithReceipt
        />
      )}

      {/* PayX Payment Modal */}
      {PayXOpen && (
        <PayXPaymentModal
          payxResponse={payxResponse}
          onClose={() => {
            setPayXOpen(false);
            setPayxResponse([]);
          }}
          acceptOrder={(transactionId: string) => HandleConfirmOrder(transactionId)}
          setIsComponentVisible={setIsComponentVisible}
          animation={true}
        />
      )}

      {/* Animation Component */}
      {isComponentVisible && (
        <MovingCard
          PoIDData={PoIDData}
          showNFTCard={showNFTCard}
          setShowNFTCard={setShowNFTCard}
          OngoingInviteDetail={SecondaryProductDetail}
          isCardMove={isCardMove}
          countdown={countdown}
          setCountdown={setCountdown}
          apiSuccess={apiSuccess}
          type="secondary-order"
        />
      )}
    </div>
  );
}
