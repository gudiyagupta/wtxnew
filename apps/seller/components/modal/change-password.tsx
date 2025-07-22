import { useMutation } from '@apollo/client';
import React, { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { SELLER_CHANGE_PASSWORD } from '../../graphql/mutation/product';
import changePasswordValidationSchema from 'apps/seller/validations/changePasswordValidation';

const ForgotPassword = (props: any) => {
  const [show, setShow] = useState({
    old: false,
    new: false,
    confirm: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [changePassword] = useMutation(SELLER_CHANGE_PASSWORD);
  const handleRaiseRequest = async (values: any) => {
    try {
      setIsLoading(true);
      if (
        values.oldPassword === '' ||
        values.newPassword === '' ||
        values.confirmPassword === ''
      ) {
        setIsLoading(false);
        return toast.error('All field are mandatory');
      }
      if (values.newPassword !== values.confirmPassword) {
        setIsLoading(false);
        return toast.error(
          'New Password and Confirm New Password does not match'
        );
      }
      const { data } = await changePassword({
        variables: {
          input: {
            email: props?.email,
            oldPassword: values.oldPassword,
            newPassword: values.newPassword,
          },
        },
      });
      if (!data?.changePassword?.success)
        toast.error(data?.changePassword?.message);
      else {
        toast.success(data?.changePassword?.message);
        props.onClose();
      }
      setIsLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setIsLoading(false);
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
              style={{ marginTop: '20px', padding: '0px 30px' }}
            >
              <Formik
                initialValues={{
                  oldPassword: '',
                  newPassword: '',
                  confirmPassword: '',
                }}
                enableReinitialize
                onSubmit={(values) => {
                  handleRaiseRequest(values);
                }}
                validationSchema={changePasswordValidationSchema}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleSubmit,
                  setFieldValue,
                }) => (
                  <>
                    <form onSubmit={handleSubmit}>
                      <div>
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Current Password{' '}
                            <span className="form-label-required">*</span>
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.old ? 'password' : 'text'}`}
                            id="oldPassword"
                            className="form-control custom-input border-end-0"
                            placeholder="Current Password"
                            name="oldPassword"
                            disabled={isLoading}
                            onChange={handleChange}
                            value={values.oldPassword}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, old: !show.old });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                            style={{ backgroundColor: '#fff' }}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.old ? 'eye-off' : 'eye'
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
                            New Password{' '}
                            <span className="form-label-required">*</span>
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            disabled={isLoading}
                            id="newPassword"
                            className="form-control custom-input border-end-0"
                            placeholder="New Password"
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
                                !show?.new ? 'eye-off' : 'eye'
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
                      <div>
                        <label
                          className="form-label-custom mt-2"
                          htmlFor="email"
                        >
                          <span className="form-label-custom">
                            Confirm New Password{' '}
                            <span className="form-label-required">*</span>
                          </span>
                        </label>
                        <div className="input-group flex-nowrap">
                          <input
                            type={`${!show?.confirm ? 'password' : 'text'}`}
                            id="confirmPassword"
                            disabled={isLoading}
                            className="form-control custom-input border-end-0"
                            placeholder="Confirm Password"
                            name="confirmPassword"
                            onChange={handleChange}
                            value={values.confirmPassword}
                          />
                          <span
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, confirm: !show.confirm });
                            }}
                            className="input-group-text cursor-pointer forgot-password bg-transparent"
                            id="addon-wrapping"
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.confirm ? 'eye-off' : 'eye'
                              } me-2 eyeIcon`}
                            ></i>
                          </span>
                        </div>
                        {errors.confirmPassword &&
                          touched.confirmPassword &&
                          errors.confirmPassword && (
                            <p className="text-danger">
                              {errors?.confirmPassword}
                            </p>
                          )}
                      </div>
                      <div className="w-100">
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="btn-custom mb-8 mt-6 w-100"
                          data-dismiss="modal"
                        >
                          {!isLoading ? (
                            'Update Password'
                          ) : (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only"> Loading...</span>
                            </>
                          )}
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
