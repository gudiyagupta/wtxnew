'use client';

import { useRouter, useParams } from 'next/navigation';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_DETAIL } from 'apps/buyer/graphql/queries';
import { CREATE_DIRECT_PAYMENT, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import {
  GET_MY_ADDRESSES,
  GET_AIT_PURCHASE_PREVIEW_BY_COORDINATES,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { DistanceOverride } from 'apps/buyer/components/new-rfq/ai-reroute-rfq/ait-payment-address-card';
import { CONFIRM_SECONDARY_ORDER, SUBMIT_AIT_INTENT_FEE } from 'apps/buyer/graphql/mutation/secondary-market';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import { Breadcrumb } from '../../../../../components/breadcrumb';
import { PageHeader } from '@wtx/shared/ui';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import PayXPaymentModal from 'apps/buyer/components/modal/PayX-Payment-Modal';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { ChevronDown } from 'lucide-react';
import styles from './checkout.module.css';
import LivestockIntentCheckout from './LivestockIntentCheckout';
import DirectPaymentSection from 'apps/buyer/components/direct-payment/DirectPaymentSection';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';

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
  const id = params?.id as string;
  const [DirectOpen, setDirectOpen] = useState(false);
  const [PayXOpen, setPayXOpen] = useState(false);
  const [sendAmount, setSendAmount] = useState<string>('');
  const [platformAmount, setPlatformAmount] = useState<string>('');
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [showLivestockPaymentMode, setShowLivestockPaymentMode] = useState(false);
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
  const platformFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'Platform Fee');
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');

  // Direct payment mutation
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [confirmOrder] = useMutation(CONFIRM_SECONDARY_ORDER);
  const [submitAitIntentFee] = useMutation(SUBMIT_AIT_INTENT_FEE);

  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };

  const HandleConfirmOrder = async (paymentId: any) => {
    const UserId = getUserId();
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
        setTimeout(() => {
          router.push(
            isLivestockProduct
              ? '/secondary-market?productType=Livestock'
              : '/secondary-market'
          );
        }, 1500);
      } else {
        toast.error(confirm?.confirmOrder?.message);
      }
    } catch (err: any) {
      console.log(err.message);
      toast.error('Failed to confirm order');
    }
  };

  const handleDirectTransfer = async (data: { transactionId: string; receiptUrl: string }) => {
    const toastId = toast.loading('Processing payment...');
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
            return;
          }

          toast.success(
            aitIntentResponse?.submitAitIntentFee?.message ||
              'Intent fee submitted successfully',
            { id: toastId }
          );
          setDirectOpen(false);
          setTimeout(() => {
            router.push('/secondary-market?productType=Livestock');
          }, 1200);
          return;
        }

        await HandleConfirmOrder(createdPaymentId);
        toast.success('Payment submitted successfully', { id: toastId });
      } else {
        toast.error(paymentData?.createPayment?.message || 'Payment submission failed', { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred', { id: toastId });
    }
  };

  const handlePayClick = (paymentMode: 'bank' | 'payx') => {
    // Only support Direct Bank Transfer for now - PayX flow not implemented
    if (paymentMode === 'bank') {
      setDirectOpen(true);
    }
    // PayX is not supported yet, do nothing for now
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
          { label: SecondaryProductDetail?.productName || 'Product', href: `/productdetailpage/${id}` },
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
                          <span className={styles.priceLabel}>Platform Fee:</span>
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

      {/* Receipt Upload Modal */}
      {DirectOpen && (
        <UploadReceiptModal
          onClose={() => {
            setDirectOpen(false);
          }}
          onSubmit={handleDirectTransfer}
        />
      )}

      {/* PayX Payment Modal */}
      {PayXOpen && (
        <PayXPaymentModal
          onClose={() => setPayXOpen(false)}
          acceptOrder={(transactionId: string) => {
            setPayXOpen(false);
            // For now, just show success - can be extended to handle order confirmation
            toast.success('Payment initiated via PayX');
          }}
        />
      )}
    </div>
  );
}
