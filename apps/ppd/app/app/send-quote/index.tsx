'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Formik } from 'formik';
import { toast } from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import sendQuoteValidation from '../../../validations/sendQuoteValidation';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';
import 'react-datepicker/dist/react-datepicker.css';

const SendQuoteControl = (props: any) => {
  const { params } = props;
  const router = useRouter();

  const [open, setOpen] = useState(false);

  return (
    <motion.div
      className="table-tabs rounded rf-det-container position-relative"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        className="d-flex justify-content-between detail-top-box2"
        variants={pageChildVariants}
      >
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">New Quotation</h5>
        </div>
      </motion.div>
      <motion.div variants={pageChildVariants}>
      <Formik
        initialValues={{
          material_by: '',
          expected_packaging: '',
          insurance_by: '',
          expected_delivery_vehicle: '',
          expected_start_date: '',
          delivery_date: '',
          payment_terms: '',
          payment_method: '',
          packaging_processing_charges: '',
          distribution_charges: '',
          insurance_charges: '',
          gst_charges: '',
          total_amount: '',
          before_po_acceptance: '',
          before_packaging_starts: '',
          before_pickup: '',
          before_delivery: '',
          other_instruction: '',
          attach_from_master: '',
          attach_new: '',
          images: [],
        }}
        enableReinitialize
        validationSchema={sendQuoteValidation}
        onSubmit={(values) => {
          toast.success('Request Changed!');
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
              <div className="mt-5">
                <div className="ps-3">
                  <div className="mt-7">
                    <div className="container table-list">
                      <div className="row">
                        <div className="col-lg-7">
                          <div className="w-100">
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">RFQ ID</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7"># xxxxx</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Product Name</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7">Dragon Fruits</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Category</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7">Fruits</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Sub Category</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7">Seasonal Fruits</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">HS Code</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7">123456789</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Packing Material By
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="material_by"
                                    onChange={handleChange}
                                    value={values.material_by}
                                  >
                                    <option value="">Seller</option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.material_by &&
                                    touched.material_by &&
                                    errors.material_by && (
                                      <p className="text-danger">
                                        {errors?.material_by}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Expected Packaging
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="expected_packaging"
                                    onChange={handleChange}
                                    value={values.expected_packaging}
                                  >
                                    <option value="">Plastic Containers</option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.expected_packaging &&
                                    touched.expected_packaging &&
                                    errors.expected_packaging && (
                                      <p className="text-danger">
                                        {errors?.expected_packaging}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Insurance By
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="insurance_by"
                                    onChange={handleChange}
                                    value={values.insurance_by}
                                  >
                                    <option value="">PPD User</option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.insurance_by &&
                                    touched.insurance_by &&
                                    errors.insurance_by && (
                                      <p className="text-danger">
                                        {errors?.insurance_by}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Expected Delivery Vehicle
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="expected_delivery_vehicle"
                                    onChange={handleChange}
                                    value={values.expected_delivery_vehicle}
                                  >
                                    <option value="">PPD User</option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.expected_delivery_vehicle &&
                                    touched.expected_delivery_vehicle &&
                                    errors.expected_delivery_vehicle && (
                                      <p className="text-danger">
                                        {errors?.expected_delivery_vehicle}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3 add-vehicle">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Expected Start Date
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <div>
                                    <DatePicker
                                      showIcon
                                      maxDate={moment().toDate()}
                                      name="expected_start_date"
                                      icon={
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="1em"
                                          height="1em"
                                          viewBox="0 0 48 48"
                                        >
                                          <mask id="ipSApplication0">
                                            <g
                                              fill="none"
                                              stroke="#fff"
                                              strokeLinejoin="round"
                                              strokeWidth="4"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                d="M40.04 22v20h-32V22"
                                              ></path>
                                              <path
                                                fill="#fff"
                                                d="M5.842 13.777C4.312 17.737 7.263 22 11.51 22c3.314 0 6.019-2.686 6.019-6a6 6 0 0 0 6 6h1.018a6 6 0 0 0 6-6c0 3.314 2.706 6 6.02 6c4.248 0 7.201-4.265 5.67-8.228L39.234 6H8.845l-3.003 7.777Z"
                                              ></path>
                                            </g>
                                          </mask>
                                          <path
                                            fill="currentColor"
                                            d="M0 0h48v48H0z"
                                            mask="url(#ipSApplication0)"
                                          ></path>
                                        </svg>
                                      }
                                      // selected={startDate}
                                      value={
                                        values.expected_start_date
                                          ? moment(
                                              values.expected_start_date
                                            ).format('l')
                                          : ''
                                      }
                                      onChange={(e: any) =>
                                        setFieldValue('expected_start_date', e)
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3 add-vehicle">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Delivery Date
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <div>
                                    <DatePicker
                                      showIcon
                                      maxDate={moment().toDate()}
                                      name="delivery_date"
                                      icon={
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="1em"
                                          height="1em"
                                          viewBox="0 0 48 48"
                                        >
                                          <mask id="ipSApplication0">
                                            <g
                                              fill="none"
                                              stroke="#fff"
                                              strokeLinejoin="round"
                                              strokeWidth="4"
                                            >
                                              <path
                                                strokeLinecap="round"
                                                d="M40.04 22v20h-32V22"
                                              ></path>
                                              <path
                                                fill="#fff"
                                                d="M5.842 13.777C4.312 17.737 7.263 22 11.51 22c3.314 0 6.019-2.686 6.019-6a6 6 0 0 0 6 6h1.018a6 6 0 0 0 6-6c0 3.314 2.706 6 6.02 6c4.248 0 7.201-4.265 5.67-8.228L39.234 6H8.845l-3.003 7.777Z"
                                              ></path>
                                            </g>
                                          </mask>
                                          <path
                                            fill="currentColor"
                                            d="M0 0h48v48H0z"
                                            mask="url(#ipSApplication0)"
                                          ></path>
                                        </svg>
                                      }
                                      // selected={startDate}
                                      value={
                                        values.delivery_date
                                          ? moment(values.delivery_date).format(
                                              'l'
                                            )
                                          : ''
                                      }
                                      onChange={(e: any) =>
                                        setFieldValue('delivery_date', e)
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Order Quanity</p>
                                </div>
                                <div className="col-6">
                                  <p className="tit-7">10000 Units</p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Payment Terms
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="payment_terms"
                                    onChange={handleChange}
                                    value={values.payment_terms}
                                  >
                                    <option value="">
                                      Installment Payment
                                    </option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.payment_terms &&
                                    touched.payment_terms &&
                                    errors.payment_terms && (
                                      <p className="text-danger">
                                        {errors?.payment_terms}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Payment Method
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <select
                                    className="form-control input-responsive"
                                    name="payment_method"
                                    onChange={handleChange}
                                    value={values.payment_method}
                                  >
                                    <option value="">Online</option>
                                    <option value="V1">1</option>
                                    <option value="V2">2</option>
                                  </select>
                                  {errors.payment_method &&
                                    touched.payment_method &&
                                    errors.payment_method && (
                                      <p className="text-danger">
                                        {errors?.payment_method}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Pickup Location</p>
                                </div>
                                <div className="col-7">
                                  <p className="tit-7">
                                    3225 Condlelight Drive, Houston, TX 77063
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-4">
                                  <p className="tit-8">Delivery Location</p>
                                </div>
                                <div className="col-7">
                                  <p className="tit-7">
                                    3225 Condlelight Drive, Houston, TX 77063
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Packaging & Processing Charges($)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="packaging_processing_charges"
                                    className="form-control input-responsive"
                                    name="packaging_processing_charges"
                                    onChange={handleChange}
                                    value={values.packaging_processing_charges}
                                  />
                                  {errors.packaging_processing_charges &&
                                    touched.packaging_processing_charges &&
                                    errors.packaging_processing_charges && (
                                      <p className="text-danger">
                                        {errors?.packaging_processing_charges}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Distribution Charges($)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="distribution_charges"
                                    className="form-control input-responsive"
                                    name="distribution_charges"
                                    onChange={handleChange}
                                    value={values.distribution_charges}
                                  />
                                  {errors.distribution_charges &&
                                    touched.distribution_charges &&
                                    errors.distribution_charges && (
                                      <p className="text-danger">
                                        {errors?.distribution_charges}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Insurance Charges($)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="insurance_charges"
                                    className="form-control input-responsive"
                                    name="insurance_charges"
                                    onChange={handleChange}
                                    value={values.insurance_charges}
                                  />
                                  {errors.insurance_charges &&
                                    touched.insurance_charges &&
                                    errors.insurance_charges && (
                                      <p className="text-danger">
                                        {errors?.insurance_charges}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    GST Charges($)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="gst_charges"
                                    className="form-control input-responsive"
                                    name="gst_charges"
                                    onChange={handleChange}
                                    value={values.gst_charges}
                                  />
                                  {errors.gst_charges &&
                                    touched.gst_charges &&
                                    errors.gst_charges && (
                                      <p className="text-danger">
                                        {errors?.gst_charges}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Total Amount($)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="total_amount"
                                    className="form-control input-responsive"
                                    name="total_amount"
                                    onChange={handleChange}
                                    value={values.total_amount}
                                  />
                                  {errors.total_amount &&
                                    touched.total_amount &&
                                    errors.total_amount && (
                                      <p className="text-danger">
                                        {errors?.total_amount}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <h2 className="details_title mt-2">
                                    Cancellation Charges
                                  </h2>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Before PO Acceptance(%)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="before_po_acceptance"
                                    className="form-control input-responsive"
                                    name="before_po_acceptance"
                                    onChange={handleChange}
                                    value={values.before_po_acceptance}
                                  />
                                  {errors.before_po_acceptance &&
                                    touched.before_po_acceptance &&
                                    errors.before_po_acceptance && (
                                      <p className="text-danger">
                                        {errors?.before_po_acceptance}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <span className="form-label-custom label-responsive">
                                    Before Packaging Starts(%)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="before_packaging_starts"
                                    className="form-control input-responsive"
                                    name="before_packaging_starts"
                                    onChange={handleChange}
                                    value={values.before_packaging_starts}
                                  />
                                  {errors.before_packaging_starts &&
                                    touched.before_packaging_starts &&
                                    errors.before_packaging_starts && (
                                      <p className="text-danger">
                                        {errors?.before_packaging_starts}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Before Pickup(%)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="before_pickup"
                                    className="form-control input-responsive"
                                    name="before_pickup"
                                    onChange={handleChange}
                                    value={values.before_pickup}
                                  />
                                  {errors.before_pickup &&
                                    touched.before_pickup &&
                                    errors.before_pickup && (
                                      <p className="text-danger">
                                        {errors?.before_pickup}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>

                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-6">
                                  <span className="form-label-custom label-responsive">
                                    Before Delivery(%)
                                  </span>
                                </div>
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id=""
                                    className="form-control custom-input modal-description"
                                    name="before_delivery"
                                    onChange={handleChange}
                                    value={values.before_delivery}
                                  />

                                  {errors.before_delivery &&
                                    touched.before_delivery &&
                                    errors.before_delivery && (
                                      <p className="text-danger">
                                        {errors?.before_delivery}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-6 col-sm-12">
                                  <h2 className="details_title mt-2">
                                    Other Instructions
                                  </h2>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-tem1 send_quote_item">
                              <div className="row w-100 mb-3">
                                <div className="col-lg-8 col-sm-12 col-md-8">
                                  <input
                                    type="text"
                                    id="other_instruction"
                                    className="form-control input-responsive"
                                    name="other_instruction"
                                    onChange={handleChange}
                                    value={values.other_instruction}
                                  />
                                  {errors.other_instruction &&
                                    touched.other_instruction &&
                                    errors.other_instruction && (
                                      <p className="text-danger">
                                        {errors?.other_instruction}
                                      </p>
                                    )}
                                </div>
                              </div>
                            </div>
                            <div className="">
                              <div className="row w-100 mb-3 d-flex justify-content-between">
                                <div className="col-lg-4 col-sm-12">
                                  <h2 className="details_title mt-2">T&C</h2>
                                </div>
                                <div className="col-lg-8 col-sm-12 d-flex flex-column">
                                  <div className="form-check form-check-inline">
                                    <input
                                      className="form-check-input"
                                      onChange={(e) => {
                                        setFieldValue(
                                          'attach_from_master',
                                          'True'
                                        );
                                        setFieldValue('attach_new', 'False');
                                      }}
                                      type="radio"
                                      checked={
                                        values?.attach_from_master === 'True'
                                      }
                                      name="attach_from_master"
                                      id="customRadio"
                                      value="True"
                                    />
                                    <label
                                      className="form-check-label"
                                      htmlFor="customRadio"
                                    >
                                      Attach from Master
                                    </label>
                                  </div>
                                  <div className="form-check form-check-inline">
                                    <input
                                      className="form-check-input"
                                      onChange={(e) => {
                                        setFieldValue('attach_new', 'True');
                                        setFieldValue(
                                          'attach_from_master',
                                          'False'
                                        );
                                      }}
                                      type="radio"
                                      checked={values?.attach_new === 'True'}
                                      name="attach_new"
                                      id="customRadio"
                                      value="True"
                                    />
                                    <label
                                      className="form-check-label"
                                      htmlFor="customRadio"
                                    >
                                      Attach New
                                    </label>
                                  </div>
                                  <input
                                    id={'idxd_vat'}
                                    type="file"
                                    // disabled={isLoading}
                                    style={{ display: 'none' }}
                                    accept="application/pdf,application/vnd.ms-excel"
                                  />
                                  <label
                                    htmlFor={'idxd_vat'}
                                    style={{
                                      height: 60,
                                      width: 60,
                                      borderRadius: '50%',
                                      boxShadow: '0px 4px 4px 0px #00000012',
                                      border: '1px solid #00000012',
                                      cursor: 'pointer',
                                    }}
                                    className="bg-white d-flex justify-content-center align-items-center"
                                  >
                                    <strong>
                                      <i className="fs-5 pe-1 bi bi-upload" />{' '}
                                    </strong>
                                  </label>
                                  <label
                                    htmlFor={'idxd_vat'}
                                    style={{ cursor: 'pointer' }}
                                    className="bg-white d-block w-100"
                                  >
                                    <p className="upload-text">Upload</p>
                                  </label>
                                  {values?.images?.map((media: any, i: any) => (
                                    <div key={i} className="mb-6">
                                      {media?.type === 'image' ? (
                                        <div className="position-relative ">
                                          <a href={media?.url} target="_blank">
                                            <img
                                              alt="docx"
                                              src={media?.url}
                                              height={100}
                                              width={100}
                                              style={{
                                                cursor: 'pointer',
                                                objectFit: 'cover',
                                                borderRadius: 7,
                                              }}
                                            />
                                          </a>
                                          <i
                                            className="bi bi-x-circle-fill p-1 bg-white rounded position-absolute top-0 end-0 cursor-pointer"
                                            onClick={() => {
                                              const updatedMedias =
                                                values?.images?.filter(
                                                  (item: any, ind: any) =>
                                                    ind !== i
                                                );
                                              setFieldValue(
                                                'gst_certificate',
                                                updatedMedias
                                              );
                                            }}
                                          ></i>
                                        </div>
                                      ) : (
                                        <div className="position-relative ">
                                          <a href={media?.url} target="_blank">
                                            <img
                                              alt="docx"
                                              src={
                                                'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                              }
                                              height={100}
                                              width={100}
                                              style={{
                                                cursor: 'pointer',
                                                objectFit: 'contain',
                                                borderRadius: 7,
                                              }}
                                            />
                                          </a>
                                          <i
                                            className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                            onClick={() => {
                                              const updatedMedias =
                                                values?.images?.filter(
                                                  (item: any, ind: any) =>
                                                    ind !== i
                                                );
                                              setFieldValue(
                                                'gst_certificate',
                                                updatedMedias
                                              );
                                            }}
                                          ></i>
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-absol"
                  style={{ background: '#183B59' }}
                >
                  Send Quote
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
      </motion.div>
    </motion.div>
  );
};

export default SendQuoteControl;
