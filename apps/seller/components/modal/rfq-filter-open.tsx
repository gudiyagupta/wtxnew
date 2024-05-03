'use client';
import React, { useState } from 'react';
import { Formik } from 'formik';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import datePickerImage from '../../assets/datepicker.png';
import 'react-datepicker/dist/react-datepicker.css';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';

const Filters = (props: any) => {
  const [paymentMethod, setPaymentMethod] = useState('Offline');
  const [isLoading, setIsLoading] = useState(false);

  // Upload vehicle documents & images
  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any,
    type: any
  ) => {
    if (e.target.files && e.target.files[0] && e.target.files.length > 0) {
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

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute close_icon" style={{left: "93%"}}>
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="" id="exampleModalLongTitle">
                Filter
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '10px', padding: '0px 30px' }}
            >
              <Formik
                initialValues={{
                  type: '',
                  maker: '',
                  model: '',
                  number: '',
                  fuel_type: '',
                  reg_date: '',
                  capacity: '',
                  rate: '',
                  documents: [],
                  images: [],
                }}
                enableReinitialize
                onSubmit={(values) => {
                  console.log('values', values);
                  toast.success('Vehicle Added successfully!');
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
                      <div className="container">
                        <div className="row">
                          <div className="col-md-6 col-lg-6 p-0">
                            <div className="mb-2">
                              <h6 className="sort-title">Sort By</h6>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Oldest To Latest
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Latest To Oldest
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-md-6 col-lg-6 p-0">
                            <div className="mb-2">
                              <h6 className="sort-title">RFQ Posted Date</h6>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Today
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    In This Week
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    In This Month
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Custom
                                  </label>
                                  <div className="container">
                                    <div
                                      className="row"
                                      style={{ padding: '0 !important' }}
                                    >
                                      <div className="col-md-6 col-lg-6 p-0 date-picker">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            placeholderText="From"
                                            maxDate={moment().toDate()}
                                            name="pickup_date"
                                            icon={
                                              <img
                                                src={datePickerImage.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e) => console.log(e)}
                                          />
                                        </label>
                                      </div>
                                      <div className="col-md-6 col-lg-6 p-0 p-md-1 date-picker pt-1 pt-lg-0 pt-md-0">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            placeholderText="To"
                                            maxDate={moment().toDate()}
                                            name="pickup_date"
                                            icon={
                                              <img
                                                src={datePickerImage.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e) => console.log(e)}
                                          />
                                        </label>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="row">
                          <div className="col-md-6 col-lg-6 p-0">
                            <div className="mb-2">
                              <h6 className="sort-title">RFQ Expiry Date</h6>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Today
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    In This Week
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    In This Month
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="representative_yes"
                                    checked
                                    id="inlineRadio1"
                                    value="Yes"
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Custom
                                  </label>
                                  <div className="container">
                                    <div
                                      className="row"
                                      style={{ padding: '0 !important' }}
                                    >
                                      <div className="col-md-6 col-lg-6 p-0 date-picker">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            placeholderText="From"
                                            maxDate={moment().toDate()}
                                            name="pickup_date"
                                            icon={
                                              <img
                                                src={datePickerImage.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e) => console.log(e)}
                                          />
                                        </label>
                                      </div>
                                      <div className="col-md-6 col-lg-6 p-0 p-md-1 date-picker pt-1 pt-lg-0 pt-md-0">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            placeholderText="To"
                                            maxDate={moment().toDate()}
                                            name="pickup_date"
                                            icon={
                                              <img
                                                src={datePickerImage.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e) => console.log(e)}
                                          />
                                        </label>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div
                        className="w-100 d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          type="submit"
                          className="btn-internal-4 mb-8"
                          data-dismiss="modal"
                        >
                          Reset
                        </button>
                        <button
                          type="submit"
                          className="btn-internal-5 mb-8"
                          data-dismiss="modal"
                        >
                          Apply
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
