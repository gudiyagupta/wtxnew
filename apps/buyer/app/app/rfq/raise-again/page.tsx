'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { toast } from 'react-hot-toast';

// Static imports
import Counter from '../../../../components/cartCounter/cartCounter';
import 'react-datepicker/dist/react-datepicker.css';
import datepickerImage from '../../../../assets/datepicker.png';
import ConfirmationModal from '../../../../components/modal/confirmation-modal';

const ViewRaisedDetails = (props: any) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const initialState = {
    quantity: 1,
    details: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim, tempus nulla mollis, suscipit libero.ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc at sem sit amet enim hendrerit mattis. Sed sit ametUt tempor urna at purus condimentum, at accumsan erat mollis. Nunc porta, sem non sodales iaculis, est felisaugue, eu sodales mi arcu quis arcu. Integer ut magna sit amet urna aliquam lobortis. Vivamus sed sapien a miauctor. Aliquam laoreet massa nec nibh euismod, ut ultrices dolor lacinia.`,
    date: moment(new Date()).format('MM/DD/YYYY HH:mm'),
    specification: '',
  };
  const product = {
    name: '',
    id: '',
    image: '',
  };
  return (
    <div className="table-tabs rounded rf-det-container position-relative">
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
          <h5 className="back-button m-0">New Details</h5>
        </div>
      </div>
      <Formik
        initialValues={initialState}
        enableReinitialize
        // validationSchema={addDriverValidation}
        onSubmit={(values) => {
          // console.log('values', values);
          toast.success('RFQ raised successfully!');
          router.back();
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
                  <div className="col-4 col-md-2">
                    <img
                      src={
                        product?.image ||
                        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-m23v7d0w8ye.png'
                      }
                      alt={product?.name}
                      className="img-fluid rfq-image"
                    />
                  </div>
                  <div className="col-8 col-md-10">
                    <h6 className="rfq-title4">
                      {product?.name || 'Fresh Red Onion'}
                    </h6>
                    <p className="rfq-title5">
                      Sourcing Quantity: <b>2 tons</b>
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
                    // disabled
                    placeholder="Enter Description"
                    value={values.details}
                    onChange={handleChange}
                  />
                  {/* <span className="text-danger">{errors && errors?.details}</span> */}
                </div>
                <div className="container w-100 p-0 m-0">
                  <div className="row w-100 p-0 m-0">
                    <div className="col-12 col-sm-5 m-0 p-0">
                      <div className="mb-3">
                        <label className="form-small-label" htmlFor="textInput">
                          Expected Ready for Pickup (Days)
                        </label>
                        <input
                          type="number"
                          id="quantity"
                          name="quantity"
                          min={0}
                          // disabled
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
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setOpen(true)
                  }}
                  className="btn-absol btn-save"
                >
                  Cancel RFQ
                </button>
                <div className="mt-5">
                  <button className="btn-filled" type="submit">
                    Raise Request for Quotation to Seller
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
  );
};

export default ViewRaisedDetails;
