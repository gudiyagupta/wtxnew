'use client';
import React, { useEffect, useState } from 'react';

import { Formik } from 'formik';

import { Spinner, TableHeader } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import validationSchema from '../../../validations/editProfileValidationSchema';
import { useMutation, useQuery } from '@apollo/client';
import { SIGNUP_USER, SEND_OTP } from '../../../graphql/mutation/auth';
import toast from 'react-hot-toast';
import countriesList from '../../../data/countries.json';
// Static imports
import Tabs from '../../../components/tabs';
import PhoneInput from 'react-phone-number-input/input';
import ForgotPassword from '../../../components/modal/forgot-password';
import NewPhoneNumber from '../../../components/modal/new-phone-number';
import SecondStep from './secondStep';
import dropdown from '../../../assets/dropdown.png';
import { GET_USER_DATA } from '../../../../ppd/graphql/queries/index';
// import OtpPage from 'apps/ppd/components/modal/otp';

const EditProfileControl = () => {
  const router = useRouter();
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [next, setNext] = useState(false);
  const [signupUser] = useMutation(SIGNUP_USER);
  const [updatePhoneOpen, setUpdatePhoneOpen] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [loading, setLoading] = useState(false);

  const {
    data: userData,
    loading: userLoading,
    error: userError,
  } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: window?.localStorage?.getItem('userId'),
    },
  });

  const [initialValues, setInitialValues] = useState({
    country:'',
    name:  '',
    email: '',
    mobileNumber: '',
    password: '',
  });

  useEffect(() => {
    if (userData) {
      setInitialValues({
        country: userData?.getUser?.data?.country || '',
        name: userData?.getUser?.data?.fullName || '',
        email: userData?.getUser?.data?.email || '',
        mobileNumber: userData?.getUser?.data?.phoneNo || '',
        password: '',
      });
    }
  }, [userData]);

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

  console.log('editData', userData?.getUser?.data);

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
      </div>

      <Spinner show={userLoading ? true : false}>
        <div className="col-12 col-md-12 col-xl-12 edit_profile_container p-4">
          <div
            className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
            style={{ margin: '40px 20px' }}
          >
            <div className="md-stepper-horizontal ">
              <div className="md-step">
                <div
                  className={`${
                    page === 1 ? 'first-active' : 'first-completed'
                  } md-step-circle `}
                >
                  {page === 1 ? (
                    <span>1</span>
                  ) : (
                    <span>
                      {' '}
                      <img src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-q7g6ha35tk.png" />
                    </span>
                  )}
                </div>
                <div
                  className={`${
                    page === 1 ? 'title-first-active' : 'title-first-completed'
                  } md-step-title`}
                >
                  Personal Details
                </div>
                <div className="md-step-bar-left"></div>
                <div className="md-step-bar-right"></div>
              </div>
              <div className="md-step">
                <div
                  className={`${
                    page === 1 ? 'second-active' : 'second-completed'
                  } md-step-second`}
                >
                  <span>2</span>
                </div>
                <div
                  className={`${
                    page === 1
                      ? 'title-second-active'
                      : 'title-second-completed'
                  } md-step-title`}
                >
                  Professional Details
                </div>
                {/* <div className="md-step-title">Professional Details</div> */}
                <div className="md-step-bar-left"></div>
                <div className="md-step-bar-right"></div>
              </div>
            </div>

            {page === 1 ? (
              <>
                <div className="col-lg-11 mx-auto bac">
                  <div className="d-flex justify-content-center mb-4 mt-6"></div>
                  <Formik
                    initialValues={initialValues}
                    enableReinitialize
                    validationSchema={validationSchema}
                    onSubmit={(values, { setSubmitting }) => {
                      setPage(2);
                      // submitForm(values);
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
                          <div className="custom-select-dropdown">
                            <select
                              className="form-control"
                              name="country"
                              onChange={handleChange}
                              // onBlur={handleBlur}
                              // value={userData?.getUser?.data?.country}
                              value={values.country}
                              // defaultValue={userData?.getUser?.data?.country}
                            >
                              <option value="">Select</option>
                              {countriesList?.map((country) => (
                                <option key={country.code} value={country.code}>
                                  {country.name}
                                </option>
                              ))}
                            </select>
                            <img
                              src={dropdown.src}
                              className="dropdown-icon"
                              alt="dropdown"
                            />
                          </div>
                          {errors.country &&
                            touched.country &&
                            errors.country && (
                              <p className="text-danger mt-2">
                                {errors?.country}
                              </p>
                            )}
                        </div>
                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">Full Name</span>
                            <span className="form-label-required">*</span>
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              // type={`${!show?.new ? 'password' : 'text'}`}
                              id="name"
                              className="form-control custom-input"
                              // placeholder="email@example.com"
                              name="name"
                              onChange={handleChange}
                              // onBlur={handleBlur}
                              value={values.name}
                            />
                          </div>
                          {errors.name && touched.name && errors.name && (
                            <p className="text-danger mt-2">{errors?.name}</p>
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
                            <p className="text-danger mt-2">{errors?.email}</p>
                          )}
                        </div>
                        <div className="mb-4 col-lg-12 d-flex custom-pinput">
                          <div className="w-100">
                            <label
                              className="form-label-custom"
                              htmlFor="email"
                            >
                              <span className="form-label-custom">
                                Phone Number
                              </span>
                              <span className="form-label-required">*</span>
                            </label>
                            <PhoneInput
                              className="form-control custom-input"
                              inputProps={{
                                name: 'phone',
                                required: false,
                                autoFocus: false,
                              }}
                              defaultCountry="US"
                              placeholder="Eg. 9999065439"
                              value={values.mobileNumber}
                              onChange={(e) => setFieldValue('mobileNumber', e)}
                            />
                            {errors.mobileNumber &&
                              touched.mobileNumber &&
                              errors.mobileNumber && (
                                <p className="text-danger mt-2">
                                  {errors?.mobileNumber}
                                </p>
                              )}
                            {/* {(values?.mobileNumber?.length >= 8 && values?.mobileNumber?.length <= 13) && !values.isMobileVerified && (
                    <p className="text-danger">Mobile Number not verified!</p>
                  )} */}
                          </div>
                        </div>

                        <p
                          className="forgot-navigation"
                          onClick={() => setUpdatePhoneOpen(true)}
                        >
                          <a
                            href="#"
                            className="label"
                            // style={{ color: '#1A96F0' }}
                          >
                            Update Phone Number{' '}
                          </a>{' '}
                        </p>

                        <div className="mb-3">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">Password</span>
                            {/* <span className="form-label-required">*</span> */}
                          </label>
                          <div className="input-group flex-nowrap">
                            <input
                              type={`${!show?.old ? 'password' : 'text'}`}
                              id="password"
                              className="form-control custom-input  border-end-0"
                              // placeholder="email@example.com"
                              name="password"
                              onChange={handleChange}
                              // onBlur={handleBlur}
                              value={values.password}
                            />
                            <span
                              onClick={(e) => {
                                e.preventDefault();
                                setShow({ ...show, old: !show.old });
                              }}
                              className="input-group-text cursor-pointer password-input  bg-transparent"
                              id="addon-wrapping"
                            >
                              <i
                                className={`feather-icon icon-${
                                  !show?.old ? 'eye' : 'eye-off'
                                } me-2 eyeICon`}
                              ></i>
                            </span>
                          </div>
                          {errors.password &&
                            touched.password &&
                            errors.password && (
                              <p className="text-danger mt-2">
                                {errors?.password}
                              </p>
                            )}
                        </div>
                        <div className="text-right forgot-navigation">
                          <p
                            className="forgot-navigation"
                            onClick={() => setForgotPasswordOpen(true)}
                          >
                            <a
                              href="#"
                              className="label"
                              // style={{ color: '#1A96F0' }}
                            >
                              Forgot Password?{' '}
                            </a>{' '}
                          </p>
                        </div>
                        <div className="h-50 d-flex justify-content-end">
                          {page === 1 ? (
                            <button
                              className="btn-internal-1 btn-absol1"
                              style={{ marginRight: '10px' }}
                              type="submit"
                            >
                              Next
                            </button>
                          ) : (
                            ''
                          )}
                          <button
                            className="btn-update btn-absol2"
                            style={{ marginRight: '10px' }}
                          >
                            Update
                          </button>
                        </div>
                      </form>
                    )}
                  </Formik>
                </div>
                {updatePhoneOpen && (
                  <NewPhoneNumber number={userData?.getUser?.data?.phoneNo} onClose={() => setUpdatePhoneOpen(false)} />
                )}
                {forgotPasswordOpen && (
                  <ForgotPassword
                    onClose={() => setForgotPasswordOpen(false)}
                  />
                )}
              </>
            ) : page === 2 ? (
              <SecondStep data={userData?.getUser?.data}/>
            ) : (
              ''
            )}
          </div>
        </div>
      </Spinner>
    </div>
  );
};

export default EditProfileControl;
