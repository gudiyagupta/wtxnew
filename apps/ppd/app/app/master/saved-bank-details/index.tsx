'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import saveBankValidation from '../../../../validations/saveBankValidation';

const SavedBankDetails = (props: any) => {
  const initialValues = {
    name: '',
    address: '',
    bank_name: '',
    bank_bic: '',
    branch_name: '',
    account_type: '',
    account_number: '',
  };
  const router = useRouter();
  return (
    <div className="table-tabs rounded rf-det-container position-relative">
      <div className="d-flex justify-content-between detail-top-box2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Save Bank Details</h5>
        </div>
      </div>
      <Formik
        initialValues={initialValues}
        enableReinitialize
        validationSchema={saveBankValidation}
        onSubmit={(values) => {
          toast.success('Added Sucessfully!');
          // handleLoginSubmit(values);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          handleSubmit,
          isValid,
          dirty,
          /* and other goodies */
        }) => (
          <>
            <form onSubmit={handleSubmit}>
              <div className="container mt-5">
                <div className="row">
                  <div className="col-lg-6">
                    <h2 className="address_type_title">Bank Details</h2>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Name of the Recipient
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        className="form-control custom-input"
                        name="name"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.name}
                      />
                      {errors.name && touched.name && errors.name && (
                        <p className="text-danger">{errors?.name}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Address of the Recipient
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="address"
                        className="form-control custom-input"
                        name="address"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.address}
                      />
                      {errors.address && touched.address && errors.address && (
                        <p className="text-danger">{errors?.address}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Name of the Bank
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="bank_name"
                        className="form-control custom-input"
                        name="bank_name"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.bank_name}
                      />
                      {errors.bank_name &&
                        touched.bank_name &&
                        errors.bank_name && (
                          <p className="text-danger">{errors?.bank_name}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Bank BIC/SWIFT Code
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="bank_bic"
                        className="form-control custom-input"
                        name="bank_bic"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.bank_bic}
                      />
                      {errors.bank_bic &&
                        touched.bank_bic &&
                        errors.bank_bic && (
                          <p className="text-danger">{errors?.bank_bic}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Branch Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="branch_name"
                        className="form-control custom-input"
                        name="branch_name"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.branch_name}
                      />
                      {errors.branch_name &&
                        touched.branch_name &&
                        errors.branch_name && (
                          <p className="text-danger">{errors?.branch_name}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Account Type</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="account_type"
                        className="form-control custom-input"
                        name="account_type"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.account_type}
                      />
                      {errors.account_type &&
                        touched.account_type &&
                        errors.account_type && (
                          <p className="text-danger">{errors?.account_type}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Account Number
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="account_number"
                        className="form-control custom-input"
                        name="account_number"
                        onChange={(e) => {
                          handleChange(e);
                        }}
                        value={values.account_number}
                      />
                      {errors.account_number &&
                        touched.account_number &&
                        errors.account_number && (
                          <p className="text-danger">
                            {errors?.account_number}
                          </p>
                        )}
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-absol"
                  style={{ background: '#183B59' }}
                >
                  Save
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default SavedBankDetails;
