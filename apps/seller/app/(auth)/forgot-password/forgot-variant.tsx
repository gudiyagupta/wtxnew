/* eslint-disable react/no-unescaped-entities */
'use client';

import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FORGOT_PASSWORD } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/emailValidation';
import { useState } from 'react';
import OtpPage from '../../../components/modal/otp';

export default function RegisterControl() {
  const router = useRouter();
  const [sendOtp, { loading}] = useMutation(FORGOT_PASSWORD)
  const [showVerification, setShowVerification] = useState(false);
  const [initialValues, setInitialValues] = useState({
    email: '',
  });

  const resendOtp = async(email:string) => {
    const { data } = await sendOtp({
      variables: {
        email
      },
    });
    if (!data?.forgotPassword?.success)
        toast.error(data?.forgotPassword?.message);
      else {
        toast.success(data?.forgotPassword?.message);
        setInitialValues({ email})
        setShowVerification(true);
      }
  }


  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    router.push("/update-password")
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
              onClick={() => router.push("/login") }
                  >
              <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '5px' }}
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
                console.log('values', values);
                resendOtp(values.email)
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

                  <div className="d-grid gap-2 mb-6">
                    <button
                      type="submit"
                      // disabled={!(isValid && dirty)}
                      className="btn-custom mb-4 mt-6"
                    >
                      Proceed
                    </button>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        ) : (
          <OtpPage email={initialValues?.email} title="Forgot Password?" backButton={backToSignup} successHandler={successHandler} />
        )}
      </div>
    </div>
  );
}
