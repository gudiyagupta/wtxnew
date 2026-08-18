'use client';

import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { BANK_ICON } from 'apps/buyer/assets';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import styles from './DirectPaymentSection.module.css';

export type PayxBreakdownRow = {
  label: string;
  value: string;
  isTotal?: boolean;
};

interface DirectPaymentSectionProps {
  payCtaLabel: string;
  country?: string | null;
  disabled?: boolean;
  /** Shows an in-button spinner while a pay action is in flight. */
  loading?: boolean;
  payxBreakdown?: PayxBreakdownRow[] | null;
  onPayClick: (paymentMode: 'bank' | 'payx') => void;
}

const DirectPaymentSection = ({
  payCtaLabel,
  country,
  disabled,
  loading = false,
  payxBreakdown,
  onPayClick,
}: DirectPaymentSectionProps) => {
  const [paymentMode, setPaymentMode] = useState<'bank' | 'payx'>('bank');

  const { data: bankData, loading: bankLoading } = useQuery(
    GET_ADMIN_BANK_DETAIL,
    {
      variables: { country: country || undefined },
      skip: paymentMode !== 'bank',
    }
  );
  const adminBankDetails = bankData?.adminBankDetails?.bankList?.[0];

  return (
    <div className={styles.section}>
      <h3 className={styles.title}>Select Payment Mode</h3>

      <div className={styles.options}>
        <label
          className={`${styles.option} ${
            paymentMode === 'bank' ? styles.optionActive : ''
          }`}
        >
          <input
            type="radio"
            name="directPaymentMode"
            value="bank"
            checked={paymentMode === 'bank'}
            onChange={() => setPaymentMode('bank')}
            className={styles.radio}
          />
          <img src={BANK_ICON.src} alt="Bank Icon" className={styles.icon} />
          <span>Direct Bank Transfer</span>
        </label>

        <label
          className={`${styles.option} ${
            paymentMode === 'payx' ? styles.optionActive : ''
          }`}
        >
          <input
            type="radio"
            name="directPaymentMode"
            value="payx"
            checked={paymentMode === 'payx'}
            onChange={() => setPaymentMode('payx')}
            className={styles.radio}
          />
          <CreditCard size={20} className={styles.icon} />
          <span>PayX</span>
        </label>
      </div>

      {paymentMode === 'payx' && !!payxBreakdown?.length && (
        <>
          <hr className={styles.divider} />
          <div className={styles.payxBreakdown}>
            {payxBreakdown.map((row) =>
              row.isTotal ? (
                <div key={row.label} className={styles.payxTotal}>
                  <span>{row.label}</span>
                  <span>{row.value}</span>
                </div>
              ) : (
                <div key={row.label} className={styles.payxRow}>
                  <span className={styles.payxRowLabel}>{row.label}</span>
                  <span>{row.value}</span>
                </div>
              )
            )}
          </div>
        </>
      )}

      {paymentMode === 'bank' && adminBankDetails && (
        <>
          <hr className={styles.divider} />
          <div className={styles.bankDetails}>
            {adminBankDetails.accountDetails ? (
              <div>{parse(adminBankDetails.accountDetails)}</div>
            ) : (
              <>
                {adminBankDetails.accountNumber && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>Account Number:</span>
                    <span>{adminBankDetails.accountNumber}</span>
                  </div>
                )}
                {(adminBankDetails.accountHolderName ||
                  adminBankDetails.accountName) && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>
                      Account Holder Name:
                    </span>
                    <span>
                      {adminBankDetails.accountHolderName ||
                        adminBankDetails.accountName}
                    </span>
                  </div>
                )}
                {adminBankDetails.bankName && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>Bank Name:</span>
                    <span>{adminBankDetails.bankName}</span>
                  </div>
                )}
                {adminBankDetails.ifscCode && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>IFSC Code :-</span>
                    <span>{adminBankDetails.ifscCode}</span>
                  </div>
                )}
                {adminBankDetails.swiftCode && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>SWIFT Code:</span>
                    <span>{adminBankDetails.swiftCode}</span>
                  </div>
                )}
                {adminBankDetails.ibanNumber && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>IBAN Number:</span>
                    <span>{adminBankDetails.ibanNumber}</span>
                  </div>
                )}
                {adminBankDetails.accountType && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>Bank Type:</span>
                    <span>{adminBankDetails.accountType}</span>
                  </div>
                )}
                {adminBankDetails.branchName && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>Branch Name:</span>
                    <span>{adminBankDetails.branchName}</span>
                  </div>
                )}
                {adminBankDetails.accountType && (
                  <div className={styles.row}>
                    <span className={styles.rowLabel}>Account type:</span>
                    <span>{adminBankDetails.accountType}</span>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      <hr className={styles.divider} />
      <p className={styles.note}>
        Please ensure you mention your RFQ or Invoice Number in the payment
        reference. Once payment is completed, kindly{' '}
        <span style={{ color: '#0f68de' }}>Upload</span> the transaction id or
        payment receipt for confirmation.
      </p>

      <button
        className={styles.payButton}
        onClick={() => onPayClick(paymentMode)}
        disabled={disabled || bankLoading || loading}
      >
        {loading ? (
          <span className={styles.payButtonLoading}>
            <span className={styles.spinner} aria-hidden="true" />
            Processing...
          </span>
        ) : (
          payCtaLabel
        )}
      </button>
    </div>
  );
};

export default DirectPaymentSection;
