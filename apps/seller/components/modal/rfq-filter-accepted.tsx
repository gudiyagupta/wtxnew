'use client';
import React from 'react';
import { Formik } from 'formik';
import datePickerImage from '../../assets/datepicker.png';
import 'react-datepicker/dist/react-datepicker.css';
import DatePicker from 'react-datepicker';
import moment from 'moment';

// Static imports
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';

const RfqFilterAccepted = ({ formData, setFormData, onClose, type }: any) => {
  const handleReset = () => {
    setFormData({
      ...formData,
      sortBy: '',
      rfqPostedDate: '',
      startDate: '',
      endDate: '',
    });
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
            <div
              className="position-absolute close_icon"
              style={{ left: '93%' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '10px', padding: '0px 30px' }}
            >
              <Formik
                initialValues={formData}
                enableReinitialize
                onSubmit={(values) => {
                  setFormData({
                    ...formData,
                    sortBy: values.sortBy,
                  });
                  onClose();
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
                                    name="sortBy"
                                    value="OLDEST_TO_LATEST"
                                    checked={
                                      formData.sortBy === 'OLDEST_TO_LATEST'
                                    }
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        sortBy: 'OLDEST_TO_LATEST',
                                      });
                                    }}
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
                                    name="sortBy"
                                    value="LATEST_TO_OLDEST"
                                    checked={
                                      formData.sortBy === 'LATEST_TO_OLDEST'
                                    }
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        sortBy: 'LATEST_TO_OLDEST',
                                      });
                                    }}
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
                              <h6 className="sort-title">RFQ {type === "Accepted" ? "Accepted":"Rejected"} On</h6>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="TODAY"
                                    checked={formData.rfqPostedDate === 'TODAY'}
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        rfqPostedDate: 'TODAY',
                                      });
                                    }}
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
                                    name="rfqPostedDate"
                                    value="IN_THIS_WEEK"
                                    checked={
                                      formData.rfqPostedDate === 'IN_THIS_WEEK'
                                    }
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        rfqPostedDate: 'IN_THIS_WEEK',
                                      });
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                     {type === "Accepted" ? "By" : "In"} This Week
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="IN_THIS_MONTH"
                                    checked={
                                      formData.rfqPostedDate === 'IN_THIS_MONTH'
                                    }
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        rfqPostedDate: 'IN_THIS_MONTH',
                                      });
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                   {type === "Accepted" ? "By" : "In"} This Month
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="custom"
                                    checked={
                                      formData.rfqPostedDate === 'custom'
                                    }
                                    onChange={() => {
                                      setFormData({
                                        ...formData,
                                        rfqPostedDate: 'custom',
                                      });
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    Custom
                                  </label>
                                  {formData.rfqPostedDate === 'custom' ? (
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
                                              name="startDate"
                                              icon={
                                                <img
                                                  src={datePickerImage.src}
                                                  alt="datePciker"
                                                  className="cursor-pointer"
                                                />
                                              }
                                              selected={
                                                formData.startDate
                                                  ? new Date(formData.startDate)
                                                  : null
                                              }
                                              onChange={(date) => {
                                                setFormData({
                                                  ...formData,
                                                  startDate: date
                                                    ? date
                                                        .toISOString()
                                                        .split('T')[0]
                                                    : '', // date to string in 'YYYY-MM-DD' format
                                                });
                                              }}
                                            />
                                          </label>
                                        </div>
                                        <div className="col-md-6 col-lg-6 p-0 p-md-1 date-picker pt-1 pt-lg-0 pt-md-0">
                                          <label className="w-100">
                                            <DatePicker
                                              showIcon
                                              placeholderText="To"
                                              maxDate={moment().toDate()}
                                              name="endDate"
                                              icon={
                                                <img
                                                  src={datePickerImage.src}
                                                  alt="datePciker"
                                                  className="cursor-pointer"
                                                />
                                              }
                                              selected={
                                                formData.endDate
                                                  ? new Date(formData.endDate)
                                                  : null
                                              }
                                              onChange={(date) => {
                                                setFormData({
                                                  ...formData,
                                                  endDate: date
                                                    ? date
                                                        .toISOString()
                                                        .split('T')[0]
                                                    : '', // date to string in 'YYYY-MM-DD' format
                                                });
                                              }}
                                            />
                                          </label>
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    ''
                                  )}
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
                          type="button"
                          className="btn-internal-4 mb-8"
                          data-dismiss="modal"
                          onClick={() => handleReset()}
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

export default RfqFilterAccepted;
