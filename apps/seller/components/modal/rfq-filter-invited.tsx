'use client';
import React from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';

// Static imports
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';
import datePickerImage from '../../assets/datepicker.png';

const validationSchema = Yup.object()
  .shape({
    sortBy: Yup.string().required('Please select 1'),
    rfqPostedDate: Yup.string().required('Please select 1'),
    startDate: Yup.date()
      .nullable()
      .when('rfqPostedDate', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('Start date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
    endDate: Yup.date()
      .nullable()
      .when('rfqPostedDate', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('End date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
  })
  .test(
    'custom-date-range',
    'Start date cannot be greater than end date',
    function (values) {
      const { startDate, endDate } = values;
      if (startDate && endDate && moment(startDate).isAfter(moment(endDate))) {
        return false;
      }
      return true;
    }
  );

const RfqFilterInvited = ({ formData, setFormData, onClose, type }: any) => {
  const handleReset = (resetForm: () => void) => {
    resetForm(); // Reset the form using Formik's resetForm function
    setFormData({
      sortBy: null,
      rfqPostedDate: null,
      startDate: null,
      endDate: null,
    });
  };

  return (
    <Formik
      initialValues={{
        sortBy: '',
        rfqPostedDate: '',
        startDate: null,
        endDate: null,
      }}
      validationSchema={validationSchema}
      onSubmit={(values, { setSubmitting }) => {
        setFormData(values);
        setSubmitting(false);
        onClose();
      }}
    >
      {({ setFieldValue, values, errors, resetForm }) => (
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
                  <Form>
                    <div className="container">
                      <div className="row">
                        <div className="col-md-6 col-lg-6 p-0">
                          <div className="mb-2">
                            <h6 className="sort-title">Sort By</h6>
                            <div className="d-flex flex-column">
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="sortBy"
                                  value="OLDEST_TO_LATEST"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="sortBy"
                                >
                                  Oldest To Latest
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="sortBy"
                                  value="LATEST_TO_OLDEST"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="sortBy"
                                >
                                  Latest To Oldest
                                </label>
                              </div>
                              <ErrorMessage
                                name="sortBy"
                                component="div"
                                className="text-danger"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-md-6 col-lg-6 p-0">
                          <div className="mb-2">
                            <h6 className="sort-title">
                              RFQ{' '}
                              {type === 'on-going'
                                ? 'Updates Received'
                                : 'Expiry'}
                            </h6>
                            <div className="d-flex flex-column">
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="rfqPostedDate"
                                  value="TODAY"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="rfqPostedDate"
                                >
                                  Today
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="rfqPostedDate"
                                  value="IN_THIS_WEEK"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="rfqPostedDate"
                                >
                                  {type === 'on-going' ? 'In' : 'By'} This Week
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="rfqPostedDate"
                                  value="IN_THIS_MONTH"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="rfqPostedDate"
                                >
                                  {type === 'on-going' ? 'In' : 'By'} This Month
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="rfqPostedDate"
                                  value="custom"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="rfqPostedDate"
                                >
                                  Custom
                                </label>
                              </div>
                              <ErrorMessage
                                name="rfqPostedDate"
                                component="div"
                                className="text-danger"
                              />
                              <div>
                                {values.rfqPostedDate === 'custom' && (
                                  <div className="container">
                                  <div
                                    className="row"
                                    style={{ padding: '0 !important' }}
                                  >
                                    <div className="col-md-6 col-lg-6 p-0 date-picker">
                                      <label className="w-100">
                                        <DatePicker
                                          selected={values.startDate}
                                          onChange={(date) =>
                                            setFieldValue(
                                              'startDate',
                                              moment(date).format('MM/DD/YYYY')
                                            )
                                          }
                                          maxDate={moment().toDate()}
                                          placeholderText="From"
                                          className="form-control"
                                          showIcon
                                          icon={
                                            <img
                                              src={datePickerImage?.src}
                                              alt="datePicker"
                                              className="cursor-pointer"
                                            />
                                          }
                                        />
                                        <ErrorMessage
                                          name="startDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </label>
                                    </div>
                                    <div className="col-md-6 col-lg-6 p-0 p-md-1 date-picker pt-1 pt-lg-0 pt-md-0">
                                      <label className="w-100">
                                        <DatePicker
                                          selected={values.endDate}
                                          onChange={(date) =>
                                            setFieldValue(
                                              'endDate',
                                              moment(date).format('MM/DD/YYYY')
                                            )
                                          }
                                          maxDate={moment().toDate()}
                                          placeholderText="To"
                                          className="form-control"
                                          showIcon
                                          icon={
                                            <img
                                              src={datePickerImage?.src}
                                              alt="datePicker"
                                              className="cursor-pointer"
                                            />
                                          }
                                        />
                                        <ErrorMessage
                                          name="endDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </label>
                                    </div>
                                  </div>
                                  {errors.startDate ===
                                    'Start date cannot be greater than end date' && (
                                    <div>
                                      <p className="col-12 text-danger">
                                        Start date cannot be greater than end
                                        date
                                      </p>
                                    </div>
                                  )}
                                </div>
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
                        onClick={() => handleReset(resetForm)}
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
                  </Form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Formik>
  );
};

export default RfqFilterInvited;
