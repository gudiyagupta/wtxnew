'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Building2, CreditCard } from 'lucide-react';
import { useQuery } from '@apollo/client';
import styles from './new-rfq.module.css';
import RFQStatusTracker from './rfq-status-tracker';
import { GET_CURRENT_ORDER_STATUS } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { GET_ADMIN_BANK_DETAIL, GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { BANK_ICON, PAYX_ICON } from 'apps/buyer/assets';
import parse from 'html-react-parser';
import toast from 'react-hot-toast';

interface PaymentBreakdown {
  itemSubtotal: number;
  platformCharge: number;
  tracker: number | null;
  subTotal: number;
  total: number;
  currency: string;
}

interface PaymentSectionProps {
  paymentBreakdown?: PaymentBreakdown;
  currentStatus?: string;
  currentOwner?: string;
  onPaymentModeChange?: (mode: 'bank' | 'payx' | 'crbbank') => void;
  selectedPaymentMode?: 'bank' | 'payx' | 'crbbank';
  bankDetails?: {
    accountNumber?: string;
    accountHolderName?: string;
    bankName?: string;
    ifscCode?: string;
    bankType?: string;
    accountType?: string;
  };
  onPayClick?: (paymentMode: 'bank' | 'payx' | 'crbbank') => void;
  paymentInstruction?: string;
  // New props for API integration
  orderId?: string;
  rfqId?: string;
  rfqType?: string;
  orderAmount?: number;
  trackerCost?: number;
  trackerNumber?: number;
  integrityTracker?: boolean;
  country?: string;
  setsendamount?: (amount: string) => void;
  setplatformamount?: (amount: string) => void;
  poId?: string; // PO ID for updating order status
  onStatusUpdate?: () => void; // Callback after status update
  hideStatusTracker?: boolean; // Hide status tracker if already shown above
  setDirectOpen?: (open: boolean) => void;
  hasBankAccount?: boolean;
  hasPayXAccount?: boolean;
}

export default function PaymentSection({
  paymentBreakdown,
  currentOwner = 'You',
  onPaymentModeChange,
  selectedPaymentMode = 'bank',
  setDirectOpen,
  onPayClick,
  paymentInstruction = "Let's process your payment to move to the next step.",
  orderId,
  rfqId,
  rfqType,
  orderAmount,
  trackerCost,
  trackerNumber,
  integrityTracker,
  country,
  setsendamount,
  setplatformamount,
  poId,
  onStatusUpdate,
  hideStatusTracker = false,
  hasBankAccount,
  hasPayXAccount,
}: PaymentSectionProps) {
  const [paymentMode, setPaymentMode] = useState<'bank' | 'payx' | 'crbbank'>(selectedPaymentMode);

  // Sync paymentMode with parent prop when it changes
  useEffect(() => {
    setPaymentMode(selectedPaymentMode);
  }, [selectedPaymentMode]);

  // API: Get Current Order Status for Track Order Section
  const { data: orderStatusData, loading: orderStatusLoading } = useQuery(
    GET_CURRENT_ORDER_STATUS,
    {
      variables: {
        orderId: orderId || null,
        rfqId: rfqId || null,
        rfqType: rfqType || null,
      },
      skip: !orderId && !rfqId,
      fetchPolicy: 'network-only',
    }
  );

  // API: Get Platform Fee for Price Breakdown
  const { loading: platformFeeLoading, data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const Feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  const dsrFeeItem = Feedetail?.find((fee: any) => fee.feeType === 'dsrFee');


  // Calculate price breakdown using platform fee API (matching PayxConfirmationModal logic)
  const calculatedPaymentBreakdown = useMemo(() => {
    if (!orderAmount || !platformFeeItem) {
      return paymentBreakdown;
    }

    // baseAmount is the order amount (may include tracker if integrityTracker is true)
    const baseAmount = parseFloat(String(orderAmount));
    // actualOrder is order amount without tracker
    const actualOrder = integrityTracker && trackerCost
      ? baseAmount - parseFloat(String(trackerCost))
      : baseAmount;
    const trackerFee = integrityTracker && trackerCost ? parseFloat(String(trackerCost)) : 0;

    // Calculate platform fees on the base order amount (without tracker)
    const TotalPlatformFee = ((actualOrder * platformFeeItem?.feeValue) / 100);
    const TotalDsrFee = dsrFeeItem ? ((actualOrder * dsrFeeItem?.feeValue) / 100) : 0;

    // Determine if it's secondary order (dsr) or RFQ order
    const isSecondary = rfqType === 'secondary';
    const platformCharge = isSecondary ? TotalDsrFee : TotalPlatformFee;

    // Calculate totals matching PayxConfirmationModal
    const TotalDsrOrderAmount = (actualOrder + TotalDsrFee).toFixed(2);
    const TotalRfqOrderAmount = (actualOrder + TotalPlatformFee).toFixed(2);
    const totalToPay = isSecondary ? TotalDsrOrderAmount : TotalRfqOrderAmount;

    // For display: item subtotal is the actual order amount
    const itemSubtotal = actualOrder;
    const subTotal = parseFloat(totalToPay) + trackerFee;
    const total = parseFloat(totalToPay) + trackerFee;

    // Update parent component amounts
    if (setsendamount && totalToPay) {
      setsendamount(totalToPay);
    }
    if (setplatformamount) {
      setplatformamount(platformCharge.toFixed(2));
    }

    return {
      itemSubtotal,
      platformCharge,
      tracker: trackerFee > 0 ? trackerFee : null,
      subTotal,
      total,
      currency: paymentBreakdown?.currency || 'USD',
    };
  }, [orderAmount, platformFeeItem, dsrFeeItem, trackerCost, integrityTracker, rfqType, paymentBreakdown?.currency, setsendamount, setplatformamount]);

  // Use calculated breakdown or fallback to prop
  const finalPaymentBreakdown = calculatedPaymentBreakdown || paymentBreakdown;

  // Get order status from API or use prop
  const orderStatusFromAPI = orderStatusData?.getCurrentOrderStatus?.data?.orderStatus;
  const finalCurrentStatus = orderStatusFromAPI;

  const handlePaymentModeChange = (mode: 'bank' | 'payx' | 'crbbank') => {
    setPaymentMode(mode);
    onPaymentModeChange?.(mode);
  };

  const handlePayClick = () => {
    if (paymentMode === 'crbbank') {
      // CRB pay-in: buyer pulls from own VERIFIED bank → no recipient-side gate.
      onPayClick?.('crbbank');
      return;
    }
    if (paymentMode === 'payx' && !hasPayXAccount) {
      toast.error('This user is currently not accepting payment via PayX.');
      return;
    }
    else if (paymentMode === 'bank' && !hasBankAccount) {
      toast.error('This user is currently not accepting payment via Direct Bank Transfer.');
      return;
    }
    if (paymentMode === 'bank') {
      if (setDirectOpen) {
        setDirectOpen(true);
      } else {
        // Fallback: call onPayClick if setDirectOpen is not provided
        onPayClick?.(paymentMode);
      }
    } else {
      onPayClick?.(paymentMode);
    }
  };


  const { loading: bankDetailsLoading, data: bankDetailsData, } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: {
      country: country || null
    }, skip: selectedPaymentMode === 'bank' ? false : true,
  });
  const adminBankDetails = bankDetailsData?.adminBankDetails?.bankList?.[0];

  return (
    <div className={styles.paymentSection}>
      {/* <div className={styles.paymentHeader}>
        <h2 className={styles.paymentTitle}>Complete your payment</h2>
        <div className={styles.currentOwner}>
          <span className={styles.ownerLabel}>Current Owner - {currentOwner}</span>
        </div>
      </div> */}

      {/* Status Tracker Component */}
      {!hideStatusTracker && (
        <RFQStatusTracker
          currentStatus={finalCurrentStatus}
          orderId={orderId}
          rfqId={rfqId}
          rfqType={rfqType}
          poId={poId}
          onPostSecondaryMarket={() => {
            // Navigate to secondary market listing page
            window.location.href = '/app/secondary-market';
          }}
          onStatusUpdate={onStatusUpdate}
        />
      )}

      <p className={styles.paymentInstruction}>
        {paymentInstruction}
      </p>

      {/* Payment Content - Two Columns */}
      <div className={styles.paymentContent}>
        {/* Left Panel: Price Breakdown */}
        <div className={styles.priceBreakdown}>
          <h3 className={styles.panelTitle}>Price Breakdown</h3>
          <hr className={styles.panelTitleLine} />
          {platformFeeLoading ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>Loading...</div>
          ) : (
            <>
              <div className={styles.priceList}>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>Item Subtotal:</span>
                  <span className={styles.priceLabel}>
                    {'$'} {integrityTracker && trackerCost
                      ? (parseFloat(String(orderAmount || 0)) - parseFloat(String(trackerCost))).toFixed(2)
                      : (orderAmount ? parseFloat(String(orderAmount)).toFixed(2) : finalPaymentBreakdown?.itemSubtotal.toFixed(2) || '0.00')}
                  </span>
                </div>
                {integrityTracker && trackerCost && (
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>Tracker Cost ({trackerNumber || 'N/A'}):</span>
                    <span className={styles.priceLabel}>
                      {'$'} {parseFloat(String(trackerCost)).toFixed(2)}
                    </span>
                  </div>
                )}
                {platformFeeItem && platformFeeItem.feeValue > 0 && rfqType !== 'secondary' && (
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>
                      Platform Fee ({platformFeeItem?.feeValue}%):
                    </span>
                    <span className={styles.priceLabel}>
                      {'$'} {finalPaymentBreakdown?.platformCharge.toFixed(2) || '0.00'}
                    </span>
                  </div>
                )}
                {rfqType === 'secondary' && dsrFeeItem && dsrFeeItem.feeValue > 0 && (
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>
                      Dsr Fee ({dsrFeeItem?.feeValue}%):
                    </span>
                    <span className={styles.priceLabel}>
                      {'$'} {finalPaymentBreakdown?.platformCharge.toFixed(2) || '0.00'}
                    </span>
                  </div>
                )}
              </div>
              <div className={styles.totalAmount}>
                <span className={styles.totalLabel}>Total:</span>
                <span className={styles.totalValue}>
                  {'$'} {finalPaymentBreakdown?.total.toFixed(2) || '0.00'}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Right Panel: Payment Mode Selection */}
        <div className={styles.paymentMode}>
          <h3 className={styles.panelTitle}>Select Payment Mode</h3>

          <div className={styles.paymentOptions}>
            <label
              className={`${styles.paymentOption} ${paymentMode === 'crbbank' ? styles.paymentOptionActive : ''}`}
            >
              <input
                type="radio"
                name="paymentMode"
                value="crbbank"
                checked={paymentMode === 'crbbank'}
                onChange={() => handlePaymentModeChange('crbbank')}
                className={styles.radioInput}
              />
              <img src={BANK_ICON.src} alt="Bank Icon" className={styles.optionIcon} />
              <span>Pay with Bank</span>
            </label>

            <label
              className={`${styles.paymentOption} ${paymentMode === 'bank' ? styles.paymentOptionActive : ''}`}
            >
              <input
                type="radio"
                name="paymentMode"
                value="bank"
                checked={paymentMode === 'bank'}
                onChange={() => handlePaymentModeChange('bank')}
                className={styles.radioInput}
              />
              <img src={BANK_ICON.src} alt="Bank Icon" className={styles.optionIcon} />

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
                onChange={() => handlePaymentModeChange('payx')}
                className={styles.radioInput}
              />

              <CreditCard size={20} className={styles.optionIcon} />
              <span>PayX</span>
            </label>
          </div>
          {/* Bank Details - Show when Direct Bank Transfer is selected */}
          {paymentMode === 'bank' && (
            <>
              {adminBankDetails?.accountDetails ? (
                <div className={styles.bankDetailsHtml}>
                  {parse(adminBankDetails?.accountDetails)}
                </div>
              ) : (
                <>  </>
              )}   </>
          )}   <hr className={styles.panelTitleLine} />
          <div className={styles.paymentNote}>
            Please ensure you mention your RFQ or Invoice Number in the payment reference. Once payment is completed, kindly Upload the transaction id or payment receipt for confirmation.
          </div>
          {/* Payment Button */}
          <div className={styles.paymentButtonContainer}>
            <button
              className={styles.payButtonPayment}
              onClick={handlePayClick}
              disabled={platformFeeLoading}
            >
              Pay {'$'} {finalPaymentBreakdown?.total.toFixed(2) || '0.00'}
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
