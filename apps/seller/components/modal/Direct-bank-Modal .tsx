'use client';
import React, { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { Storage } from 'aws-amplify';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
// custom
import CloseIcon from '../../assets/Close.png';
import BankIcon from '../../assets/bankicon.png';
import PayxIcon from '../../assets/atm-card 1.png';
import styles from './directBankModal.module.css';
// api
import { GET_ADMIN_BANK_DETAIL } from 'apps/seller/graphql/mutation/direct-bank';

type PaymentModalProps = {
  SellerDetail: any;
  onClose: () => void;
  onSubmit: any;
  onPayx?: () => void;
  // Pre-payment readiness check for the direct rail. Runs when the user clicks
  // "Pay" on the direct summary step. Resolve true to advance to the bank
  // instructions/upload step; resolve false when the parent has taken over
  // (e.g. opened the add-bank confirmation) and the modal should not advance.
  onDirectPay?: () => Promise<boolean>;
  // Disables the Pay buttons while a readiness check is in flight.
  payLoading?: boolean;
  trackerCount?: number;
  trackerCost?: number;
  platformFeePercent?: number;
  platformFeeAmount?: number;
  totalAmount?: number;
};

const validationSchema = Yup.object({
  transactionId: Yup.string().required('Transaction ID is required'),
  paymentReceipt: Yup.string().required('Payment Receipt is required'),
});

const extractAccountRows = (html?: string) => {
  if (!html) return [];
  const text = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ');

  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split(':');
      const value = rest.join(':').trim();
      return {
        label: label.trim(),
        value,
      };
    });
};

const DirectBankModal: React.FC<PaymentModalProps> = ({
  SellerDetail,
  onClose,
  onSubmit,
  onPayx,
  onDirectPay,
  payLoading,
  trackerCount,
  trackerCost,
  platformFeePercent,
  platformFeeAmount,
  totalAmount,
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'direct' | 'payx'>('direct');
  const [directStep, setDirectStep] = useState<'summary' | 'upload'>('summary');
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptUrl, setReceiptUrl] = useState<string>('');

  // Direct-rail "Pay" click: run the readiness check (if provided) before
  // advancing to the bank instructions step. If the check fails / the parent
  // takes over, stay on the summary step.
  const handleDirectSummaryPay = async () => {
    if (onDirectPay) {
      const ready = await onDirectPay();
      if (!ready) return;
    }
    setDirectStep('upload');
  };

  const { loading: dataLoader, data } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: {
      country: SellerDetail?.country ||"US",
    },
  });

  const bankData = data?.adminBankDetails?.bankList;
  const accountDetails = bankData?.[0]?.accountDetails || '';
  const accountRows = useMemo(() => extractAccountRows(accountDetails), [accountDetails]);
  const formatAmount = (value?: number) =>
    typeof value === 'number' ? `$ ${value.toFixed(2)}` : '--';

  const renderPriceBreakdown = (
    buttonLabel: string,
    buttonAction?: () => void,
    showTerms = false,
    buttonDisabled = false
  ) => (
    <>
      <div className={styles.payxCard}>
        <div className={styles.payxHeader}>Price breakdown</div>
        <div className={styles.payxDivider} />
        <div className={styles.payxRow}>
          <span>
            Tracker Cost{typeof trackerCount === 'number' ? ` (${trackerCount})` : ''}
          </span>
          <span>{formatAmount(trackerCost)}</span>
        </div>
        <div className={styles.payxRow}>
          <span>
            Platform Fee{typeof platformFeePercent === 'number' ? ` (${platformFeePercent}%)` : ''}
          </span>
          <span>{formatAmount(platformFeeAmount)}</span>
        </div>
        <div className={styles.payxDivider} />
        <div className={`${styles.payxRow} ${styles.payxTotalRow}`}>
          <span>To Pay</span>
          <span>{formatAmount(totalAmount)}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          className={styles.primaryButton}
          type="button"
          onClick={buttonAction}
          disabled={buttonDisabled}
        >
          {buttonDisabled ? 'Please wait…' : buttonLabel}
        </button>
      </div>

      {showTerms && (
        <p className={styles.termsText}>
          By completing this payment, you agree to our{' '}
          <span className={styles.termsLink}>Terms & Services</span> and{' '}
          <span className={styles.termsLink}>Privacy Policy</span>.
        </p>
      )}
    </>
  );

  const handleFileUpload = async (file: File, setFieldValue: any) => {
    const toastId = toast.loading('Uploading in progress...');
    try {
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name
          .split('.')
          .pop()}`,
        file,
        { contentType: file.type }
      );
      const url = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = url.split('?')[0];
      setFieldValue('paymentReceipt', cleanUrl);
      setReceiptUrl(cleanUrl);
      toast.success('Receipt uploaded!');
    } catch (err) {
      toast.error('Failed to upload file');
    } finally {
      toast.dismiss(toastId);
    }
  };

  return (
    <>
      {!showReceipt && (
        <div className={styles.backdrop}>
          <div className={styles.dialog} role="document">
            <div className={styles.modal}>
              <button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close">
                <img src={CloseIcon.src} alt="close" className={styles.closeIcon} />
              </button>

              <h2 className={styles.title}>
                {paymentMethod === 'payx' ? 'Complete your payment' : 'Direct Bank Transfer Instructions'}
              </h2>

              <div className={styles.tabs} role="radiogroup" aria-label="Payment method">
                <label className={`${styles.tab} ${paymentMethod === 'direct' ? styles.tabActive : ''}`}>
                  <input
                    className={styles.tabRadio}
                    type="radio"
                    name="paymentMethod"
                    value="direct"
                    checked={paymentMethod === 'direct'}
                    onChange={() => {
                      setPaymentMethod('direct');
                      setDirectStep('summary');
                    }}
                  />
                  <img src={BankIcon.src} alt="" className={styles.tabIconImage} aria-hidden />
                  Direct Bank Transfer
                </label>
                <label className={`${styles.tab} ${paymentMethod === 'payx' ? styles.tabActive : ''}`}>
                  <input
                    className={styles.tabRadio}
                    type="radio"
                    name="paymentMethod"
                    value="payx"
                    checked={paymentMethod === 'payx'}
                    onChange={() => setPaymentMethod('payx')}
                  />
                  <img src={PayxIcon.src} alt="" className={styles.tabIconImage} aria-hidden />
                  PayX
                </label>
              </div>

              {paymentMethod === 'direct' ? (
                directStep === 'summary' ? (
                  renderPriceBreakdown(
                    typeof totalAmount === 'number' ? `Pay ${formatAmount(totalAmount)}` : 'Pay',
                    handleDirectSummaryPay,
                    true,
                    payLoading
                  )
                ) : (
                  dataLoader ? (
                    <div className={styles.loader}>
                      <div className="spinner-border text-primary" role="status"></div>
                    </div>
                  ) : (
                    <>
                      <div className={styles.detailsCard}>
                        {accountRows.length > 0 ? (
                          accountRows.map((row, index) => (
                            <div key={`${row.label}-${index}`} className={styles.detailRow}>
                              <span className={styles.detailLabel}>{row.label}</span>
                              <span className={styles.detailValue}>{row.value}</span>
                            </div>
                          ))
                        ) : (
                          <div className={styles.detailsFallback}>
                            {accountDetails ? parse(accountDetails) : null}
                          </div>
                        )}
                      </div>

                      <p className={styles.helperText}>
                        Please ensure you mention your RFQ or Invoice Number in the payment reference. Once payment is
                        completed, kindly Upload the transaction id or payment receipt for confirmation.
                      </p>

                      <div className={styles.actions}>
                        <button
                          className={styles.primaryButton}
                          onClick={() => {
                            setShowReceipt(true);
                          }}
                        >
                          I have made the payment
                        </button>
                      </div>
                    </>
                  )
                )
              ) : (
                renderPriceBreakdown(
                  typeof totalAmount === 'number' ? `Pay ${formatAmount(totalAmount)}` : 'Pay',
                  onPayx,
                  true,
                  payLoading
                )
              )}
            </div>
          </div>
        </div>
      )}
      {showReceipt && (
        <div className={styles.backdrop}>
          <div className={styles.dialog} role="document">
            <div className={styles.modal}>
              <button className={styles.closeButton} type="button" onClick={onClose} aria-label="Close">
                <img src={CloseIcon.src} alt="close" className={styles.closeIcon} />
              </button>

              <h2 className={styles.title}>Upload Receipt / Transaction ID</h2>

              <Formik
                initialValues={{ transactionId: '', paymentReceipt: '' }}
                validationSchema={validationSchema}
                onSubmit={(values) => {
                  if (!receiptUrl) {
                    toast.error('Please upload a receipt first');
                    return;
                  }
                  onSubmit({ transactionId: values.transactionId, receiptUrl });
                  onClose();
                }}
              >
                {({ setFieldValue, values }) => (
                  <Form className={styles.form}>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Transaction ID <span className={styles.required}>*</span>
                      </label>
                      <Field
                        name="transactionId"
                        className={styles.formControl}
                        placeholder="Enter transaction ID"
                      />
                      <div className={styles.errorText}>
                        <ErrorMessage name="transactionId" />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Upload Payment Receipt <span className={styles.required}>*</span>
                      </label>
                      <input
                        name="paymentReceipt"
                        type="file"
                        className={styles.formControl}
                        onChange={(e) => {
                          if (e?.currentTarget?.files?.[0]) {
                            setReceiptUrl('');
                            setFieldValue('paymentReceipt', '');
                            handleFileUpload(
                              e?.currentTarget?.files?.[0],
                              setFieldValue
                            );
                          }
                        }}
                      />
                      <div className={styles.errorText}>
                        <ErrorMessage name="paymentReceipt" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className={styles.primaryButton}
                      disabled={
                        !values?.paymentReceipt || !values?.transactionId
                      }
                    >
                      Submit
                    </button>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DirectBankModal;
