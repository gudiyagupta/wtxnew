'use client';

import { Formik } from 'formik';
import { useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import PhoneInput from 'react-phone-number-input';

import validationSchema from '../../../validations/registerValidation';
import { useState, useRef, useEffect } from 'react';
import OtpPage from '../../../components/modal/otp';
import {
  SIGNUP_USER,
  SEND_OTP,
  SOCIAL_SIGNUP_USER,
} from '../../../graphql/mutation/auth';
import toast from 'react-hot-toast';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import ReactSliderVerify from 'react-slider-verify';
import { VERIFY_SOCIAL_LOGIN } from '../../../graphql/queries/index';
import 'react-slider-verify/dist/index.css';
import dropdown from '../../../assets/dropdown.png';
import Cookies from 'js-cookie';
import useSocialAuth from 'apps/ppd/hooks/useSocialAuth';
import SocialValidationSchema from 'apps/ppd/validations/socialSignupValidator';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/ppd/utils';

export default function RegisterControl() {
  const [signupUser] = useMutation(SIGNUP_USER, {
    errorPolicy: 'all',
  });
  const [sendOtp] = useMutation(SEND_OTP, {
    errorPolicy: 'all',
  });
  const [socialSignupUser] = useMutation(SOCIAL_SIGNUP_USER, {
    errorPolicy: 'all',
  });

  const socialData: any = useSocialAuth();
  const [loading, setLoading] = useState(false);
  const [isSocial, setIsSocial] = useState(false);
  const [fcmCalled, setFCMCalled] = useState(false);

  const router = useRouter();
  const ref = useRef({} as any);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [showVerification, setShowVerification] = useState(false);
  const [termsToggler, setTermsToggler] = useState(false);
  const [countryList, setCountryList] = useState([]);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [accessToken, setAccessToken] = useState('');
  const { data } = useQuery(VERIFY_SOCIAL_LOGIN, {
    variables: {
      token: accessToken,
    },
    errorPolicy: 'all',
  });
  const [initialValues, setInitialValues] = useState({
    business_name: '',
    country: 'US',
    email: socialData?.email || '',
    password: '',
    confirm_password: '',
    name: socialData?.displayName || '',
    tc: false,
    isMobileVerified: true,
    mobileNumber: socialData?.phoneNumber || undefined,
    website_url: '',
  });
  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  const verifySignInWithSocials = async (body: any) => {
    try {
      const { data } = await socialSignupUser({
        variables: {
          input: body,
        },
      });

      console.log('data', data);
      if (!data?.socialSignUp?.success) {
        toast.error(data?.socialSignUp?.message);
      } else {
        // toast.success('Logged in Successfully');
        // Cookies.set('accessToken', accessToken, { expires: 1, secure: true });
        // localStorage.setItem('accessToken', accessToken);
        // localStorage.setItem('idToken', accessToken);
        // localStorage.setItem('refreshToken', accessToken);
        // if (data?.socialSignUp?.onboardedStatus === 'false')
        //   window.location.href = '/onboarding';
        // else window.location.href = '/app/dashboard';
      }
      // setAccessToken('');
    } catch (err) {
      console.log('err', err);
    }
  };

  useEffect(() => {
    if (socialData?.accessToken.length) {
      setInitialValues((prev) => ({
        ...prev,
        email: socialData?.email,
        mobileNumber: socialData?.phoneNumber,
        name: socialData?.displayName,
        socialToken:socialData.accessToken
      }));
    }
  }, [socialData]);
console.log("socialData",socialData);

  
  // useEffect(() => {
  //   if (validateAuth()) {
  //     router.push('/app/dashboard');
  //   }
  // }, []);
  const backToSignup = () => {
    setShowVerification(false);
  };
  // console.log('ii', initialValues);

  const successHandler = () => {
    router.push('/login');
  };

  useEffect(() => {
    getCountry();
    clearUserData()
  }, []);

  const getCountry = async () => {
    const requestOptions = {
      method: 'GET',
      redirect: 'follow' as RequestRedirect,
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/states',
        requestOptions
      );
      const result = await response.json();
      setCountryList(result?.data);
    } catch (error) {
      console.log('error', error);
    }
  };

  const showOtpModal = async (values: any) => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email: values.email,
        },
      },
    });
    if (!data?.resendOtp?.success) toast.error(data?.resendOtp?.message);
    else {
      //
    }
    setLoading(false);
  };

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
        phone: mobileNumber,
        businessName: business_name,
        email,
        password,
        country,
        companywebsite: website_url,
      };
      if (isSocial) {
        const body = {
          fullName: values.name,
          phone: values.mobileNumber,
          email: values.email,
          accessToken: values?.socialToken,
          businessName: values.business_name,
          country: values.country,
          companywebsite: values.website_url,
        };
        const { data } = await socialSignupUser({
          variables: {
            input: body,
          },
        });
        if (!data?.socialSignUp?.success) {
          toast.error(data?.socialSignUp?.message);
          setLoading(false);
          return;
        } else if (data?.socialSignUp?.isEmailVerified === true) {
          console.log('data social', data);
          localStorage.setItem('userId', data?.socialSignUp?.userId);
          localStorage.setItem('accessToken', data?.socialSignUp?.accessToken);
          Cookies.set('accessToken', data?.socialSignUp?.accessToken, {
            expires: 1,
            secure: true,
          });
          localStorage.setItem('idToken', data?.socialSignUp?.idToken);
          localStorage.setItem(
            'refreshToken',
            data?.socialSignUp?.refreshToken
          );
          setFCMCalled(true)
          clearUserData()
          window.location.href ='/onboarding'
        } else {
          toast.success('Otp sent succesfully!');
          setLoading(false);
          setShowVerification(true);
          setInitialValues(values);
        }
      } else {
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
      }
    } catch (err: any) {
      console.log('data api error', err);
      toast.error(err?.message);
      setLoading(false);
    }
  };

  return (
    <div
      className="col-12 col-md-12 col-xl-12 sign_up_container p-4"
      //   style={{ height: 'auto' }}
    >
      <div
        className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
      {fcmCalled && <FcmTokenComp />}
        {!showVerification ? (
          <div className="col-lg-11 mx-auto bac">
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center header-main">Sign Up </h2>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={
                isSocial ? SocialValidationSchema : validationSchema
              }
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
                  <div className="mb-3 position-relative">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Country</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <div className="custom-select-dropdown">
                      <select
                        id="country_dropdown"
                        className="form-control"
                        name="country"
                        onChange={handleChange}
                        // onBlur={handleBlur}
                        value={values.country}
                        required
                      >
                        {countryList?.map((country: any) => (
                          <option key={country.iso2} value={country.iso2}>
                            {country.name}
                          </option>
                        ))}
                      </select>
                      {/* <img
                        src={dropdown.src}
                        className="dropdown-icon"
                        alt="dropdown"
                      /> */}
                    </div>

                    {errors.country && touched.country && errors.country && (
                      <p className="text-danger">{errors?.country}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Email Address</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="form-control custom-input"
                      name="email"
                      disabled={socialData?.email ? true : false}
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.email}
                    />
                    {errors.email && touched.email && errors.email && (
                      <p className="text-danger">{errors?.email as string}</p>
                    )}
                  </div>
                  {!isSocial && (
                    <>
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Login Password
                          </span>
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
                        {errors.password &&
                          touched.password &&
                          errors.password && (
                            <p className="text-danger">{errors?.password}</p>
                          )}
                      </div>

                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Confirm Password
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
                    </>
                  )}

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Business Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="business_name"
                      className="form-control custom-input"
                      // placeholder="email@example.com"
                      name="business_name"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.business_name}
                    />
                    {errors.business_name &&
                      touched.business_name &&
                      errors.business_name && (
                        <p className="text-danger">{errors?.business_name}</p>
                      )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Full Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="form-control custom-input"
                      // placeholder="email@example.com"
                      disabled={socialData?.displayName ? true : false}
                      name="name"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.name}
                    />
                    {errors.name && touched.name && errors.name && (
                      <p className="text-danger">{errors?.name as string}</p>
                    )}
                  </div>

                  <div className="mb-4 col-lg-12 d-flex custom-pinput">
                    <div className="w-100">
                      <label className="form-label-custom" htmlFor="email">
                        <span className="form-label-custom">Phone Number</span>
                        <span className="form-label-required">*</span>
                      </label>
                      <PhoneInput
                        name="mobileNumber"
                        defaultCountry="US"
                        placeholder="Eg. 9999065439"
                        disabled={socialData?.phoneNumber ? true : false}
                        value={values.mobileNumber}
                        onChange={(e) => setFieldValue('mobileNumber', e)}
                      />
                      {errors.mobileNumber &&
                        touched.mobileNumber &&
                        errors.mobileNumber && (
                          <p className="text-danger">{errors?.mobileNumber as string}</p>
                        )}
                      {/* {(values?.mobileNumber?.length >= 8 && values?.mobileNumber?.length <= 13) && !values.isMobileVerified && (
                      <p className="text-danger">Mobile Number not verified!</p>
                    )} */}
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Website URL</span>
                    </label>
                    <input
                      type="text"
                      id="website_url"
                      className="form-control custom-input"
                      // placeholder="email@example.com"
                      name="website_url"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.website_url}
                    />
                    {errors.website_url &&
                      touched.website_url &&
                      errors.website_url && (
                        <p className="text-danger">{errors?.website_url}</p>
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

                  <div className="form-check custom-check w-auto">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="tc"
                      name="tc"
                      checked={values.tc}
                      onChange={(e) => {
                        console.log(e, 'handleChange called');
                        handleChange(e);
                      }}
                      // onBlur={handleBlur}
                    />
                    <label className="form-check-label  ps-3" htmlFor="tc">
                      <div className="row">
                        <p className="checkbox-label1 m-0">
                          {' '}
                          I agree to{' '}
                          <a href="#" className="checkbox-label">
                            Terms & Services{' '}
                          </a>
                          and{' '}
                          <a href="#" className="checkbox-label">
                            Privacy Policy{' '}
                          </a>{' '}
                        </p>
                      </div>
                    </label>
                  </div>
                  {errors.tc && touched.tc && errors.tc && (
                    <p className="text-danger">
                      Please agree to the above terms and conditions
                    </p>
                  )}
                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-custom mb-4 mt-6"
                    >
                      {!loading ? (
                        'Register'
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
                  {!isSocial && (
                    <>
                      <div className="d-flex align-items-center justify-content-center">
                        <h2 className="fs-5 fw-normal">or</h2>
                      </div>
                      <div className="d-lg-flex gap-2">
                        <button
                          // disabled={loading}
                          className="btn-custom1 mb-lg-10 mt-4"
                          onClick={(e) => {
                            e.preventDefault();
                            try {
                              signInWithPopup(auth, provider)
                                .then((data: any) => {
                                  setIsSocial(true);
                                  setAccessToken(data.user.accessToken);
                                  console.log('data from firebase', data);
                                })
                                .catch((err) => console.log('err', err));
                            } catch (err) {
                              console.log('err', err);
                            }
                          }}
                        >
                          <img
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-o6hmfy3x2dn.png"
                            alt="Google"
                          />
                          Sign Up with Google
                        </button>
                        <button
                          // disabled={loading}
                          onClick={(e) => {
                            try {
                              e.preventDefault();
                              signInWithPopup(auth, appleProvider)
                                .then((data: any) => {
                                  setIsSocial(true);
                                  setAccessToken(data.user.accessToken);
                                })
                                .catch((error) => {
                                  console.log(error.message);
                                });
                            } catch (err) {
                              console.log('err', err);
                            }
                          }}
                          className="btn-custom1 mb-10 mt-4"
                        >
                          <img
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-qyizah1tymq.png"
                            alt="Google"
                          />
                          Sign Up with Apple
                        </button>
                      </div>
                    </>
                  )}
                </form>
              )}
            </Formik>
          </div>
        ) : (
          <OtpPage
            title="Validate OTP"
            backButton={backToSignup}
            email={initialValues?.email}
            successHandler={successHandler}
          />
        )}
      </div>
    </div>
  );
}
