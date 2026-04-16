'use client';

import React, { useMemo } from 'react';
import { CreditCard, HelpCircle } from 'lucide-react';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { GET_PLATFORM_FEE, GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import { BANK_ICON } from 'apps/buyer/assets';
import styles from './ThirdPartyPaymentSection.module.css';

interface ThirdPartyPaymentSectionProps {
  orderAmount?: number;
  trackerCost?: number;
  integrityTracker?: boolean;
  country?: string;
  selectedPaymentMode: 'bank' | 'payx';
  onPaymentModeChange: (mode: 'bank' | 'payx') => void;
  onPayClick: (mode: 'bank' | 'payx') => void;
  setsendamount?: (amount: string) => void;
  setplatformamount?: (amount: string) => void;
  noShowFee?: number; // Optional no show fee from last order
  totalNetFedExCharge?: number; // FedEx shipping charge
  useNetChargeAsBase?: boolean; // If true, use totalNetFedExCharge as base instead of orderAmount
  isPayDisabled?: boolean;
}

export default function ThirdPartyPaymentSection({
  orderAmount = 0,
  trackerCost,
  integrityTracker = false,
  country,
  selectedPaymentMode,
  onPaymentModeChange,
  onPayClick,
  setsendamount,
  setplatformamount,
  noShowFee,
  totalNetFedExCharge = 0,
  useNetChargeAsBase = false,
  isPayDisabled = false,
}: ThirdPartyPaymentSectionProps) {
  // Get Platform Fee
  const { loading: platformFeeLoading, data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const Feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = Feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );

  // Get Bank Details
  const { loading: bankDetailsLoading, data: bankDetailsData } = useQuery(
    GET_ADMIN_BANK_DETAIL,
    {
      variables: {
        country: country || null,
      },
      skip: !country,
    }
  );

  const adminBankDetails = bankDetailsData?.adminBankDetails?.bankList?.[0];

  // Calculate price breakdown
  const paymentBreakdown = useMemo(() => {
    if (!platformFeeItem) {
      return {
        itemSubtotal: 0,
        platformFee: 0,
        trackerFee: 0,
        noShowFee: 0,
        totalNetFedExCharge: 0,
        subTotal: 0,
        total: 0,
      };
    }

    // If useNetChargeAsBase is true, use totalNetFedExCharge as base amount
    let baseAmount = 0;
    if (useNetChargeAsBase) {
      baseAmount = totalNetFedExCharge ? parseFloat(String(totalNetFedExCharge)) : 0;
    } else {
      // Original logic: Base amount is order amount (may include tracker if integrityTracker is true)
      const orderAmt = parseFloat(String(orderAmount));
      baseAmount = integrityTracker && trackerCost 
        ? orderAmt - parseFloat(String(trackerCost))
        : orderAmt;
    }
    
    const trackerFee = integrityTracker && trackerCost ? parseFloat(String(trackerCost)) : 0;
    
    // Calculate platform fees on the base amount
    const TotalPlatformFee = ((baseAmount * platformFeeItem?.feeValue) / 100);
    
    // No show fee (if provided)
    const noShowFeeAmount = noShowFee ? parseFloat(String(noShowFee)) : 0;
    
    // FedEx charge (only show separately if not using as base)
    const fedExCharge = useNetChargeAsBase ? 0 : (totalNetFedExCharge ? parseFloat(String(totalNetFedExCharge)) : 0);
    
    // Calculate totals
    const subTotal = baseAmount + TotalPlatformFee + noShowFeeAmount;
    const total = subTotal + trackerFee + fedExCharge;

    // Update parent component amounts
    if (setsendamount) {
      setsendamount((baseAmount + TotalPlatformFee + noShowFeeAmount).toFixed(2));
    }
    if (setplatformamount) {
      setplatformamount(TotalPlatformFee.toFixed(2));
    }

    return {
      itemSubtotal: baseAmount,
      platformFee: TotalPlatformFee,
      trackerFee: trackerFee,
      noShowFee: noShowFeeAmount,
      totalNetFedExCharge: fedExCharge,
      subTotal: subTotal,
      total: total,
    };
  }, [orderAmount, platformFeeItem, trackerCost, integrityTracker, noShowFee, totalNetFedExCharge, useNetChargeAsBase, setsendamount, setplatformamount]);

  const bankDetails = adminBankDetails ? {
    accountNumber: adminBankDetails.accountNumber,
    accountHolderName: adminBankDetails.accountHolderName || adminBankDetails.accountName,
    bankName: adminBankDetails.bankName,
    ifscCode: adminBankDetails.ifscCode,
    bankType: adminBankDetails.branchName || adminBankDetails.accountType || 'Current',
    accountType: adminBankDetails.accountType || 'Credit',
    routingNumber: adminBankDetails.routingNumber,
    swiftCode: adminBankDetails.swiftCode,
    ibanNumber: adminBankDetails.ibanNumber,
  } : null;

  return (
    <div className={styles.paymentSection}>
      {/* Price Breakdown */}
      <div className={styles.priceBreakdown}>
        <h3 className={styles.panelTitle}>Price Breakdown</h3>
        {platformFeeLoading ? (
          <div className={styles.loadingText}>Loading...</div>
        ) : (
          <>
            <div className={styles.priceList}>
              {useNetChargeAsBase ? (
                <>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>FedEx Shipping Charge:</span>
                    <span className={styles.priceValue}>
                      ${paymentBreakdown.itemSubtotal.toFixed(2)}
                    </span>
                  </div>
                  
                  {platformFeeItem && platformFeeItem.feeValue > 0 && (
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Platform Fee:</span>
                      <span className={styles.priceValue}>
                        ${paymentBreakdown.platformFee.toFixed(2)}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>Item subtotal:</span>
                    <span className={styles.priceValue}>
                      ${paymentBreakdown.itemSubtotal.toFixed(2)}
                    </span>
                  </div>
                  
                  {platformFeeItem && platformFeeItem.feeValue > 0 && (
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Platform Fee:</span>
                      <span className={styles.priceValue}>
                        ${paymentBreakdown.platformFee.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {noShowFee && noShowFee > 0 && (
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>
                        No Show Fee (Last Order)
                        <HelpCircle size={14} className={styles.helpIcon} />
                      </span>
                      <span className={styles.priceValue}>
                        ${paymentBreakdown.noShowFee.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {integrityTracker && trackerCost && (
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>Tracker Cost:</span>
                      <span className={styles.priceValue}>
                        ${paymentBreakdown.trackerFee.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {totalNetFedExCharge > 0 && (
                    <div className={styles.priceItem}>
                      <span className={styles.priceLabel}>FedEx Shipping Charge:</span>
                      <span className={styles.priceValue}>
                        ${paymentBreakdown.totalNetFedExCharge.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>SubTotal:</span>
                    <span className={styles.priceValue}>
                      USD {paymentBreakdown.subTotal.toFixed(2)}
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className={styles.totalAmount}>
              <span className={styles.totalLabel}>Total:</span>
              <span className={styles.totalValue}>
                ${paymentBreakdown.total.toFixed(2)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Select Payment Mode */}
      <div className={styles.paymentMode}>
        <h3 className={styles.panelTitle}>Select Payment Mode</h3>
        
        <div className={styles.paymentOptions}>
          <label 
            className={`${styles.paymentOption} ${selectedPaymentMode === 'bank' ? styles.paymentOptionActive : ''}`}
          >
            <input
              type="radio"
              name="paymentMode"
              value="bank"
              checked={selectedPaymentMode === 'bank'}
              onChange={() => onPaymentModeChange('bank')}
              className={styles.radioInput}
            />
            <img src={BANK_ICON.src} alt="Bank Icon" className={styles.optionIcon} />
            <span>Direct Bank Transfer</span>
          </label>
          
          <label 
            className={`${styles.paymentOption} ${selectedPaymentMode === 'payx' ? styles.paymentOptionActive : ''}`}
          >
            <input
              type="radio"
              name="paymentMode"
              value="payx"
              checked={selectedPaymentMode === 'payx'}
              onChange={() => onPaymentModeChange('payx')}
              className={styles.radioInput}
            />
            <CreditCard size={20} className={styles.optionIcon} />
            <span>PayX</span>
          </label>
        </div>

        {/* Bank Details - Show when Direct Bank Transfer is selected */}
        {selectedPaymentMode === 'bank' && (
          <div className={styles.bankDetailsSection}>
            {bankDetailsLoading ? (
              <div className={styles.loadingText}>Loading bank details...</div>
            ) : adminBankDetails?.accountDetails ? (
              <div className={styles.bankDetailsHtml}>
                {parse(adminBankDetails.accountDetails)}
              </div>
            ) : bankDetails ? (
              <div className={styles.bankDetails}>
                {bankDetails.accountNumber && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Account Number:</span>
                    <span className={styles.bankValue}>{bankDetails.accountNumber}</span>
                  </div>
                )}
                {bankDetails.accountHolderName && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Account Holder Name:</span>
                    <span className={styles.bankValue}>{bankDetails.accountHolderName}</span>
                  </div>
                )}
                {bankDetails.bankName && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Bank Name:</span>
                    <span className={styles.bankValue}>{bankDetails.bankName}</span>
                  </div>
                )}
                {bankDetails.ifscCode && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>IFSC Code:</span>
                    <span className={styles.bankValue}>{bankDetails.ifscCode}</span>
                  </div>
                )}
                {bankDetails.routingNumber && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Routing Number:</span>
                    <span className={styles.bankValue}>{bankDetails.routingNumber}</span>
                  </div>
                )}
                {bankDetails.swiftCode && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Swift Code:</span>
                    <span className={styles.bankValue}>{bankDetails.swiftCode}</span>
                  </div>
                )}
                {bankDetails.ibanNumber && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>IBAN Number:</span>
                    <span className={styles.bankValue}>{bankDetails.ibanNumber}</span>
                  </div>
                )}
                {bankDetails.bankType && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Bank Type:</span>
                    <span className={styles.bankValue}>{bankDetails.bankType}</span>
                  </div>
                )}
                {bankDetails.accountType && (
                  <div className={styles.bankDetailRow}>
                    <span className={styles.bankLabel}>Account type:</span>
                    <span className={styles.bankValue}>{bankDetails.accountType}</span>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}

        {/* Payment Instructions */}
        <div className={styles.paymentNote}>
          Please ensure you mention your RFQ or Invoice Number in the payment reference. Once payment is completed, kindly Upload the transaction id or payment receipt for confirmation.
        </div>

        {/* Payment Button */}
        <div className={styles.paymentButtonContainer}>
          <button 
            className={styles.payButton}
            onClick={() => onPayClick(selectedPaymentMode)}
            disabled={platformFeeLoading || isPayDisabled}
          >
            Pay ${paymentBreakdown.total.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}

