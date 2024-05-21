'use client';
import React, { useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { GET_BANK_DETAILS } from '../../../graphql/queries/index';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';

const BankDetails = () => {
  const { data, loading, error } = useQuery(GET_BANK_DETAILS, {
    variables: { ppdId: '0' },
  });

  const validationSchema = Yup.object().shape({
    recipientName: Yup.string().required('Name of the recipient is required!'),
    addressOfRecipient: Yup.string().required(
      'Address of the recipient is required!'
    ),
    bankName: Yup.string().required('Name of the bank is required!'),
    bankCode: Yup.string().required('Bank BIC/SWIFT Code is required!'),
    branchName: Yup.string().required('Branch name is required!'),
    accountType: Yup.string().required('Account type is required!'),
    accountNumber: Yup.string().required('Account number is required!'),
  });

  useEffect(() => {
    if (error) {
      const networkError = error.networkError as any;
      if (networkError?.result?.errors?.[0]?.message) {
        toast.error(networkError.result.errors[0].message);
      } else {
        toast.error('An unknown error occurred.');
      }
    }
  }, [error]);

  const initialValues = {
    recipientName: data?.getBankDetails?.data?.recipientName || '',
    addressOfRecipient: data?.getBankDetails?.data?.addressOfRecipient || '',
    bankName: data?.getBankDetails?.data?.bankName || '',
    bankCode: data?.getBankDetails?.data?.bankCode || '',
    branchName: data?.getBankDetails?.data?.branchName || '',
    accountType: data?.getBankDetails?.data?.accountType || '',
    accountNumber: data?.getBankDetails?.data?.accountNumber || '',
  };

  // TODO: Edit Details Data Here
  const handleSubmit = (values: any) => {
    // console.log(values);
  };

  return (
    <Spinner show={loading ? true : false}>
      <div className="container-fluid mt-5">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ values }) => (
            <Form className="row">
              <div className="col-md-12 col-sm-6 mb-3">
                <div className="row">
                  <div className="col-sm-8">
                    <h5>Bank Details</h5>
                  </div>

                  <div className="col-sm-4">
                    <button className="bankDetails-edit-Btn" type="submit">
                      Edit Details
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="recipientName">
                    <span className="form-label-custom">
                      Name of the recipient
                    </span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="recipientName"
                    className="form-control custom-input w-50"
                    name="recipientName"
                    placeholder="John Smith"
                  />
                  <ErrorMessage
                    name="recipientName"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label
                    className="form-label-custom"
                    htmlFor="addressOfRecipient"
                  >
                    <span className="form-label-custom">
                      Address of the recipient
                    </span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="addressOfRecipient"
                    className="form-control custom-input w-50"
                    name="addressOfRecipient"
                    placeholder="12 Street, 4 Nevada, NY, USA - 66523"
                  />
                  <ErrorMessage
                    name="addressOfRecipient"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="bankName">
                    <span className="form-label-custom">Name of the Bank</span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="bankName"
                    className="form-control custom-input w-50"
                    name="bankName"
                    placeholder="ICICI Bank"
                  />
                  <ErrorMessage
                    name="bankName"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="bankCode">
                    <span className="form-label-custom">
                      Bank BIC/SWIFT Code
                    </span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="bankCode"
                    className="form-control custom-input w-50"
                    name="bankCode"
                    placeholder="IC4255"
                  />
                  <ErrorMessage
                    name="bankCode"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="branchName">
                    <span className="form-label-custom">Branch Name</span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="branchName"
                    className="form-control custom-input w-50"
                    name="branchName"
                    placeholder="Nev"
                  />
                  <ErrorMessage
                    name="branchName"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="accountType">
                    <span className="form-label-custom">Account Type</span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="accountType"
                    className="form-control custom-input w-50"
                    name="accountType"
                    placeholder="Current"
                  />
                  <ErrorMessage
                    name="accountType"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-3">
                  <label className="form-label-custom" htmlFor="accountNumber">
                    <span className="form-label-custom">Account Number</span>
                    <span className="form-label-required">*</span>
                  </label>
                  <Field
                    type="text"
                    id="accountNumber"
                    className="form-control custom-input w-50"
                    name="accountNumber"
                    placeholder="1234567879"
                  />
                  <ErrorMessage
                    name="accountNumber"
                    component="div"
                    className="text-danger pt-2"
                  />
                </div>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </Spinner>
  );
};

export default BankDetails;
