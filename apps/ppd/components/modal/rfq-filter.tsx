import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import datePickerImage from '../../assets/datepicker.png';
import DatePicker from 'react-datepicker';
import CloseIcon from '../../assets/Close.png';
import moment from 'moment';

const validationSchema = Yup.object()
  .shape({
    sortBy: Yup.string().required('Please select 1'),
    deliveryDate: Yup.string().required('Please select 1'),
    customFromDate: Yup.date()
      .nullable()
      .when('deliveryDate', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('Start date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
    customToDate: Yup.date()
      .nullable()
      .when('deliveryDate', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('End date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
  })
  .test(
    'custom-date-range',
    'Start date cannot be greater than end date',
    function (values) {
      const { customFromDate, customToDate } = values;
      if (
        customFromDate &&
        customToDate &&
        moment(customFromDate).isAfter(moment(customToDate))
      ) {
        return false;
      }
      return true;
    }
  );

const Filters = (props: any) => {
  const handleReset = (resetForm: () => void) => {
    resetForm(); // Reset the form using Formik's resetForm function
    props.setOpenFormData({
      sortBy: 'NEW_TO_OLD',
      deliveryDate: null,
      customFromDate: null,
      customToDate: null,
    });
  };
  return (
    <Formik
      initialValues={{
        sortBy: props.openFormData ? props.openFormData.sortBy : '',
        deliveryDate: props.openFormData ? props.openFormData.deliveryDate : '',
        customFromDate: props.openFormData
          ? props.openFormData.customFromDate
          : null,
        customToDate: props.openFormData
          ? props.openFormData.customToDate
          : null,
      }}
      // validationSchema={validationSchema}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        props.setOpenFormData(values);
        setSubmitting(false);
        props.onClose();
      }}
    >
      {({ setFieldValue, values, errors, resetForm, handleChange }) => (
        <div
          className="modal show d-block"
          style={{ background: ' #00000080', zIndex: 99999 }}
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div className="modal-dialog modal-dialog-centered" role="document">
            <div className="modal-content position-relative">
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={props.onClose}
                />
              </div>
              <div className="modal-header">
                <h5 className="modal-header" id="exampleModalLongTitle">
                  Filters
                </h5>
              </div>
              <div
                className="modal-body"
                style={{ marginTop: '-20px', padding: '0px 30px' }}
              >
                <Form>
                  <div className="container mb-5">
                    <div className="row" style={{ paddingBottom: '20px' }}>
                      <div className="col-md-12 col-lg-12 col-sm-12">
                        <div className="mb-4">
                          <h2 className="sort-title">Sort By</h2>
                          <div className="d-flex flex-column">
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="sortBy"
                                value="NEW_TO_OLD"
                                defaultCheked
                                handleChange={handleChange}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="sortBy"
                              >
                                Latest To Oldest
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="sortBy"
                                value="OLD_TO_NEW"
                                handleChange={handleChange}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="sortBy"
                              >
                                Oldest To Latest
                              </label>
                            </div>

                            <ErrorMessage
                              name="sortBy"
                              component="div"
                              className="text-danger"
                            />
                          </div>
                        </div>

                        <div className="mb-4">
                          <h2 className="sort-title">
                            {props?.selctedTabIndex === '2'
                              ? 'Accepted On'
                              : props?.selctedTabIndex === '3'
                              ? 'Cancelled On'
                              : 'Posted On'}
                          </h2>
                          <div className="d-flex flex-column">
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="deliveryDate"
                                value="TODAY"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="deliveryDate"
                              >
                                Today
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="deliveryDate"
                                value="THIS_WEEK"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="deliveryDate"
                              >
                                This Week
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="deliveryDate"
                                value="THIS_MONTH"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="deliveryDate"
                              >
                                This Month
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="deliveryDate"
                                value="CUSTOM"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="deliveryDate"
                              >
                                Custom
                              </label>
                            </div>
                            <ErrorMessage
                              name="deliveryDate"
                              component="div"
                              className="text-danger"
                            />

                            {values.deliveryDate === 'CUSTOM' && (
                              <div className="container">
                                <div className="row">
                                  <div className="col-md-6 col-sm-6 col-xs-12">
                                    <div className="mb-3 mt-2 add-vehicle">
                                      <label className="w-100">
                                        <DatePicker
                                          selected={values.customFromDate}
                                          onChange={(date) =>
                                            setFieldValue(
                                              'customFromDate',
                                              moment(date).toISOString()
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
                                          name="customFromDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </label>
                                    </div>
                                  </div>
                                  <div className="col-md-6 col-sm-6 col-xs-12">
                                    <div className="mb-3 mt-2 add-vehicle">
                                      <label className="w-100">
                                        <DatePicker
                                          selected={values.customToDate}
                                          onChange={(date) =>
                                            setFieldValue(
                                              'customToDate',
                                              moment(date).toISOString()
                                            )
                                          }
                                          minDate={moment(
                                            values.customFromDate
                                          ).toDate()}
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
                                          name="customToDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </label>
                                    </div>
                                  </div>
                                  {errors.customFromDate ===
                                    'Start date cannot be greater than end date' && (
                                    <div>
                                      <p className="col-12 text-danger">
                                        Start date cannot be greater than end
                                        date
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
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
                      className="btn-internal-4 mb-8 btn-sm"
                      onClick={() => handleReset(resetForm)}
                    >
                      Reset
                    </button>
                    <button
                      type="submit"
                      className="btn-internal-5 mb-8 btn-sm"
                    >
                      Apply
                    </button>
                  </div>
                </Form>
              </div>
            </div>
          </div>
        </div>
      )}
    </Formik>
  );
};

export default Filters;
