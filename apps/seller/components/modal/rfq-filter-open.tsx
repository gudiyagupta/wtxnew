'use client';
import React, { useEffect, useState } from 'react';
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

const Filters = ({ formData, setFormData, onClose }: any) => {
  const [formOpenRfqData, setFormOpenRfqData] = useState({
    sortBy: '',
    rfqPostedDate: '',
    startDate: '',
    endDate: '',
  });

  const handleReset = () => {
    setFormOpenRfqData({
      ...formOpenRfqData,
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
                    sortBy: formOpenRfqData.sortBy,
                    rfqPostedDate: formOpenRfqData.rfqPostedDate,
                    startDate: formOpenRfqData.startDate,
                    endDate: formOpenRfqData.endDate,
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
                                      formOpenRfqData.sortBy === 'OLDEST_TO_LATEST'
                                    }
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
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
                                      formOpenRfqData.sortBy === 'LATEST_TO_OLDEST'
                                    }
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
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
                              <h6 className="sort-title">RFQ Expiry</h6>
                              <div className="d-flex flex-column">
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="TODAY"
                                    checked={formOpenRfqData.rfqPostedDate === 'TODAY'}
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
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
                                      formOpenRfqData.rfqPostedDate === 'IN_THIS_WEEK'
                                    }
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
                                        rfqPostedDate: 'IN_THIS_WEEK',
                                      });
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    By This Week
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="IN_THIS_MONTH"
                                    checked={
                                      formOpenRfqData.rfqPostedDate === 'IN_THIS_MONTH'
                                    }
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
                                        rfqPostedDate: 'IN_THIS_MONTH',
                                      });
                                    }}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor="inlineRadio1"
                                  >
                                    By This Month
                                  </label>
                                </div>
                                <div className="form-check form-check-inline mt-2">
                                  <input
                                    className="form-check-input"
                                    type="radio"
                                    name="rfqPostedDate"
                                    value="custom"
                                    checked={
                                      formOpenRfqData.rfqPostedDate === 'custom'
                                    }
                                    onChange={() => {
                                      setFormOpenRfqData({
                                        ...formOpenRfqData,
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
                                  {formOpenRfqData.rfqPostedDate === 'custom' ? (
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
                                                formOpenRfqData.startDate
                                                  ? new Date(formOpenRfqData.startDate)
                                                  : null
                                              }
                                              onChange={(date) => {
                                                setFormOpenRfqData({
                                                  ...formOpenRfqData,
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
                                                formOpenRfqData.endDate
                                                  ? new Date(formOpenRfqData.endDate)
                                                  : null
                                              }
                                              onChange={(date) => {
                                                setFormOpenRfqData({
                                                  ...formOpenRfqData,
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

export default Filters;
