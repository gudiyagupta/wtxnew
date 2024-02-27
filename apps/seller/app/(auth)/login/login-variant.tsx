/* eslint-disable react/no-unescaped-entities */
'use client';

import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import validationSchema from '../../../validations/loginValidation';
import { useState } from 'react';
import OtpPage from '../../../components/modal/otp';

export default function RegisterControl() {
  const router = useRouter();
  const [show, setShow] = useState({
    old: false,
    new: false
})
  const [showVerification, setShowVerification] = useState(false);
  const [initialValues, setInitialValues] = useState({
    email: '',
    password: '',
  });

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    setShowVerification(false);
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
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center fs-1 header-main">Sign In </h2>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={validationSchema}
              onSubmit={(values, { setSubmitting }) => {
                console.log('values', values);
                toast.success("Login Successfully!")
                // router.push('/onboarding');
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
                      type="email"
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

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Password</span>
                      {/* <span className="form-label-required">*</span> */}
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
                        <span onClick={(e) => {
                            e.preventDefault()
                            setShow({...show, new:!show.new})
                            }} className="input-group-text cursor-pointer" id="addon-wrapping">
                        <i className={`feather-icon icon-${!show?.new ? 'eye' : 'eye-off'} me-2`}></i>
                        </span>
                     </div>
                    {errors.password && touched.password && errors.password && (
                      <p className="text-danger">{errors?.password}</p>
                    )}
                  </div>
                  <div className='d-flex justify-content-end'>
                    <p className='checkbox-label' onClick={() =>  router.push('/forgot-password')}>Forgot password?</p>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      disabled={!(isValid && dirty)}
                      className="btn-custom mb-4 mt-6"
                    >
                      Sign In
                    </button>
                  </div>
                  <div className="d-flex align-items-center justify-content-center">
                    <h2 className="fs-5 fw-normal">or</h2>
                  </div>
                  <div className="d-lg-flex gap-2">
                    <button
                      // disabled={loading}
                      onClick={(e) => e.preventDefault()}
                      className="btn-custom1 mb-2 mt-4"
                    >
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-o6hmfy3x2dn.png"
                        alt="Google"
                      />
                      Sign In with Google
                    </button>
                    <button
                      // disabled={loading}
                      onClick={(e) => e.preventDefault()}
                      className="btn-custom1 mb-2 mt-4"
                    >
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-qyizah1tymq.png"
                        alt="Google"
                      />
                      Sign In with Apple
                    </button>
                  </div>
                  <div>
                  <div className='d-flex justify-content-center mt-4 mb-8'>
                    <label
                        className="form-check-label"
                        htmlFor="flexCheckDefault"
                        >
                        <p className="checkbox-label1">
                            {' '}
                            Don't have an account?{' '}
                            <a onClick={() => router.push('/register')} className="checkbox-label">
                                Sign Up{' '}
                            </a>
                        </p>
                        </label>
                    </div>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        ) : (
          <OtpPage title="Validate OTP" backButton={backToSignup} successHandler={successHandler} />
        )}
      </div>
    </div>
  );
}
