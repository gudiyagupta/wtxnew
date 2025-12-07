/* eslint-disable react/no-unescaped-entities */
'use client';

import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FORGOT_PASSWORD } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/emailValidation';
import { useState, useEffect } from 'react';
import { trackMixpanelEvent } from 'apps/seller/utils';
import { TRACK_FORGOT_PASSWORD } from 'apps/seller/constants';
import Cookies from 'js-cookie';
import AuthLayout from '../components/AuthLayout';

export default function RegisterControl() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sendOtp] = useMutation(FORGOT_PASSWORD);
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
    // track mixpanel event
    trackMixpanelEvent(TRACK_FORGOT_PASSWORD, {
      email: email,
      success: data?.forgotPassword?.success,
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
    <AuthLayout>
      {/* Page Title */}
      <div className="text-center mb-3 mt-7" >
        <h5 className="fw-bold f2-3 mb-0" style={{ color: '#2d3748' }}>
          Forgot Password?
        </h5>
      </div>

      {/* Instruction Text */}
      <p className="auth-instruction-text mb-4">
        A code will be sent to your email <br/> to help reset password
      </p>

      {/* Form */}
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
        }) => (
          <form onSubmit={handleSubmit}>
            {/* Email Input */}
            <div className="mb-4">
            
              <input
                type="email"
                id="email"
                className="auth-form-input"
                name="email"
                placeholder="Enter your email"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.email}
              />
              {errors.email && touched.email && (
                <div className="auth-error-text mt-2">{errors.email}</div>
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
                  'Send Code'
                ) : (
                  <>
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"
                    ></span>
                    Sending...
                  </>
                )}
              </button>
            </div>

            {/* Back Link */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => router.push('/login')}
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
  );
}
