import { useMutation } from '@apollo/client';
import React, { useState } from 'react';
import { Formik } from 'formik';
import toast from 'react-hot-toast';

// Static imports
import CloseIcon from '../../assets/Close.png';
import { SELLER_CHANGE_PASSWORD } from '../../graphql/mutation/product';
import changePasswordValidationSchema from 'apps/seller/validations/changePasswordValidation';

const modalContentStyles: React.CSSProperties = {
  borderRadius: '20px',
  border: 'none',
  padding: '32px 32px 40px',
  boxShadow: '0px 16px 40px rgba(15, 23, 42, 0.12)',
  width: '446px',
  minHeight: '393px',
  opacity: 1,
};

const closeButtonStyles: React.CSSProperties = {
  position: 'absolute',
  top: '16px',
  right: '16px',
  background: 'transparent',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
};

const titleStyles: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: 600,
  lineHeight: '32px',
  color: '#0F172A',
};

const inputWrapperStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  borderRadius: '12px',
  border: '1px solid #E2E8F0',
  padding: '0 16px',
  height: '56px',
  background: '#FFFFFF',
  boxShadow: '0px 2px 4px rgba(15, 23, 42, 0.04)',
};

const inputStyles: React.CSSProperties = {
  flex: 1,
  border: 'none',
  outline: 'none',
  fontSize: '16px',
  fontWeight: 500,
  color: '#0F172A',
  background: 'transparent',
};

const iconButtonStyles: React.CSSProperties = {
  border: 'none',
  background: 'transparent',
  padding: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  color: '#475569',
};

const errorTextStyles: React.CSSProperties = {
  fontSize: '12px',
  marginTop: '6px',
  marginBottom: 0,
};

const submitButtonStyles: React.CSSProperties = {
  height: '56px',
  borderRadius: '12px',
  fontSize: '16px',
  fontWeight: 600,
};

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
        <div
          className="modal-dialog modal-dialog-centered"
          role="document"
          style={{ maxWidth: '446px', width: '446px' }}
        >
          <div
            className="modal-content position-relative border-0"
            style={modalContentStyles}
          >
            <button
              type="button"
              aria-label="Close change password modal"
              onClick={props.onClose}
              style={closeButtonStyles}
            >
              <img src={CloseIcon.src} alt="close" />
            </button>
            <div className="text-center mb-4">
              <h5 style={titleStyles}>Change Password</h5>
            </div>
            <div>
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
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                  <>
                    <form onSubmit={handleSubmit} style={{ marginTop: '8px' }}>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={inputWrapperStyles}>
                          <input
                            type={`${!show?.old ? 'password' : 'text'}`}
                            id="oldPassword"
                            className="bg-transparent flex-grow-1"
                            placeholder="Current Password"
                            name="oldPassword"
                            disabled={isLoading}
                            onChange={handleChange}
                            value={values.oldPassword}
                            autoComplete="current-password"
                            aria-label="Current Password"
                            style={inputStyles}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, old: !show.old });
                            }}
                            style={iconButtonStyles}
                            aria-label={`${show.old ? 'Hide' : 'Show'} current password`}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.old ? 'eye-off' : 'eye'
                              } me-2 eyeIcon`}
                            ></i>
                          </button>
                        </div>
                        {errors.oldPassword &&
                          touched.oldPassword &&
                          errors.oldPassword && (
                            <p className="text-danger" style={errorTextStyles}>
                              {errors?.oldPassword}
                            </p>
                          )}
                      </div>
                      <div style={{ marginBottom: '16px' }}>
                        <div style={inputWrapperStyles}>
                          <input
                            type={`${!show?.new ? 'password' : 'text'}`}
                            disabled={isLoading}
                            id="newPassword"
                            className="bg-transparent flex-grow-1"
                            placeholder="Enter New Password"
                            name="newPassword"
                            onChange={handleChange}
                            value={values.newPassword}
                            autoComplete="new-password"
                            aria-label="Enter New Password"
                            style={inputStyles}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, new: !show.new });
                            }}
                            style={iconButtonStyles}
                            aria-label={`${show.new ? 'Hide' : 'Show'} new password`}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.new ? 'eye-off' : 'eye'
                              } me-2 eyeIcon`}
                            ></i>
                          </button>
                        </div>
                        {errors.newPassword &&
                          touched.newPassword &&
                          errors.newPassword && (
                            <p className="text-danger" style={errorTextStyles}>
                              {errors?.newPassword}
                            </p>
                          )}
                      </div>
                      <div style={{ marginBottom: '8px' }}>
                        <div style={inputWrapperStyles}>
                          <input
                            type={`${!show?.confirm ? 'password' : 'text'}`}
                            id="confirmPassword"
                            disabled={isLoading}
                            className="bg-transparent flex-grow-1"
                            placeholder="Enter Confirm New Password"
                            name="confirmPassword"
                            onChange={handleChange}
                            value={values.confirmPassword}
                            autoComplete="new-password"
                            aria-label="Enter Confirm New Password"
                            style={inputStyles}
                          />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              setShow({ ...show, confirm: !show.confirm });
                            }}
                            style={iconButtonStyles}
                            aria-label={`${show.confirm ? 'Hide' : 'Show'} confirm password`}
                          >
                            <i
                              className={`feather-icon icon-${
                                !show?.confirm ? 'eye-off' : 'eye'
                              } me-2 eyeIcon`}
                            ></i>
                          </button>
                        </div>
                        {errors.confirmPassword &&
                          touched.confirmPassword &&
                          errors.confirmPassword && (
                            <p className="text-danger" style={errorTextStyles}>
                              {errors?.confirmPassword}
                            </p>
                          )}
                      </div>
                      <div className="w-100 pt-2">
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="btn-custom w-100"
                          style={submitButtonStyles}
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
