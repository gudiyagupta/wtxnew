/* eslint-disable react/no-unescaped-entities */
'use client';

import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { CONFIRM_NEW_PASSWORD } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/passwordValidation';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import OtpPage from '../../../components/modal/success-modal';
import Cookies from 'js-cookie';
import AuthLayout from '../components/AuthLayout';

export default function RegisterControl() {
  const [updatePassword] = useMutation(CONFIRM_NEW_PASSWORD);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [showVerification, setShowVerification] = useState(false);
  const [initialValues, setInitialValues] = useState({
    confirm_password: '',
    password: '',
    code: '',
  });

  const validateAuth = () => {
    const loggedIn = Cookies.get("accessToken")
    return loggedIn;
  };

  useEffect(() => {
    if (validateAuth()) {
      router.push('/app/dashboard');
    }
  }, []);

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    router.push('/login');
  };

  const verifyOtp = async (values: any) => {
    try {
      const { password, code } = values;
      setLoading(true);
      const email = window.localStorage.getItem('email');
      const { data } = await updatePassword({
        variables: {
          input: {
            email,
            verificationCode: code,
            newPassword: password,
          },
        },
      });
      if (!data?.confirmNewPassword?.success) {
        toast.error(data?.confirmNewPassword?.message);
        setLoading(false);
      } else {
        toast.success(data?.confirmNewPassword?.message);
        setShowVerification(true);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      {!showVerification ? (
        <AuthLayout>
          {/* Page Title */}
          <div className="text-center mb-3">
            <h5 className="fw-bold fs-3 my-8 auth-page-title-custom">
              New Password
            </h5>
          </div>

          {/* Instruction Text */}
          {/* <p className="auth-instruction-text mb-4">
            Must be at least 8 characters
          </p> */}

          {/* Form */}
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting }) => {
              verifyOtp(values);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              isSubmitting,
              setFieldValue,
              isValid,
              dirty,
            }) => (
              <form onSubmit={handleSubmit}>
                {/* Verification Code */}
                <div className="mb-3">
                  <input
                    type="text"
                    id="code"
                    className="auth-form-input"
                    placeholder="Enter Verification Code"
                    name="code"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.code}
                  />
                  {errors.code && touched.code && (
                    <div className="auth-error-text mt-2">{errors.code}</div>
                  )}
                </div>

                {/* New Password */}
                <div className="mb-3">
                  <div className="auth-password-wrapper">
                    <input
                      type={!show?.new ? 'password' : 'text'}
                      id="password"
                      className="auth-form-input"
                      placeholder="Enter New Password"
                      name="password"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.password}
                    />
                    <span
                      onClick={(e) => {
                        e.preventDefault();
                        setShow({ ...show, new: !show.new });
                      }}
                      className="auth-password-toggle"
                    >
                      <i
                        className={`feather-icon icon-${
                          !show?.new ? 'eye-off' : 'eye'
                        }`}
                      ></i>
                    </span>
                  </div>
                  {errors.password && touched.password && (
                    <div className="auth-error-text mt-2">{errors.password}</div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="mb-4">
                  <div className="auth-password-wrapper">
                    <input
                      type={!show?.old ? 'password' : 'text'}
                      id="confirm_password"
                      className="auth-form-input"
                      placeholder="Enter Confirm New Password"
                      name="confirm_password"
                      onChange={handleChange}
                      onBlur={handleBlur}
                      value={values.confirm_password}
                    />
                    <span
                      onClick={(e) => {
                        e.preventDefault();
                        setShow({ ...show, old: !show.old });
                      }}
                      className="auth-password-toggle"
                    >
                      <i
                        className={`feather-icon icon-${
                          !show?.old ? 'eye-off' : 'eye'
                        }`}
                      ></i>
                    </span>
                  </div>
                  {errors.confirm_password && touched.confirm_password && (
                    <div className="auth-error-text mt-2">
                      {errors.confirm_password}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="d-grid mb-4">
                  <button
                    type="submit"
                    disabled={loading || !dirty || !isValid}
                    className="auth-btn-primary"
                  >
                    {!loading ? (
                      'Proceed'
                    ) : (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Resetting...
                      </>
                    )}
                  </button>
                </div>
                <div className="text-center">
              <button
                type="button"
                onClick={() => router.push('/forgot-password')}
                className="btn btn-link text-decoration-none p-0 d-inline-flex align-items-center back-arrow"
                style={{ 
                  fontSize: '14px',
                 
                  fontWeight: 500
                }}
              >
                <i 
                  className="fa fa-angle-left me-2" 
                  style={{ fontSize: '18px' }}
                  aria-hidden="true"
                ></i>
                Back
              </button>
            </div>
              </form>
            )}
          </Formik>
        </AuthLayout>
      ) : (
        <OtpPage
          title="Password Changed!"
          subtitle="Your password has been changed successfully."
          btnName="Back to Sign In"
          backButton={backToSignup}
          successHandler={successHandler}
        />
      )}
    </>
  );
}
