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
import { PPD_AUTH_CHANGE_PASSWORD } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import Cookies from 'js-cookie';

export default function RegisterControl() {
  const [updatePassword] = useMutation(CONFIRM_NEW_PASSWORD, {
    errorPolicy: 'all',
  });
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
    const loggedIn = Cookies.get('accessToken');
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
      const email = localStorage.getItem('email');
      const { data } = await updatePassword({
        variables: {
          input: {
            email,
            verificationCode: code,
            newPassword: password,
          },
        },
      });
      trackMixpanelEvent(PPD_AUTH_CHANGE_PASSWORD, {
        status: data?.confirmNewPassword?.success,
        email: email,
        verificationCode: code,
        newPassword: password,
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
    <div
      className="col-12 col-md-12 col-xl-12 sign_up_container p-4"
      //   style={{ height: 'auto' }}
    >
      <div
        className="row bg-white col-12 col-md-6 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
        {!showVerification ? (
          <div className="col-lg-11 mx-auto bac">
            <div
              className="d-flex align-items-center mt-3 cursor-pointer"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow"
                style={{ fontSize: '25px', marginRight: '5px' }}
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Back</h5>
            </div>
            <div className="d-flex justify-content-center mb-4 mt-2">
              <h2 className="text-center header-main">New Password</h2>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
              onSubmit={(values, { setSubmitting }) => {
                console.log('values', values);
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
                /* and other goodies */
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">
                        Verification Code
                      </span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="input-group flex-nowrap">
                      <input
                        type="text"
                        id="code"
                        className="form-control custom-input"
                        // placeholder="email@example.com"
                        name="code"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.code}
                      />
                    </div>
                    {errors.code && touched.code && errors.code && (
                      <p className="text-danger">{errors?.code}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">New Password</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="input-group flex-nowrap">
                      <input
                        type={`${!show?.new ? 'password' : 'text'}`}
                        id="password"
                        className="form-control custom-input"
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
                        className="input-group-text cursor-pointer"
                        id="addon-wrapping"
                      >
                        <i
                          className={`feather-icon icon-${
                            !show?.new ? 'eye-off' : 'eye'
                          } me-2`}
                        ></i>
                      </span>
                    </div>
                    {errors.password && touched.password && errors.password && (
                      <p className="text-danger">{errors?.password}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">
                        Confirm New Password
                      </span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="input-group flex-nowrap">
                      <input
                        type={`${!show?.old ? 'password' : 'text'}`}
                        id="confirm_password"
                        className="form-control custom-input"
                        // placeholder="email@example.com"
                        name="confirm_password"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.confirm_password}
                      />
                      <span
                        onClick={(e) => {
                          e.preventDefault();
                          setShow({ ...show, old: !show.old });
                        }}
                        className="input-group-text cursor-pointer"
                        id="addon-wrapping"
                      >
                        <i
                          className={`feather-icon icon-${
                            !show?.old ? 'eye-off' : 'eye'
                          } me-2`}
                        ></i>
                      </span>
                    </div>
                    {errors.confirm_password &&
                      touched.confirm_password &&
                      errors.confirm_password && (
                        <p className="text-danger">
                          {errors?.confirm_password}
                        </p>
                      )}
                  </div>

                  <div className="d-grid gap-2 mb-6">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-custom mb-4 mt-6"
                    >
                      {!loading ? (
                        'Proceed'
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
              )}
            </Formik>
          </div>
        ) : (
          <OtpPage
            title="Password Changed!"
            subtitle="Your password has been changed successfully."
            btnName="Back to Sign In"
            backButton={backToSignup}
            successHandler={successHandler}
          />
        )}
      </div>
    </div>
  );
}
