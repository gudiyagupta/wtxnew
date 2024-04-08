'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import changeRequestValidation from '../../../../validations/changeRequestValidation';

const ChangeRequestControl = (props: any) => {
  const { params } = props;
  const [isLoading, setIsLoading] = useState(false);

  // Upload vehicle documents & images
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
  ) => {
    if (e.target.files && e.target.files[0]) {
      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const file = e.target.files[0];
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${
            file.name.split('.')[1]
          }`,
          file,
          { contentType: file.type }
        );
        const url = await Storage.get(result.key, { level: 'public' });
        const ImageUrl = url.split('?')[0];

        const newState = structuredClone(values);
        const temp: any = {};
        temp.id = result.key;
        temp.name = result.key;
        temp.type = file?.type.substring(0, file?.type.indexOf('/'));
        temp.url = ImageUrl;
        newState.push(temp);
        toast.success('Uploaded');
        console.log('upload', newState);
        setFieldValue(type, newState);
        setIsLoading(false);
      } catch (error) {
        console.log(error);
        setIsLoading(false);
        toast.error('Failed to upload ! Try again .');
      } finally {
        toast.dismiss(toastId);
      }
    }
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
          <h5 className="back-button m-0">PO Change Request</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          product: '',
          product_name: '',
          hsn_code: '',
          quantity: '',
          quantity_type: '',
          payment_terms: '',
          advancePayment: '',
          pickup_date: '',
          delivery_date: '',
          start_date:'',
          unit_price:'',
          packaging_processing_charges:'',
          distribution_charges:'',
          pickup_address:'',
          delivery_address:'',
        }}
        enableReinitialize
        validationSchema={changeRequestValidation}
        onSubmit={(values) => {
          console.log('values', values);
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
              <div className="container mt-5">
                <div className="row">
                  <div className="col-lg-4">
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Product</span>
                      </label>
                      <input
                        type="text"
                        id="product"
                        className="form-control custom-input"
                        name="product"
                        onChange={handleChange}
                        value={values.product}
                        required
                      />
                      {errors.product && touched.product && errors.product && (
                        <p className="text-danger">{errors?.product}</p>
                      )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Product Name</span>
                      </label>
                      <input
                        type="text"
                        id="product_name"
                        className="form-control custom-input"
                        name="product_name"
                        onChange={handleChange}
                        value={values.product_name}
                      />
                      {errors.product_name &&
                        touched.product_name &&
                        errors.product_name && (
                          <p className="text-danger">{errors?.product_name}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">HSN Code</span>
                      </label>
                      <input
                        type="text"
                        id="hsn_code"
                        className="form-control custom-input"
                        name="hsn_code"
                        onChange={handleChange}
                        value={values.hsn_code}
                      />
                      {errors.hsn_code && touched.hsn_code && errors.hsn_code && (
                        <p className="text-danger">{errors?.hsn_code}</p>
                      )}
                    </div>
                    <div className="row">
                      <div className="col-8">
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">Quantity</span>
                          </label>
                          <input
                            type="text"
                            id="quantity"
                            className="form-control custom-input"
                            name="quantity"
                            onChange={handleChange}
                            value={values.quantity}
                          />
                          {errors.quantity &&
                            touched.quantity &&
                            errors.quantity && (
                              <p className="text-danger">{errors?.quantity}</p>
                            )}
                        </div>
                      </div>
                      <div className="col-4 m-auto">
                        <div className="mt-3">
                          <select
                            className="form-control"
                            name="quantity_type"
                            onChange={handleChange}
                            value={values.quantity_type}
                            required
                          >
                            <option value="">Boxes</option>
                            <option value="V1">1</option>
                            <option value="V2">2</option>
                          </select>
                          {errors.quantity_type &&
                            touched.quantity_type &&
                            errors.quantity_type && (
                              <p className="text-danger">
                                {errors?.quantity_type}
                              </p>
                            )}
                        </div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Payment Terms</span>
                      </label>
                      <select
                        className="form-control"
                        name="payment_terms"
                        onChange={handleChange}
                        value={values.payment_terms}
                        required
                      >
                        <option value="">Payment in Installment</option>
                        <option value="V1">1</option>
                        <option value="V2">2</option>
                      </select>
                      {errors.payment_terms &&
                        touched.payment_terms &&
                        errors.payment_terms && (
                          <p className="text-danger">{errors?.payment_terms}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Advance Payment
                        </span>
                      </label>
                      <input
                        type="text"
                        id="advancePayment"
                        className="form-control custom-input"
                        name="advancePayment"
                        onChange={handleChange}
                        value={values.advancePayment}
                      />
                      {errors.advancePayment &&
                        touched.advancePayment &&
                        errors.advancePayment && (
                          <p className="text-danger">
                            {errors?.advancePayment}
                          </p>
                        )}
                    </div>
                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Pickup Date</span>
                      </label>
                      <div>
                        <DatePicker
                          showIcon
                          maxDate={moment().toDate()}
                          name="pickup_date"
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
                            values.pickup_date
                              ? moment(values.pickup_date).format('l')
                              : ''
                          }
                          onChange={(e: any) => setFieldValue('pickup_date', e)}
                        />
                      </div>
                      {errors.pickup_date &&
                        touched.pickup_date &&
                        errors.pickup_date && (
                          <p className="text-danger">{errors?.pickup_date}</p>
                        )}
                    </div>
                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Delivery Date</span>
                      </label>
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
                              ? moment(values.delivery_date).format('l')
                              : ''
                          }
                          onChange={(e: any) => setFieldValue('delivery_date', e)}
                        />
                      </div>
                      {errors.delivery_date &&
                        touched.delivery_date &&
                        errors.delivery_date && (
                          <p className="text-danger">{errors?.delivery_date}</p>
                        )}
                    </div>
                    <div className="mb-3 add-vehicle">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Delivery Date</span>
                      </label>
                      <div>
                        <DatePicker
                          showIcon
                          maxDate={moment().toDate()}
                          name="start_date"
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
                            values.start_date
                              ? moment(values.start_date).format('l')
                              : ''
                          }
                          onChange={(e: any) => setFieldValue('start_date', e)}
                        />
                      </div>
                      {errors.start_date &&
                        touched.start_date &&
                        errors.start_date && (
                          <p className="text-danger">{errors?.start_date}</p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Unit Price($)
                        </span>
                      </label>
                      <input
                        type="text"
                        id="unit_price"
                        className="form-control custom-input"
                        name="unit_price"
                        onChange={handleChange}
                        value={values.unit_price}
                      />
                      {errors.unit_price &&
                        touched.unit_price &&
                        errors.unit_price && (
                          <p className="text-danger">
                            {errors?.unit_price}
                          </p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Packaging and Processing Charges($)
                        </span>
                      </label>
                      <input
                        type="text"
                        id="packaging_processing_charges"
                        className="form-control custom-input"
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
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                         Distribution Charges($)
                        </span>
                      </label>
                      <input
                        type="text"
                        id="distribution_charges"
                        className="form-control custom-input"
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
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Pickup Address
                        </span>
                      </label>
                      <input
                        type="text"
                        id="pickup_address"
                        className="form-control custom-input"
                        name="pickup_address"
                        onChange={handleChange}
                        value={values.pickup_address}
                      />
                      {errors.pickup_address &&
                        touched.pickup_address &&
                        errors.pickup_address && (
                          <p className="text-danger">
                            {errors?.pickup_address}
                          </p>
                        )}
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">
                          Delivery Address
                        </span>
                      </label>
                      <input
                        type="text"
                        id="delivery_address"
                        className="form-control custom-input"
                        name="delivery_address"
                        onChange={handleChange}
                        value={values.delivery_address}
                      />
                      {errors.delivery_address &&
                        touched.delivery_address &&
                        errors.delivery_address && (
                          <p className="text-danger">
                            {errors?.delivery_address}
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
                  Send Request
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default ChangeRequestControl;
