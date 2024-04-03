'use client';
import React, { useState } from 'react';

import { Formik } from 'formik';

import { TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import validationSchema from '../../../validations/registerValidation';
import { useMutation, useQuery } from '@apollo/client';
import { SIGNUP_USER, SEND_OTP } from '../../../graphql/mutation/auth';
import toast from 'react-hot-toast';
import countriesList from '../../../data/countries.json';
// Static imports
import Tabs from '../../../components/tabs';
import PhoneInput from 'react-phone-input-2';
import OtpPage from 'apps/ppd/components/modal/otp';

const EditProfileControl = () => {
  const router = useRouter();
  const [signupUser] = useMutation(SIGNUP_USER);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    business_name: '',
    country: 'US',
    email: '',
    password: '',
    confirm_password: '',
    name: '',
    tc: false,
    isMobileVerified: true,
    mobileNumber: '',
    website_url: '',
  });
  const [showVerification, setShowVerification] = useState(false);
  const [options, setOptions] = useState([
    {
      name: 'Personal Details',
      status: true,
    },
    {
      name: 'Professional Details',
      status: false,
    },
    {
      name: 'Media Files',
      status: false,
    },
  ]);

  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      const {
        name,
        email,
        password,
        country,
        mobileNumber,
        business_name,
        website_url,
      } = values;
      const body = {
        fullName: name,
        phoneNo: mobileNumber,
        businessName: business_name,
        email,
        password,
        country,
        companywebsite: website_url,
      };
      const { data } = await signupUser({
        variables: {
          input: body,
        },
      });

      if (!data?.ppdSignup?.success) {
        toast.error(data?.ppdSignup?.message);
        setLoading(false);
      } else {
        // toast.success(data?.ppdSignup?.message);
        // showOtpModal(values)
        toast.success('Otp sent succesfully!');
        setLoading(false);
        setShowVerification(true);
        setInitialValues(values);
      }
    } catch (err: any) {
      console.log('data api error', err);
      toast.error(err?.message);
      setLoading(false);
    }
  };

  const updateOptions = (index: number) => {
    const updatedStatus = options.map((opt: any, index1: number) => {
      if (index === index1) return { ...opt, status: true };
      else return { ...opt, status: false };
    });
    setOptions(updatedStatus);
  };

  return (
    <div className="table-tabs rounded rf-det-container position-relative">
      <div className="d-flex justify-content-between detail-top-box2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Edit Profile</h5>
        </div>
        <div className="h-50 d-flex justify-content-end">
          <button className="btn-internal-1" style={{ marginRight: '10px' }}>
            Next
          </button>
          <button className="btn-internal-1" style={{ marginRight: '10px' }}>
            View Details
          </button>
        </div>
      </div>
      <>
        <div
          className="col-12 col-md-12 col-xl-12 edit_profile_container p-4"
          //   style={{ height: 'auto' }}
        >
          <div
            className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
            style={{ margin: '40px 20px' }}
          >
            {!showVerification ? (
              <div className="col-lg-11 mx-auto bac">
                <div className="d-flex justify-content-center mb-4 mt-6"></div>
                <Formik
                  initialValues={initialValues}
                  enableReinitialize
                  validationSchema={validationSchema}
                  onSubmit={(values, { setSubmitting }) => {
                    submitForm(values);
                    console.log('values', values);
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
                          <span className="form-label-custom">Country</span>
                          <span className="form-label-required">*</span>
                        </label>
                        <select
                          className="form-control"
                          name="country"
                          onChange={handleChange}
                          // onBlur={handleBlur}
                          value={values.country}
                          required
                        >
                          <option value="">Select</option>
                          {countriesList?.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.name}
                            </option>
                          ))}
                        </select>
                        {errors.country &&
                          touched.country &&
                          errors.country && (
                            <p className="text-danger">{errors?.country}</p>
                          )}
                      </div>

                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Full Name</span>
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
                        </div>
                        {errors.password &&
                          touched.password &&
                          errors.password && (
                            <p className="text-danger">{errors?.password}</p>
                          )}
                      </div>

                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Email ID</span>
                          <span className="form-label-required">*</span>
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
                      <div className="mb-4 col-lg-12 d-flex custom-pinput">
                        <div className="w-100">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">
                              Phone Number
                            </span>
                            <span className="form-label-required">*</span>
                          </label>
                          {/* <PhoneInput
                            name="mobileNumber"
                            defaultCountry="US"
                            placeholder="Eg. 9999065439"
                            value={values.mobileNumber}
                            onChange={(e) => setFieldValue('mobileNumber', e)}
                          /> */}
                          {errors.mobileNumber &&
                            touched.mobileNumber &&
                            errors.mobileNumber && (
                              <p className="text-danger">
                                {errors?.mobileNumber}
                              </p>
                            )}
                          {/* {(values?.mobileNumber?.length >= 8 && values?.mobileNumber?.length <= 13) && !values.isMobileVerified && (
                      <p className="text-danger">Mobile Number not verified!</p>
                    )} */}
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Password</span>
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
                                !show?.old ? 'eye' : 'eye-off'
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
                      {values.email && !values.isMobileVerified && (
                        <div className="w-100 mb-4">
                          {/* <ReactSliderVerify
                        ref={ref}
                        successTips="Email Verified"
                        tips="Please slide to verify"
                        onSuccess={() => {
                          setShowVerification(true)
                          console.log("aa", values);
                          
                          setInitialValues(values)
                        }}
                      /> */}
                        </div>
                      )}
                      <div className="form-check custom-check">
                        {/* <input
                      className="form-check-input"
                      type="checkbox"
                      id="flexCheckDefault"
                      name="tc"
                      checked={values.tc}
                      onChange={handleChange}
                      // onBlur={handleBlur}
                    /> */}
                        <label
                          className="form-check-label"
                          htmlFor="flexCheckDefault"
                        >
                          <p className="checkbox-label1">
                            <a href="#" className="checkbox-label text-right">
                              Privacy Policy{' '}
                            </a>{' '}
                          </p>
                        </label>
                      </div>
                      {errors.tc && touched.tc && errors.tc && (
                        <p className="text-danger">
                          Please agree to the above terms and conditions
                        </p>
                      )}
                    </form>
                  )}
                </Formik>
              </div>
            ) : (
            //   <OtpPage
            //     title="Validate OTP"
            //     // backButton={backToSignup}
            //     email={initialValues?.email}
            //     // successHandler={successHandler}
            
            //   />
            ""
            )}
          </div>
        </div>
      </>
    </div>
  );
};

export default EditProfileControl;
