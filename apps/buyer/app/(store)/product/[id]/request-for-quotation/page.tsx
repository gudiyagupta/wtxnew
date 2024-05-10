'use client';

import { GraphQLQuery } from '@aws-amplify/api';
import { Formik } from 'formik';
import { API } from 'aws-amplify';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import datepickerImage from '../../../../../assets/datepicker.png';
import { GET_PRODUCTS } from '../../../../../graphql/queries';
import Counter from '../../../../../components/cartCounter/cartCounter';

const RequestForQuotation = (props: any) => {
  const id = props?.params?.id;

  const initialState = {
    quantity: 1,
    details: '',
    date: '',
    specification: '',
    integrity_tracker: 'No'
  };

  const { data } = useQuery(GET_PRODUCTS, {
    variables: { getProductId: id },
  });
  const product = data ? data.getProduct.data : {};

  const router = useRouter();

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // let currentBuyerId = JSON.parse(window.localStorage.getItem("buyer") || '');
        // setBuyerId(currentBuyerId?.buyerId)
      } else {
        console.log('not avaialable');
      }
    } catch (error) {
      console.log(error);
    }
  }, []);

  const handleSuccess = (e: any) => {
    e.preventDefault();
    toast.success('Raised the request for Quotation to the Seller.');
    router.push(`/product/${id}`);
  };

  return (
    <div className={`container-fluid custom-tab-container px-0 px-lg-7 py-5`}>
      <div className="container p-0 m-0 max-width-none">
        <div className="row p-0 m-0">
          <div className="col-lg-12 col-md-12 col-12 pl-2 p-lg-0 d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              className="back-button1 cursor-pointer"
              onClick={() => router.back()}
            />
            <h2 className="m-0 p-0 ms-2">Raise Request for Quotation</h2>
          </div>
        </div>
      </div>
      <Formik
        initialValues={initialState}
        enableReinitialize
        // validationSchema={addDriverValidation}
        onSubmit={(values) => {
          console.log('values', values);
          toast.success('Raise request for quotation added successfully!');
          router.push(`/product/${id}`);
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          setFieldValue,
          handleSubmit,
          /* and other goodies */
        }) => (
          <>
            <div className="p-5">
              <form onSubmit={handleSubmit}>
                <div className="mt-5">
                  <h3 className="rfq-title">Product Details</h3>
                  <p className="rfq-title1">
                    Specify your purchase details and let the supplier know your
                    requirements.
                  </p>
                  <p className="rfq-title2">Qingdao Yokid Foods CO.LTD</p>
                </div>
                <div className="row">
                  <div className="col-4 col-md-1">
                    <img
                      src={
                        product?.image ||
                        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-m23v7d0w8ye.png'
                      }
                      alt={product?.name}
                      className="img-fluid rfq-image"
                    />
                  </div>
                  <div className="col-8 col-md-11">
                    <h6 className="rfq-title4">
                      {product?.name || 'Fresh Red Onion'}
                    </h6>
                    <p className="rfq-title5">
                      MOQ: <b>10 Metric Tons</b>
                    </p>
                  </div>
                </div>
                <div className="counter-container mt-5">
                  <div className="container w-100 ps-10">
                    <div className="row w-100">
                      <div className="col-md-5 p-0 m-0">
                        {/* <input
                          type="text"
                          id="quantity"
                          name="specification"
                          disabled
                          className="form-control w-100 w-md-75"
                          placeholder="No Specification"
                          value={values.specification}
                          onChange={handleChange}
                        /> */}
                      </div>
                      <div className="col-md-7 p-0 m-0 d-flex align-items-center justify-space-between flex-column flex-sm-row">
                        <h6 className="d-flex me-5 rfq-title3">
                          USD 350.00{' '}
                          <p className="rfq-title1 m-0">/ Metric Ton</p>
                        </h6>
                        <Counter ProductID={product?.id} />
                        <h6 className="d-flex ms-5 me-5 rfq-title3">
                          USD 4500.00
                        </h6>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mb-3 mt-3">
                  <label htmlFor="textarea-input" className="form-big-label">
                    Additional notes to seller
                  </label>
                  <textarea
                    name="details"
                    className="form-control mt-2"
                    id="textarea-input"
                    rows={5}
                    placeholder="Enter Description"
                    value={values.details}
                    onChange={handleChange}
                  />
                  {/* <span className="text-danger">{errors && errors?.details}</span> */}
                </div>
                <label className="form-label-custom mt-1" htmlFor="name">
                  <span className="form-big-label">
                    Integrity Tracker required?
                  </span>
                  {/* <span className="form-label-required">*</span> */}
                </label>
                <div className="mb-3">
                  <div className="form-check form-check-inline mt-2">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="integrity_tracker"
                      value="Yes"
                      checked={values.integrity_tracker === 'Yes'} // Check if the value matches 'Yes'
                      id="inlineRadio1"
                      onChange={(e) => {
                        setFieldValue('integrity_tracker', 'Yes'); // Set value to 'Yes' when selected
                      }}
                    />
                    <label
                      className="form-check-label-1"
                      htmlFor="inlineRadio1"
                    >
                      Yes
                    </label>
                  </div>
                  <div className="form-check form-check-inline mt-2">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="integrity_tracker"
                      value="No"
                      id="inlineRadio2"
                      checked={values.integrity_tracker === 'No'} // Check if the value matches 'No'
                      onChange={(e) => {
                        setFieldValue('integrity_tracker', 'No'); // Set value to 'No' when selected
                      }}
                    />
                    <label
                      className="form-check-label-1"
                      htmlFor="inlineRadio1"
                    >
                      No
                    </label>
                  </div>
                </div>
                <div className="container w-100 p-0 m-0">
                  <div className="row w-100 p-0 m-0">
                    <div className="col-12 col-sm-5 m-0 p-0">
                      <div className="mb-3">
                        <label className="form-small-label" htmlFor="textInput">
                          Expected Ready for Pickup: (Days)
                        </label>
                        <input
                          type="number"
                          id="quantity"
                          name="quantity"
                          min={0}
                          className="form-control"
                          placeholder="Quantity"
                          value={values.quantity}
                          onChange={handleChange}
                        />
                        {/* <span className="text-danger">
                  {errors && errors?.quantity}
                </span> */}
                      </div>
                      <div className="mb-3 add-vehicle">
                        <label className="form-label" htmlFor="email">
                          <span className="form-small-label">
                            RFQ Expiry Date
                          </span>
                        </label>
                        <div className="w-100">
                          <label className="w-100">
                            <DatePicker
                              showIcon
                              required
                              showTimeSelect
                              timeFormat="HH:mm:ss"
                              timeIntervals={15}
                              // minDate=}
                              name="reg_date"
                              dateFormat="dd/MM/YYYY HH:mm:ss"
                              icon={
                                <img
                                  src={datepickerImage.src}
                                  alt="datepicker"
                                  className="cursor-pointer"
                                />
                              }
                              selected={
                                values.date ? new Date(values.date) : null
                              } // Set selected prop to value in Formik's state
                              onChange={(date) => {
                                setFieldValue('date', date); // Update Formik's state with selected date
                              }}
                            />
                          </label>
                        </div>
                        {/* {errors.reg_date && touched.reg_date && errors.reg_date && (
                <p className="text-danger">{errors?.reg_date}</p>
              )} */}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-center mt-5">
                  <button
                    type="submit"
                    className="btn btn-dark mb-2 w-100 w-md-50 w-lg-50 w-xl-25"
                  >
                    Raise Request for Quotation to Seller
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </Formik>
    </div>
  );
};

export default RequestForQuotation;

const createQuote = /* GraphQL */ `
  mutation CreateQuote(
    $input: CreateQuoteInput!
    $condition: ModelQuoteConditionInput
  ) {
    createQuote(input: $input, condition: $condition) {
      id
      productId
      product {
        id
        code
        name
        description
        image
        images
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        sellerId
        productCategoryId
        productSubCategoryId
        createdAt
        updatedAt
        __typename
      }
      buyerId
      buyer {
        id
        buyerType
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
        __typename
      }
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images
        documents
        rating
        bank
        age
        gender
        details
        productDetails
        industryId
        businessId
        createdAt
        updatedAt
        __typename
      }
      quantity
      amount
      media
      details
      status
      createdAt
      updatedAt
      __typename
    }
  }
`;
