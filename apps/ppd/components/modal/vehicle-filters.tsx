import React from 'react';
import { Formik, Field, Form, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import CloseIcon from '../../assets/Close.png';

// Define the validation schema using Yup
const validationSchema = Yup.object().shape({
  sortBy: Yup.string().required('Sort By is required'),
  vehicleTypes: Yup.array()
    .min(1, 'Select at least one vehicle type')
    .of(Yup.string()),
  vehicleStatus: Yup.array()
    .min(1, 'Select at least one vehicle status')
    .of(Yup.string()),
});

// Utility function to format text
const formatText = (text: string) => {
  return text
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char: string) => char.toUpperCase());
};

const Filters = (props: any) => {
  const handleReset = (resetForm: () => void) => {
    resetForm(); // Reset the form using Formik's resetForm function
    props.setVehicleData({
      sort: 'NEW_TO_OLD',
      vehicleType: null,
      vehicleStatus: ['FREE', 'ASSIGNED'],
    });
  };

  const vehicleTypes = [
    'DRY_VAN',
    'FLATBED_48',
    'CONESTOGA_48',
    'STEP_DECK_48',
    'REEFER_53',
    'FLATBED_53',
    'CONESTOGA_53',
    'STEP_DECK_53',
  ];

  const vehicleStatuses = ['ASSIGNED', 'FREE'];

  const halfIndex = Math.ceil(vehicleTypes.length / 2);

  return (
    <div>
      <div
        className="modal  show d-block"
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
              style={{ marginTop: '-40px', padding: '0px 30px' }}
            >
              <div className="container mb-5">
                <Formik
                  initialValues={{
                    sortBy: props.vehicleData.sort || 'NEW_TO_OLD',
                    vehicleTypes: props.vehicleData.vehicleType || null,
                    vehicleStatus: props.vehicleData.vehicleStatus || [
                      'FREE',
                      'ASSIGNED',
                    ],
                  }}
                  // validationSchema={validationSchema}
                  onSubmit={(values, { resetForm }) => {
                    // Handle form submission
                    const data = {
                      sort: values.sortBy,
                      vehicleType: values.vehicleTypes,
                      vehicleStatus: values.vehicleStatus,
                    };
                    props.setVehicleData(data);
                    props.onClose();
                  }}
                >
                  {({
                    values,
                    handleChange,
                    handleBlur,
                    resetForm,
                    errors,
                    touched,
                  }) => (
                    <Form>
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
                                  id="oldToNew"
                                  value="OLD_TO_NEW"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="oldToNew"
                                >
                                  Oldest To Latest
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <Field
                                  className="form-check-input"
                                  type="radio"
                                  name="sortBy"
                                  id="newToOld"
                                  value="NEW_TO_OLD"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="newToOld"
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
                          <div className="mb-4">
                            <h2 className="sort-title">Vehicle Type</h2>
                            <div className="d-flex flex-wrap">
                              <div className="col-6">
                                {vehicleTypes
                                  .slice(0, halfIndex)
                                  .map((type, index) => (
                                    <div
                                      className="form-check mt-2"
                                      key={index}
                                    >
                                      <Field
                                        className="form-check-input"
                                        type="checkbox"
                                        name="vehicleTypes"
                                        id={type}
                                        value={type}
                                      />
                                      <label
                                        className="form-check-label-1"
                                        htmlFor={type}
                                      >
                                        {formatText(type)}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                              <div className="col-6">
                                {vehicleTypes
                                  .slice(halfIndex)
                                  .map((type, index) => (
                                    <div
                                      className="form-check mt-2"
                                      key={index}
                                    >
                                      <Field
                                        className="form-check-input"
                                        type="checkbox"
                                        name="vehicleTypes"
                                        id={type}
                                        value={type}
                                      />
                                      <label
                                        className="form-check-label-1"
                                        htmlFor={type}
                                      >
                                        {formatText(type)}
                                      </label>
                                    </div>
                                  ))}
                              </div>
                              <ErrorMessage
                                name="vehicleTypes"
                                component="div"
                                className="text-danger mt-3"
                              />
                            </div>
                          </div>
                          <div className="mb-4">
                            <h2 className="sort-title">Vehicle Status</h2>
                            <div className="d-flex flex-column">
                              {vehicleStatuses.map((status, index) => (
                                <div
                                  className="form-check form-check-inline mt-2"
                                  key={index}
                                >
                                  <Field
                                    className="form-check-input"
                                    type="checkbox"
                                    name="vehicleStatus"
                                    id={status}
                                    value={status}
                                  />
                                  <label
                                    className="form-check-label-1"
                                    htmlFor={status}
                                  >
                                    {formatText(status)}
                                  </label>
                                </div>
                              ))}
                              <ErrorMessage
                                name="vehicleStatus"
                                component="div"
                                className="text-danger"
                              />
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
                          className="btn-internal-4 mb-2"
                          onClick={() => handleReset(resetForm)}
                        >
                          Reset
                        </button>
                        <button type="submit" className="btn-internal-5 mb-2">
                          Apply
                        </button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
