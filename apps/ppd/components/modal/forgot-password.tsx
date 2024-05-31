import React, { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import { CHANGE_PASSWORD } from '../../graphql/mutation/auth/index';

// Static imports
import CloseIcon from '../../assets/Close.png';

const ForgotPassword = (props: any) => {
  const [show, setShow] = useState({
    old: false,
    new: false,
  });

  const [changePassword] = useMutation(CHANGE_PASSWORD, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      toast.success(`${data.changePassword.message}`);
    },
    onError: (error) => {
      toast.error(`${error}`);
    },
  });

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
              style={{ right: '10px', top: '8px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="" id="exampleModalLongTitle">
                Change Password
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-10px', padding: '0px 30px' }}
            >
              <Formik
                initialValues={{
                  newPassword: '',
                  oldPassword: '',
                }}
                enableReinitialize
                // validationSchema={addVehicleValidation}
                onSubmit={(values) => {
                  const input = {
                    newPassword: values.newPassword,
                    email: props?.email,
                    oldPassword: values.oldPassword,
                  };

                  changePassword({
                    variables: {
                      input,
                    },
                    onCompleted: () => {
                      props.onClose();
                    },
                  });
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
                            id="oldPassword"
                            className="form-control custom-input border-end-0"
                            name="oldPassword"
                            onChange={handleChange}
                            value={values.oldPassword}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, new: !show.new });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                            style={{ backgroundColor: '#fff' }}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.new ? 'eye' : 'eye-off'
                              } me-2 eyeIcon`}
                            ></i>
                          </span>
                        </div>
                        {errors.oldPassword &&
                          touched.oldPassword &&
                          errors.oldPassword && (
                            <p className="text-danger">{errors?.oldPassword}</p>
                          )}
                      </div>
                      <div>
                        <label
                          className="form-label-custom mt-2"
                          htmlFor="email"
                        >
                          <span className="form-label-custom">
                            New Password
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            id="newPassword"
                            className="form-control custom-input border-end-0"
                            name="newPassword"
                            onChange={handleChange}
                            value={values.newPassword}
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
                        {errors.newPassword &&
                          touched.newPassword &&
                          errors.newPassword && (
                            <p className="text-danger">{errors?.newPassword}</p>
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
