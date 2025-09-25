/* eslint-disable react/no-unescaped-entities */
'use client';

import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FORGOT_PASSWORD } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/emailValidation';
import { useState, useEffect } from 'react';
import { PPD_AUTH_FORGOT_PASSWORD } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import Cookies from 'js-cookie';

export default function RegisterControl() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sendOtp] = useMutation(FORGOT_PASSWORD, {
    errorPolicy: 'all',
  });
  const [initialValues, setInitialValues] = useState({
    email: '',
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

  const resendOtp = async (email: string) => {
    setLoading(true);
    const { data } = await sendOtp({
      variables: {
        email,
      },
    });
    trackMixpanelEvent(PPD_AUTH_FORGOT_PASSWORD, {
      status: data?.forgotPassword?.success,
      email: email,
    });
    if (!data?.forgotPassword?.success) {
      toast.error(data?.forgotPassword?.message);
      setLoading(false);
    } else {
      toast.success(data?.forgotPassword?.message);
      setInitialValues({ email });
      localStorage.setItem('email', email);
      router.push('/update-password');
      // setLoading(false);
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
        <div className="col-lg-11 mx-auto bac">
          <div
            className="d-flex align-items-center mt-3 cursor-pointer back-arrow-container"
            onClick={() => router.push('/login')}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: 'black' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Back</h5>
        </div>
          <div className="d-flex justify-content-center mb-4 mt-2">
            <h2 className="text-center header-main">Forgot Password?</h2>
          </div>
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting }) => {
              resendOtp(values.email);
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
                    <span className="form-label-custom">Email ID</span>
                    {/* <span className="form-label-required">*</span> */}
                  </label>
                  <input
                    type="text"
                    id="email"
                    className="form-control custom-input"
                    name="email"
                    //   disabled={user?.email ? true : false}
                    onChange={handleChange}
                    // onBlur={handleBlur}
                    value={values.email}
                  />
                  {errors.email && touched.email && errors.email && (
                    <p className="text-danger">{errors?.email}</p>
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
      </div>
    </div>
  );
}
