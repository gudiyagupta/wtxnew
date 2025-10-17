import React, { useState } from 'react';
import { Formik, Field, Form, ErrorMessage, FieldArray } from 'formik';
import * as Yup from 'yup';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import 'react-datepicker/dist/react-datepicker.css';

// Static imports
import CloseIcon from '../../assets/Close.png';

// Validation schema
const validationSchema = Yup.object()
  .shape({
    sortBy: Yup.string().required('Sort by is required'),
    postedOn: Yup.string().required('Posted on is required'),
    customFromDate: Yup.date()
      .nullable()
      .when('postedOn', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('Start date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
    customToDate: Yup.date()
      .nullable()
      .when('postedOn', {
        is: (val: string) => val === 'CUSTOM',
        then: (schema) => schema.required('End date is required'),
        otherwise: (schema) => schema.nullable(),
      }),
    transportedBy: Yup.array()
      .of(Yup.string())
      .min(1, 'At least one transport method is required'),
    orderStatus: Yup.array()
      .of(Yup.string())
      .min(1, 'At least one status is required'),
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
  const status_array = [
    { name: 'Payment Initiated', value: 'PAYMENT_INITIATED' },
    { name: 'Payment Failed', value: 'PAYMENT_FAILED' },
    { name: 'Process', value: 'PROCESS' },
    { name: 'Ready for Pickup (Seller)', value: 'READY_FOR_PICKUP_SELLER' },
    { name: 'In Transit (PPD)', value: 'IN_TRANSIT_PPD' },
    { name: 'Processing', value: 'PROCESSING' },
    { name: 'Ready for Pickup (PPD)', value: 'READY_FOR_PICKUP_PPD' },
    { name: 'In Transit', value: 'IN_TRANSIT' },
    { name: 'Delivered', value: 'DELIVERED' },
  ];
  const handleReset = (resetForm: () => void) => {
    resetForm(); // Reset the form using Formik's resetForm function
    props?.setOrderHistoryFilterData({
      sort: 'NEW_TO_OLD',
      customFromDate: null,
      customToDate: null,
      orderStatus: [],
      transportedBy: null,
      postedOn: null,
    });
  };
  return (
    <div>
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
            <Formik
              initialValues={{
                sort: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.sort
                  : 'NEW_TO_OLD',
                customFromDate: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.customFromDate
                  : null,
                customToDate: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.customToDate
                  : null,
                orderStatus: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.orderStatus
                  : [],
                transportedBy: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.transportedBy
                  : null,
                postedOn: props?.orderHistoryFilterData
                  ? props?.orderHistoryFilterData?.postedOn
                  : null,
              }}
              enableReinitialize
              // validationSchema={validationSchema}
              onSubmit={(values) => {
                let param = {
                  sort: values.sort || 'NEW_TO_OLD',
                  ...(values.postedOn && { postedOn: values.postedOn }),
                  customFromDate: values.customFromDate || null,
                  customToDate: values.customToDate || null,
                  transportedBy: values.transportedBy || [],
                  orderStatus: values.orderStatus || [],
                };
                props.setOrderHistoryFilterData(param);
                props.onClose();
              }}
            >
              {({ values, setFieldValue, resetForm }) => (
                <Form>
                  <div
                    className="modal-body"
                    style={{ marginTop: '-20px', padding: '0px 30px' }}
                  >
                    <div className="container mb-5"
                    style={{height:"400px",overflowY:"scroll"}}>
                      <div className="row" style={{ paddingBottom: '20px' }}>
                        <div className="col-md-12 col-lg-12 col-sm-12">
                          <div className="mb-4">
                            <h2 className="sort-title">Sort By</h2>
                            <div className="form-check form-check-inline mt-2">
                              <Field
                                className="form-check-input"
                                type="radio"
                                name="sort"
                                value="NEW_TO_OLD"
                              />
                              <label className="form-check-label-1">
                                Latest To Oldest
                              </label>
                            </div>
                            <div className="d-flex flex-column">
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="sort"
                                  value="OLD_TO_NEW"
                                />
                                <label className="form-check-label-1">
                                  Oldest To Latest
                                </label>
                              </div>

                              <ErrorMessage
                                name="sort"
                                component="div"
                                className="text-danger"
                              />
                            </div>
                          </div>

                          <div className="mb-4">
                            <h2 className="sort-title">Posted On</h2>
                            <div className="d-flex flex-column">
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="postedOn"
                                  value="TODAY"
                                />
                                <label className="form-check-label-1">
                                  Today
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="postedOn"
                                  value="THIS_WEEK"
                                />
                                <label className="form-check-label-1">
                                  This Week
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="postedOn"
                                  value="THIS_MONTH"
                                />
                                <label className="form-check-label-1">
                                  This Month
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="postedOn"
                                  value="CUSTOM"
                                />
                                <label className="form-check-label-1">
                                  Custom
                                </label>
                              </div>
                              <ErrorMessage
                                name="postedOn"
                                component="div"
                                className="text-danger"
                              />
                              {values.postedOn === 'CUSTOM' && (
                                <div className="container">
                                  <div className="row">
                                    <div className="col-md-6 col-sm-6 col-xs-12">
                                      <div className="mb-3 mt-2 add-vehicle">
                                        <label className="w-100">
                                          <DatePicker
                                            selected={
                                              values.customFromDate
                                                ? moment(
                                                    values.customFromDate
                                                  ).toDate()
                                                : null
                                            }
                                            maxDate={moment().toDate()}
                                            dateFormat="MM/dd/yyyy"
                                            placeholderText="From"
                                            onChange={(date) =>
                                              setFieldValue(
                                                'customFromDate',
                                                date
                                                  ? moment(date).format(
                                                      'MM/DD/YYYY'
                                                    )
                                                  : null
                                              )
                                            }
                                          />
                                        </label>
                                        <ErrorMessage
                                          name="customFromDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </div>
                                    </div>
                                    <div className="col-md-6 col-sm-6 col-xs-12">
                                      <div className="mb-3 mt-2 add-vehicle">
                                        <label className="w-100">
                                          <DatePicker
                                            selected={
                                              values.customToDate
                                                ? moment(
                                                    values.customToDate
                                                  ).toDate()
                                                : null
                                            }
                                            maxDate={moment().toDate()}
                                              dateFormat="MM/dd/yyyy"
                                            placeholderText="To"
                                            onChange={(date) =>
                                              setFieldValue(
                                                'customToDate',
                                                date
                                                  ? moment(date).format(
                                                      'MM/DD/YYYY'
                                                    )
                                                  : null
                                              )
                                            }
                                          />
                                        </label>
                                        <ErrorMessage
                                          name="customToDate"
                                          component="div"
                                          className="text-danger"
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* <div className="mb-4">
                            <h2 className="sort-title">Transported By</h2>
                            <div className="d-flex flex-column">
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="checkbox"
                                  name="transportedBy"
                                  value="PPD"
                                />
                                <label className="form-check-label-1">
                                  Self
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="checkbox"
                                  name="transportedBy"
                                  value="Logistics"
                                />
                                <label className="form-check-label-1">
                                  Logistics
                                </label>
                              </div>
                              <ErrorMessage
                                name="transportedBy"
                                component="div"
                                className="text-danger"
                              />
                            </div>
                          </div> */}

                          <div className="mb-4">
                            <h2 className="sort-title">Status</h2>
                            <div className="d-flex flex-column">
                              <FieldArray name="orderStatus">
                                {({ insert, remove, push }) => (
                                  <React.Fragment>
                                    {status_array.map((status, index) => (
                                      <div
                                        className="form-check form-check-inline mt-2"
                                        key={index}
                                      >
                                        <Field
                                          className="form-check-input"
                                          type="checkbox"
                                          name="orderStatus"
                                          value={status.value}
                                        />
                                        <label className="form-check-label-1">
                                          {status.name}
                                        </label>
                                      </div>
                                    ))}
                                  </React.Fragment>
                                )}
                              </FieldArray>
                              <ErrorMessage
                                name="orderStatus"
                                component="div"
                                className="text-danger"
                              />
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
                        onClick={() => handleReset(resetForm)}
                      >
                        Reset
                      </button>
                      <button type="submit" className="btn-internal-5 mb-8">
                        Apply
                      </button>
                    </div>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
