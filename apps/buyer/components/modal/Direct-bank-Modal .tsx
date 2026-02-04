'use client';
import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery } from '@apollo/client';
import parse from 'html-react-parser';
import { Storage } from 'aws-amplify';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';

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
  const getUserCountry = () => {
    const profile = window.localStorage.getItem('profile') || '';
    const ProfileData = JSON.parse(profile);
    const country = ProfileData?.country;
    return country;
  };
  const coountry = getUserCountry();
  const { loading: dataLoader, data } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: {
      country: country ? country : coountry,
    },
    skip: startWithReceipt,
  });
  const bankData = data?.adminBankDetails?.bankList;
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
console.log("receiptUrl",receiptUrl)
  return (
    <>
      {!showReceipt && (
        <div className="modal show d-block" style={{ background: '#00000080' }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative p-4 text-center">
              <div
                className="position-absolute"
                style={{ right: '8px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={onClose}
                />
              </div>

              <div className="d-flex flex-column gap-4 mt-4">
                <h4 className="modal-title mb-3">
                  Direct Bank Transfer Instructions
                </h4>
                {dataLoader ? (
                  <>
                    <div
                      className="d-flex justify-content-center align-items-center h-100"
                      style={{ minHeight: '300px' }}
                    >
                      <div
                        className="spinner-border primary"
                        role="status"
                      ></div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-start px-3">
                      {bankData?.length > 0 &&
                        parse(bankData?.[0]?.accountDetails)}

                      <hr />
                      <p className="text-muted">
                        Please ensure you mention your RFQ or Invoice Number in
                        the payment reference. Once payment is completed, kindly
                        Upload the transaction id or payment receipt for
                        confirmation.
                      </p>
                    </div>

                    <button
                      className="btn btn-dark mt-2 px-5 py-2"
                      onClick={() => {
                        setShowReceipt(true);
                      }}
                    >
                      I had made the payment
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      {showReceipt && (
        <div className="modal show d-block" style={{ background: '#00000080' }}>
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative p-4 text-center">
              <div
                className="position-absolute"
                style={{ right: '8px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={onClose}
                />
              </div>

              <h4 className="modal-title mb-3">
                Upload Receipt and Transaction ID
              </h4>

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
                  console.log("Submitting direct transfer with values:", {
                    transactionId: values.transactionId,
                    receiptUrl: receiptUrl
                  });
                  try {
                    await onSubmit({ transactionId: values.transactionId, receiptUrl });
                    // Don't close modal here - let parent handle it after API success
                  } catch (error) {
                    console.error("Error in onSubmit:", error);
                    toast.error('Failed to submit payment');
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {({ setFieldValue, values, isValid, errors, touched, handleSubmit }) => (
                  <Form onSubmit={handleSubmit}>
                    <div className="form-group text-start mb-3">
                      <label>
                        Transaction ID{' '}
                        <span className="form-label-required">*</span>
                      </label>
                      <Field
                        name="transactionId"
                        className="form-control"
                        placeholder="Enter transaction ID"
                      />
                      <div className="text-danger text-sm">
                        <ErrorMessage name="transactionId" />
                      </div>
                    </div>

                    <div className="form-group text-start mb-4">
                      <label>
                        Upload Payment Receipt
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        name="paymentReceipt"
                        type="file"
                        className="form-control"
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
                      <div className="text-danger text-sm">
                        <ErrorMessage name="paymentReceipt" />
                      </div>
                      {!receiptUrl && touched.paymentReceipt && errors.paymentReceipt && (
                        <div className="text-danger text-sm">Please upload a receipt</div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="btn btn-success px-5 py-2"
                      disabled={
                        !receiptUrl || !values?.transactionId?.trim()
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
