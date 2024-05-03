'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useState} from 'react';
import { toast } from 'react-hot-toast';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../../assets/dropdown.png';
import ConfirmationModal from '../../../../../components/modal/confirmation-modal';

const ViewRaisedDetails = (props: any) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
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
          <h5 className="back-button m-0">New Quotation</h5>
        </div>
      </div>
      <Formik
        initialValues={{
          name: 'Onion Choper',
          quantity: '2',
          details: `Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu dignissim, tempus nulla mollis, suscipit libero. ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc at sem sit amet enim hendrerit mattis. Sed sit ametnibh. Ut tempor urna at purus condimentum, at accumsan erat mollis. Nunc porta, sem non sodales iaculis, est felisaugue, eu sodales mi arcu quis arcu. Integer ut magna sit amet urna aliquam lobortis. Vivamus sed sapien a miauctor. Aliquam laoreet massa nec nibh euismod, ut ultrices dolor lacinia.`,
          unit: 'kg',
        }}
        enableReinitialize
        // validationSchema={addDriverValidation}
        onSubmit={(values) => {
          // console.log('values', values);
          // toast.success('Driver Added successfully!');
          // router.push('/app/drivers');
        }}
      >
        {({
          values,
          errors,
          touched,
          handleChange,
          handleSubmit,
          /* and other goodies */
        }) => (
          <>
            <form onSubmit={handleSubmit}>
              <div className="container mt-5">
                <div className="row">
                  <div className="col-12 col-lg-8 col-xl-5">
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">Product Name</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        disabled
                        className="form-control custom-input"
                        name="full_name"
                        onChange={handleChange}
                        value={values.name}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          Source Quantity
                        </span>
                        <span className="form-label-required">*</span>
                      </label>
                      <div className="d-flex">
                        <input
                          type="text"
                          id="quantity"
                          disabled
                          className="form-control custom-input w-50 me-2"
                          name="quantity"
                          onChange={handleChange}
                          value={values.quantity}
                          required
                        />
                        <div className="custom-select-dropdown w-50">
                          <select
                            className="form-control"
                            name="unit"
                            onChange={handleChange}
                            value={values.unit}
                            required
                            disabled
                          >
                            <option value="kg">kg</option>
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="mb-3 mt-3">
                      <label
                        htmlFor="textarea-input"
                        className="form-label-custom"
                      >
                        Detailed Requirements
                      </label>
                      <span className="form-label-required">*</span>
                      <textarea
                        name="details"
                        className="form-control"
                        id="textarea-input"
                        rows={10}
                        disabled
                        placeholder="Enter Description"
                        value={values.details}
                        onChange={handleChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label-custom" htmlFor="name">
                        <span className="form-label-custom">
                          <b>Attached</b>
                        </span>
                      </label>
                      <div className="d-flex">
                        <img
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xjs578timji.png"
                          className="attached-img"
                          alt="attached-image"
                        />
                        <img
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xjs578timji.png"
                          className="attached-img"
                          alt="attached-image"
                        />
                        <img
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-xjs578timji.png"
                          className="attached-img"
                          alt="attached-image"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <button onClick={() => setOpen(true)} className="btn-absol btn-save">
                  Cancel RFQ
                </button>
              </div>
            </form>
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
