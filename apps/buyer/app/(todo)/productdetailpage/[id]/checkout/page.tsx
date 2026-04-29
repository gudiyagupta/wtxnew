'use client';

import { useRouter, useParams } from 'next/navigation';
import { useState, useMemo, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { SECONDARY_PRODUCT_DETAIL } from 'apps/buyer/graphql/queries';
import { CREATE_DIRECT_PAYMENT, GET_ADMIN_BANK_DETAIL, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { CONFIRM_SECONDARY_ORDER } from 'apps/buyer/graphql/mutation/secondary-market';
import CenteredLoader from 'apps/buyer/components/loader/CenteredLoader';
import { Breadcrumb } from '../../../../../components/breadcrumb';
import { PageHeader } from '@wtx/shared/ui';
import UploadReceiptModal from 'apps/buyer/components/modal/upload-receipt-modal';
import { NFTCard } from 'apps/buyer/components/nft-card/NftCard';
import { Building2, CreditCard, ChevronDown } from 'lucide-react';
import { BANK_ICON } from 'apps/buyer/assets';
import Image from 'next/image';
import styles from './checkout.module.css';
import toast from 'react-hot-toast';
import parse from 'html-react-parser';
import Cookies from 'js-cookie';

export default function CheckoutPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [DirectOpen, setDirectOpen] = useState(false);
  const [sendAmount, setSendAmount] = useState<string>('');
  const [platformAmount, setPlatformAmount] = useState<string>('');
  const [paymentMode, setPaymentMode] = useState<'bank' | 'payx'>('bank');
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Fetch product details
  const { data, loading } = useQuery(SECONDARY_PRODUCT_DETAIL, {
    variables: { secondaryProductDetailsId: id },
    skip: !id,
  });

  const SecondaryProductDetail = data?.secondaryProductDetails?.data;

  // Fetch bank details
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
  const { data: bankData, loading: bankLoading } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: { country },
    skip: !country || paymentMode !== 'bank',
  });

  const adminBankDetails = bankData?.adminBankDetails?.bankList?.[0];

  // Fetch platform fee
  const { loading: platformFeeLoading, data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const Feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'Platform Fee');
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');

  // Direct payment mutation
  const [createPayment] = useMutation(CREATE_DIRECT_PAYMENT);
  const [confirmOrder] = useMutation(CONFIRM_SECONDARY_ORDER);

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
          router.push('/app/active-order');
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
    
    try {
      const { data: paymentData } = await createPayment({
        variables: {
          input: {
            paymentBy: 'SECONDARY_ORDER',
            accountId: UserId,
            amount: parseFloat(SecondaryProductDetail?.fixedPriceDetails?.price || SecondaryProductDetail?.listedPrice || 0)
              .toFixed(2)
              ?.toString(),
            receipientEmail: SecondaryProductDetail?.poDetails?.buyer?.email,
            receipientId: SecondaryProductDetail?.createdBy,
            receipientName: SecondaryProductDetail?.poDetails?.buyer?.fullName,
            receipientType: 'BUYER',
            image: data.receiptUrl,
            referenceId: data.transactionId,
          },
        },
      });

      if (paymentData?.createPayment?.success) {
        await HandleConfirmOrder(paymentData?.createPayment?.paymentId);
        toast.success('Payment submitted successfully', { id: toastId });
      } else {
        toast.error(paymentData?.createPayment?.message || 'Payment submission failed', { id: toastId });
      }
    } catch (error: any) {
      toast.error(error.message || 'An error occurred', { id: toastId });
    }
  };

  const handlePayClick = () => {
    if (paymentMode === 'bank') {
      setDirectOpen(true);
    } else {
      // Handle PayX payment
      console.log('PayX payment selected');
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

  // Description with character limit
  const description = SecondaryProductDetail?.description || 'N/A';
  const charLimit = 150;
  const shouldTruncate = description.length > charLimit;
  const displayDescription = shouldTruncate && !showFullDescription 
    ? `${description.substring(0, charLimit)}...` 
    : description;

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
            {SecondaryProductDetail?.poDetails?.item?.categoryName && (
              <span className={styles.badge}>{SecondaryProductDetail.poDetails.item.categoryName}</span>
            )}
            {SecondaryProductDetail?.poDetails?.item?.subCategoryName && (
              <span className={styles.badge}>{SecondaryProductDetail.poDetails.item.subCategoryName}</span>
            )}
          </>
        }
      />

      {/* Main Content */}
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
                <p className={styles.descriptionText}>
                  {displayDescription}
                </p>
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
                  <span className={styles.timeValue}>
                    {SecondaryProductDetail?.expiresIn || 0} Days
                  </span>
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
                          : (orderAmount ? parseFloat(String(orderAmount)).toFixed(2) : paymentBreakdown.itemSubtotal.toFixed(2))}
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
                    <span className={styles.subTotalValue}>
                      USD {paymentBreakdown.subTotal.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.totalRow}>
                    <span className={styles.totalLabel}>Total:</span>
                    <span className={styles.totalValue}>
                      ${paymentBreakdown.total.toFixed(2)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - 40% width - Payment */}
        <div className={styles.rightColumn}>
          <div className={styles.paymentModeSection}>
            <h3 className={styles.sectionTitle}>Select Payment Mode</h3>
            
            <div className={styles.paymentOptions}>
              <label 
                className={`${styles.paymentOption} ${paymentMode === 'bank' ? styles.paymentOptionActive : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  value="bank"
                  checked={paymentMode === 'bank'}
                  onChange={() => setPaymentMode('bank')}
                  className={styles.radioInput}
                />
                <Image src={BANK_ICON} alt="Bank Icon" className={styles.optionIcon} width={20} height={20} />
                <span>Direct Bank Transfer</span>
              </label>
              
              <label 
                className={`${styles.paymentOption} ${paymentMode === 'payx' ? styles.paymentOptionActive : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMode"
                  value="payx"
                  checked={paymentMode === 'payx'}
                  onChange={() => setPaymentMode('payx')}
                  className={styles.radioInput}
                />
                <CreditCard size={20} className={styles.optionIcon} />
                <span>PayX</span>
              </label>
            </div>

            {paymentMode === 'bank' && adminBankDetails && (
              <>
                <hr className={styles.sectionDivider} />
                <div className={styles.bankDetailsSection}>
                  {adminBankDetails.accountDetails ? (
                    <div className={styles.bankDetailsHtml}>
                      {parse(adminBankDetails.accountDetails)}
                    </div>
                  ) : (
                    <>
                      <div className={styles.bankDetailRow}>
                        <span className={styles.bankDetailLabel}>Account Number:</span>
                        <span className={styles.bankDetailValue}>{adminBankDetails.accountNumber}</span>
                      </div>
                      <div className={styles.bankDetailRow}>
                        <span className={styles.bankDetailLabel}>Account Holder Name:</span>
                        <span className={styles.bankDetailValue}>{adminBankDetails.accountHolderName || adminBankDetails.accountName}</span>
                      </div>
                      <div className={styles.bankDetailRow}>
                        <span className={styles.bankDetailLabel}>Bank Name:</span>
                        <span className={styles.bankDetailValue}>{adminBankDetails.bankName}</span>
                      </div>
                      {adminBankDetails.ifscCode && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>IFSC Code:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.ifscCode}</span>
                        </div>
                      )}
                      {adminBankDetails.swiftCode && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>SWIFT Code:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.swiftCode}</span>
                        </div>
                      )}
                      {adminBankDetails.ibanNumber && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>IBAN Number:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.ibanNumber}</span>
                        </div>
                      )}
                      {adminBankDetails.accountType && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>Bank Type:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.accountType}</span>
                        </div>
                      )}
                      {adminBankDetails.branchName && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>Branch Name:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.branchName}</span>
                        </div>
                      )}
                      {adminBankDetails.accountType && (
                        <div className={styles.bankDetailRow}>
                          <span className={styles.bankDetailLabel}>Account type:</span>
                          <span className={styles.bankDetailValue}>{adminBankDetails.accountType}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}

            <hr className={styles.sectionDivider} />
            <div className={styles.paymentNote}>
              Please ensure you mention your RFQ or Invoice Number in the payment reference. Once payment is completed, kindly Upload the transaction id or payment receipt for confirmation.
            </div>

            {/* Payment Button */}
            <div className={styles.paymentButtonContainer}>
              <button 
                className={styles.payButton}
                onClick={handlePayClick}
                disabled={platformFeeLoading || bankLoading}
              >
                Pay ${paymentBreakdown.total.toFixed(2)}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Upload Modal */}
      {DirectOpen && (
        <UploadReceiptModal
          onClose={() => {
            setDirectOpen(false);
          }}
          onSubmit={handleDirectTransfer}
        />
      )}
    </div>
  );
}
