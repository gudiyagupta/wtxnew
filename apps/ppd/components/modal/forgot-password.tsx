import React, { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';

const ForgotPassword = (props: any) => {
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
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
              style={{ right: '20px', top: '10px' }}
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
                Change Password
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
                  password: '',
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
                      <div>
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Current Password
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            id="password"
                            className="form-control custom-input border-end-0"
                            // placeholder="email@example.com"
                            name="password"
                            onChange={handleChange}
                            // onBlur={handleBlur}
                            value={values.password}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, new: !show.new });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                            style={{backgroundColor: "#fff"}}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.new ? 'eye' : 'eye-off'
                              } me-2 eyeIcon`}
                            ></i>
                          </span>
                        </div>
                        {errors.password &&
                          touched.password &&
                          errors.password && (
                            <p className="text-danger">{errors?.password}</p>
                          )}
                      </div>
                      <div>
                        <label className="form-label-custom mt-2" htmlFor="email">
                          <span className="form-label-custom">
                            New Password
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            id="password"
                            className="form-control custom-input border-end-0"
                            // placeholder="email@example.com"
                            name="password"
                            onChange={handleChange}
                            // onBlur={handleBlur}
                            value={values.password}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, new: !show.new });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.new ? 'eye' : 'eye-off'
                              } me-2 eyeIcon`}
                            ></i>
                          </span>
                        </div>
                        {errors.password &&
                          touched.password &&
                          errors.password && (
                            <p className="text-danger">{errors?.password}</p>
                          )}
                      </div>
                      <div>
                        <label className="form-label-custom mt-2" htmlFor="email">
                          <span className="form-label-custom">
                            Confirm Password
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            id="password"
                            className="form-control custom-input border-end-0"
                            // placeholder="email@example.com"
                            name="password"
                            onChange={handleChange}
                            // onBlur={handleBlur}
                            value={values.password}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, new: !show.new });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.new ? 'eye' : 'eye-off'
                              } me-2 eyeIcon`}
                            ></i>
                          </span>
                        </div>
                        {errors.password &&
                          touched.password &&
                          errors.password && (
                            <p className="text-danger">{errors?.password}</p>
                          )}
                      </div>
                      <div className="w-100">
                        <button
                          type="submit"
                          className="btn-custom mb-8 mt-6 w-100"
                          data-dismiss="modal"
                        >
                          Update Password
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

export default ForgotPassword;
