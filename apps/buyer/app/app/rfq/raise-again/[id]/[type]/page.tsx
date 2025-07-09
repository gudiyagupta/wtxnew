'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { toast } from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';

// Static imports
import Counter from '../../../../../../components/cartCounter/cartCounter';
import 'react-datepicker/dist/react-datepicker.css';
import datepickerImage from '../../../../../../assets/datepicker.png';
import ConfirmationModal from '../../../../../../components/modal/confirmation-modal';
import { RAISE_RFQ_AGAIN } from '../../../../../../graphql/mutation';
import { GET_RAISED_RFQ_DETAIL } from '../../../../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';

const ViewRaisedDetails = (props: any) => {
  const rfqId = props?.params?.id;
  const rfqType = props?.params?.type;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [raiseRfqAgain] = useMutation(RAISE_RFQ_AGAIN);

  // Get raised rfq api call
  const { loading: detailsLoader, data } = useQuery(GET_RAISED_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId,
        rfqType: rfqType,
      },
    },
  });
  const raisedDetails = data?.getRFQDetails?.data;

  useEffect(() => {
    setCount(raisedDetails?.quantity);
  }, [raisedDetails]);

  const initialState = {
    days: '',
    details: ``,
    date: '',
    specification: '',
  };
  const product = {
    name: '',
    id: '',
    image: '',
  };

  const raiseRfqAgainHandler = async (values: any) => {
    try {
      if (Number(count) < raisedDetails?.quantity) {
        toast.error("Please add quantity greater than minimum order quantity")
        return;
      }
      setLoading(true);
      const { data } = await raiseRfqAgain({
        variables: {
          input: {
            additionalNotes: values?.details,
            estimateTime: values?.days?.toString(),
            expiryDate: values?.date,
            quantity: count,
            rfqId,
          },
        },
      });
      if (!data?.raiseRFQAgain?.success)
        toast.error(data?.raiseRFQAgain?.message);
      else {
        toast.success('RFQ raised again successfully!');
        router.back();
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  return (
    <Spinner show={detailsLoader}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Raise RFQ Again</h5>
          </div>
        </div>
        <Formik
          initialValues={initialState}
          enableReinitialize
          // validationSchema={addDriverValidation}
          onSubmit={(values) => {
            // console.log('values', values);
            raiseRfqAgainHandler(values);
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
                      Specify your purchase details and let the supplier know
                      your requirements.
                    </p>
                    <p className="rfq-title2">
                      {raisedDetails?.sellerName || 'N/A'}
                    </p>
                  </div>
                  <div className="row">
                    <div className="col-4 col-md-2">
                      <img
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null; // prevents looping
                          currentTarget.src =
                            'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                        }}
                        src={
                          raisedDetails?.productImage ||
                          'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                        }
                        alt={product?.name}
                        className="img-fluid rfq-image"
                      />
                    </div>
                    <div className="col-8 col-md-10">
                      <h6 className="rfq-title4">
                        {raisedDetails?.productName || 'N/A'}
                      </h6>
                      <p className="rfq-title5">
                        Sourcing Quantity:{' '}
                        <b>
                          {raisedDetails?.quantity || 'N/A'}{' '}
                          {raisedDetails?.unit || 'N/A'}
                        </b>
                      </p>
                    </div>
                  </div>
                  <div className="counter-container mt-5">
                    <div className="container w-100 ps-10">
                      <div className="row w-100">
                        <div className="col-md-4 p-0 m-0">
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
                        <div className="col-md-8 p-0 m-0 d-flex align-items-center justify-space-between flex-column flex-sm-row">
                          <h6 className="d-flex me-5 rfq-title3">
                            USD {raisedDetails?.productUnitPrice || 'N/A'}{' '}
                            <p className="rfq-title1 m-0">
                              / {raisedDetails?.unit || 'N/A'}
                            </p>
                          </h6>
                          <Counter
                            price={
                              // product?.discountedPrice
                              //   ? product?.discountedPrice
                              //   : product?.unitPrice
                              null
                            }
                            setItemTotal={() => {
                              //
                            }}
                            count={count}
                            setCount={setCount}
                            ProductID={raisedDetails?.id}
                          />
                          <h6 className="d-flex ms-5 me-5 rfq-title3">
                            USD{' '}
                            {Number(count) *
                              Number(raisedDetails?.productUnitPrice)}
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
                      placeholder="Enter Description"
                      value={values.details}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="container w-100 p-0 m-0">
                    <div className="row w-100 p-0 m-0">
                      <div className="col-12 col-sm-5 m-0 p-0">
                        <div className="mb-3">
                          <label
                            className="form-small-label"
                            htmlFor="textInput"
                          >
                            Expected Ready for Pickup (Days)<span className="text-danger">*</span>
                          </label>
                          <input
                            type="number"
                            id="days"
                            name="days"
                            min={0}
                            max={99999}
                            className="form-control"
                            value={values.days}
                            required
                            onChange={handleChange}
                            onKeyDown={(e) => {
                              if (
                                ['e', 'E', '+', '-','.'].includes(e.key)
                              ) {
                                e.preventDefault();
                              }
                            }}
                          />
                          {/* <span className="text-danger">
                  {errors && errors?.quantity}
                </span> */}
                        </div>
                        <div className="mb-3 add-vehicle">
                          <label className="form-label" htmlFor="email">
                            <span className="form-small-label">
                              RFQ Expiry Date <span className="text-danger">*</span>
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
                                autoComplete="off"
                                minDate={new Date()}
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
                  <div className="mt-5">
                    <button
                      disabled={loading}
                      className="btn-filled w-25"
                      type="submit"
                    >
                      {!loading ? (
                        'Raise Request for Quotation to Seller'
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm loader-btn"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span className="sr-only"> Loading...</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </>
          )}
        </Formik>
        {open && (
          <ConfirmationModal
            title="Cancel Confirmation"
            subtitle="Are you sure you want to cancel this RFQ?"
            btnName1="Yes"
            btnName2="No"
            onClose={() => setOpen(false)}
            successHandler={() => {
              toast.success('RFQ cancelled successfully!');
              setOpen(false);
              router.back();
            }}
          />
        )}
      </div>
    </Spinner>
  );
};

export default ViewRaisedDetails;
