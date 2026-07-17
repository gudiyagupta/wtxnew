'use client';
import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { Storage } from 'aws-amplify';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';

type UploadReceiptModalProps = {
  onClose: () => void;
  onSubmit: (data: { transactionId: string; receiptUrl: string }) => void;
};

const validationSchema = Yup.object({
  transactionId: Yup.string().required('Transaction ID is required'),
  paymentReceipt: Yup.string().required('Payment Receipt is required'),
});

const UploadReceiptModal: React.FC<UploadReceiptModalProps> = ({
  onClose,
  onSubmit,
}) => {
  const [receiptUrl, setReceiptUrl] = useState<string>('');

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
    <div
      className="modal show d-block"
      style={{ background: '#00000080', zIndex: 100000 }}
    >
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
              <Form>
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
                </div>

                <button
                  type="submit"
                  className="btn btn-success px-5 py-2"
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
  );
};

export default UploadReceiptModal;

