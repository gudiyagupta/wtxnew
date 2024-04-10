import React from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import dropdown from '../../assets/dropdown.png';

const DiscontinueVehicle = (props: any) => {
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
                {props.title}
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <Formik
                initialValues={{
                  reason: '',
                  description: '',
                }}
                enableReinitialize
                // validationSchema={addVehicleValidation}
                onSubmit={(values) => {
                  console.log('values', values);
                  toast.success('Success!');
                  props.onClose();
                  // handleLoginSubmit(values);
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
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Reason</span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <div className="custom-select-dropdown">
                          <select
                            className="form-control"
                            name="reason"
                            onChange={handleChange}
                            value={values.reason}
                            required
                          >
                            <option value="">Select</option>
                            <option value="V1">Reason1</option>
                            <option value="V2">Reason2</option>
                          </select>
                          <img
                            src={dropdown.src}
                            className="dropdown-icon"
                            alt="dropdown"
                          />
                        </div>

                        {errors.reason && touched.reason && errors.reason && (
                          <p className="text-danger">{errors?.reason}</p>
                        )}
                      </div>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Description</span>
                          {/* <span className="form-label-required">*</span> */}
                        </label>
                        <input
                          type="text"
                          id="description"
                          className="form-control custom-input"
                          name="description"
                          onChange={handleChange}
                          value={values.description}
                        />
                        {errors.description &&
                          touched.description &&
                          errors.description && (
                            <p className="text-danger">{errors?.description}</p>
                          )}
                      </div>
                      <div className="w-100">
                        <button
                          type="submit"
                          className="btn-custom mb-8 mt-6 w-100"
                          data-dismiss="modal"
                        >
                          Submit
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

export default DiscontinueVehicle;
