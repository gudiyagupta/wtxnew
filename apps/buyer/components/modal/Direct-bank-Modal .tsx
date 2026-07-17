'use client';
import React, { useState, useRef } from 'react';
import { X } from 'lucide-react';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { Storage } from 'aws-amplify';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import styles from './payment-animation.module.css';

type PaymentModalProps = {
  onClose: () => void;
  onSubmit: any;
  country?: any;
  startWithReceipt?: boolean;
};

const validationSchema = Yup.object({
  transactionId: Yup.string().required('Transaction ID is required'),
  paymentReceipt: Yup.string(),
});

const DirectBankModal: React.FC<PaymentModalProps> = ({
  onClose,
  onSubmit,
  country,
  startWithReceipt = false,
}) => {
  const [showReceipt, setShowReceipt] = useState(startWithReceipt);
  const [receiptUrl, setReceiptUrl] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  const [transactionIdValue, setTransactionIdValue] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getUserCountry = () => {
    const profile = window.localStorage.getItem('profile') || '';
    const ProfileData = JSON.parse(profile);
    return ProfileData?.country;
  };
  const coountry = getUserCountry();

  const { loading: dataLoader, data } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: { country: country ? country : coountry },
    skip: startWithReceipt,
  });
  const bankData = data?.adminBankDetails?.bankList;

  const handleFileUpload = async (file: File, setFieldValue: any) => {
    setIsUploading(true);
    setUploadProgress(0);
    const toastId = toast.loading('Uploading receipt…');
    try {
      const ext = file.name.split('.').pop();
      const stored = await Storage.put(
        `WTX-${Math.random().toString(36).substring(2, 15)}.${ext}`,
        file,
        {
          contentType: file.type,
          progressCallback: (progress: { loaded: number; total: number }) => {
            setUploadProgress(Math.round((progress.loaded / progress.total) * 100));
          },
        }
      );
      const url = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (url as string).split('?')[0];
      setFieldValue('paymentReceipt', cleanUrl);
      setReceiptUrl(cleanUrl);
      setFileName(file.name);
      toast.success('Receipt uploaded!');
    } catch {
      toast.error('Failed to upload file');
      setUploadProgress(0);
    } finally {
      toast.dismiss(toastId);
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, setFieldValue: any) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setReceiptUrl('');
      setFileName('');
      setFieldValue('paymentReceipt', '');
      handleFileUpload(file, setFieldValue);
    }
  };

  const isTransactionIdFilled = transactionIdValue.trim().length > 0;
  const isReceiptUploaded = Boolean(receiptUrl);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '540px' }} role="document">
        <div className={styles.customModal}>

          {/* Coloured header with step bar */}
          <div className={styles.modalHeader}>
            <div className={styles.modalHeaderAccent} />
            <div className={styles.modalHeaderAccent2} />

            {/* Close button */}
            <button className={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
              <X size={12} />
            </button>

            {/* Step progress bar — always visible */}
            <div className={styles.stepBar}>
              <div className={styles.stepItem}>
                <div className={`${styles.stepDot} ${isTransactionIdFilled ? styles.stepDotDone : styles.stepDotActive}`}>
                  {isTransactionIdFilled ? '✓' : '1'}
                </div>
                <span className={`${styles.stepLabel} ${styles.stepLabelActive}`}>Instructions</span>
              </div>
              <div className={`${styles.stepLine} ${styles.stepLineActive}`} />
              <div className={styles.stepItem}>
                <div className={`${styles.stepDot} ${isReceiptUploaded ? styles.stepDotDone : styles.stepDotActive}`}>
                  {isReceiptUploaded ? '✓' : '2'}
                </div>
                <span className={`${styles.stepLabel} ${styles.stepLabelActive}`}>Upload Receipt</span>
              </div>
            </div>
          </div>

          {/* ── Step 1: Bank Instructions ── */}
          {!showReceipt && (
            <div className={`${styles.stepContent} ${styles.modalBody}`}>
              <p className={styles.modalTitle}>Direct Bank Transfer Instructions</p>
              <p className={styles.modalSubtitle}>Transfer to the account below, then upload your receipt.</p>
              {dataLoader ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div className="spinner-border" role="status" style={{ color: '#1FC16B' }} />
                </div>
              ) : (
                <>
                  {bankData?.length > 0 && (
                    <div className={styles.bankBox}>{parse(bankData[0].accountDetails)}</div>
                  )}
                  <div className={styles.infoNote}>
                    Please mention your RFQ or Invoice Number in the payment reference. Once done, upload your transaction ID or receipt for confirmation.
                  </div>
                  <button
                    className={styles.primaryBtn}
                    type="button"
                    onClick={() => setShowReceipt(true)}
                  >
                    I have made the payment →
                  </button>
                </>
              )}
            </div>
          )}

          {/* ── Step 2: Upload Receipt ── */}
          {showReceipt && (
            <div className={`${styles.stepContent} ${styles.modalBody}`}>
              <p className={styles.modalTitle}>Upload Receipt</p>
              <p className={styles.modalSubtitle}>Upload your transaction receipt to confirm payment.</p>

              <Formik
                initialValues={{ transactionId: '', paymentReceipt: '' }}
                validationSchema={validationSchema}
                validateOnChange={false}
                validateOnBlur={false}
                onSubmit={async (values, { setSubmitting }) => {
                  setSubmitting(true);
                  if (!receiptUrl) {
                    toast.error('Please upload a receipt first');
                    setSubmitting(false);
                    return;
                  }
                  if (!values.transactionId?.trim()) {
                    toast.error('Please enter transaction ID');
                    setSubmitting(false);
                    return;
                  }
                  try {
                    await onSubmit({ transactionId: values.transactionId, receiptUrl });
                    onClose();
                  } catch {
                    toast.error('Failed to submit payment');
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ setFieldValue, values, isSubmitting }) => (
                  <Form>
                    {/* Transaction ID */}
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Transaction ID <span className={styles.required}>*</span>
                      </label>
                      <Field name="transactionId">
                        {({ field }: any) => (
                          <input
                            {...field}
                            className={styles.formInput}
                            placeholder="Enter transaction ID"
                            onChange={(e) => {
                              field.onChange(e);
                              setTransactionIdValue(e.target.value);
                            }}
                          />
                        )}
                      </Field>
                      <div className={styles.errorText}>
                        <ErrorMessage name="transactionId" />
                      </div>
                    </div>

                    {/* Upload zone */}
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                        Payment Receipt <span className={styles.required}>*</span>
                      </label>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0];
                          if (file) {
                            setReceiptUrl('');
                            setFileName('');
                            setFieldValue('paymentReceipt', '');
                            handleFileUpload(file, setFieldValue);
                          }
                        }}
                      />

                      {/* Drag-and-drop zone (hidden after upload) */}
                      {!receiptUrl && !isUploading && (
                        <div
                          className={`${styles.uploadZone} ${isDragging ? styles.uploadZoneDragging : ''}`}
                          onClick={() => fileInputRef.current?.click()}
                          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => handleDrop(e, setFieldValue)}
                        >
                          <span className={styles.uploadIcon}>📎</span>
                          <p className={styles.uploadText}>Drag &amp; drop or click to upload</p>
                          <p className={styles.uploadHint}>PNG, JPG, PDF — max 10 MB</p>
                        </div>
                      )}

                      {/* Upload progress bar */}
                      {isUploading && (
                        <div className={styles.progressWrapper}>
                          <div className={styles.progressHeader}>
                            <span className={styles.progressFileName}>{fileName}</span>
                            <span className={styles.progressPercent}>{uploadProgress}%</span>
                          </div>
                          <div className={styles.progressTrack}>
                            <div
                              className={styles.progressBar}
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Compact row after upload done */}
                      {receiptUrl && !isUploading && (
                        <div className={styles.uploadedRow}>
                          <span className={styles.uploadedRowIcon}>📎</span>
                          <span className={styles.uploadedRowName}>{fileName}</span>
                          <button
                            type="button"
                            className={styles.uploadedRowChange}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            Change
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className={styles.primaryBtn}
                      disabled={!receiptUrl || !values.transactionId?.trim() || isSubmitting}
                    >
                      {isSubmitting ? 'Submitting…' : 'Submit Payment'}
                    </button>
                  </Form>
                )}
              </Formik>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default DirectBankModal;
