'use client';

import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import PhoneInput from 'react-phone-number-input';

import validationSchema from '../../../validations/registerValidation';
import { useState, useEffect } from 'react';
import OtpPage from '../../../components/modal/otp';
import {
  SIGNUP_USER,
  SEND_OTP,
  SOCIAL_SIGNUP_USER,
} from '../../../graphql/mutation/auth';
import toast from 'react-hot-toast';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import 'react-slider-verify/dist/index.css';
import Cookies from 'js-cookie';
import useSocialAuth from 'apps/ppd/hooks/useSocialAuth';
import SocialValidationSchema from 'apps/ppd/validations/socialSignupValidator';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/ppd/utils';
import { MixPanelRegister, trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_AUTH_REGISTER,
  PPD_AUTH_SOCIAL_REGISTER,
} from 'apps/ppd/constants/mix_panel_constant';
import Tooltip from 'apps/ppd/components/tooltip/DynamicTooltip';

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
  const [showVerification, setShowVerification] = useState(false);
  const [countryList, setCountryList] = useState([]);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [accessToken, setAccessToken] = useState('');

  const [initialValues, setInitialValues] = useState({
    // business_name: '',
    country: 'US',
    email: socialData?.email || '',
    password: '',
    confirm_password: '',
    name: socialData?.displayName || '',
    tc: false,
    isMobileVerified: true,
    mobileNumber: socialData?.phoneNumber || undefined,
    ssoConsent: false
    // website_url: '',
  });

  useEffect(() => {
    if (socialData?.accessToken.length) {
      setInitialValues((prev) => ({
        ...prev,
        email: socialData?.email,
        mobileNumber: socialData?.phoneNumber,
        name: socialData?.displayName,
        socialToken: socialData.accessToken,
      }));
    }
  }, [socialData]);

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    router.push('/login');
  };

  useEffect(() => {
    getCountry();
    clearUserData();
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

  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      const {
        name,
        email,
        password,
        country,
        mobileNumber,
        // business_name,
        // website_url,
      } = values;
      const body = {
        fullName: name,
        phone: mobileNumber,
        ...(values?.ssoConsent && { ssoConsent: values?.ssoConsent }),
        // businessName: business_name,
        email,
        password,
        country,
        // ...(website_url && website_url.trim() !== "" && { companywebsite: website_url }),
      };
      if (isSocial) {
        const body = {
          fullName: values.name,
          phone: values.mobileNumber,
          email: values.email,
          accessToken: values?.socialToken,
          // businessName: values.business_name,
          country: values.country,
          // companywebsite: values.website_url,
        };
        const { data } = await socialSignupUser({
          variables: {
            input: body,
          },
        });
        MixPanelRegister({
          fullName: values.name,
          phone: values.mobileNumber,
          email: values.email,
          accessToken: values?.socialToken,
          // businessName: values.business_name,
          country: values.country,
          status: data?.socialSignUp?.success,
        });
        trackMixpanelEvent(PPD_AUTH_SOCIAL_REGISTER);
        if (!data?.socialSignUp?.success) {
          toast.error(data?.socialSignUp?.message);
          setLoading(false);
          return;
        } else if (data?.socialSignUp?.isEmailVerified === true) {
          localStorage.setItem('userName', data?.socialSignUp?.userName);
          localStorage.setItem('email', data?.socialSignUp?.email);
          Cookies.set('userId', data?.socialSignUp?.userId, {
            expires: 1,
            secure: true,
          });
          Cookies.set('accessToken', data?.socialSignUp?.accessToken, {
            expires: 1,
            secure: true,
          });
          Cookies.set('idToken', data?.socialSignUp?.idToken, {
            expires: 1,
            secure: true,
          });
          Cookies.set('onboardedStatus',   data?.socialSignUp?.onboardedStatus, {
            expires: 1,
            secure: true,
          });
          Cookies.set('refreshToken',data?.socialSignUp?.refreshToken, {
              expires: 1,
              secure: true,
          });
          setFCMCalled(true);
          clearUserData();
          window.location.href = '/onboarding';
        } else {
          toast.success('OTP sent successfully!');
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
        MixPanelRegister({
          fullName: name,
          phone: mobileNumber,
          // businessName: business_name,
          email: email,
          country: country,
          status: data?.ppdSignup?.success,
        });
        trackMixpanelEvent(PPD_AUTH_REGISTER);

        if (!data?.ppdSignup?.success) {
          toast.error(data?.ppdSignup?.message);
          setLoading(false);
        } else {
          toast.success('OTP sent successfully!');
          setLoading(false);
          setShowVerification(true);
          setInitialValues(values);
        }
      }
    } catch (err: any) {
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
                  {/* Country */}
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
                    </div>

                    {errors.country && touched.country && errors.country && (
                      <p className="text-danger">{errors?.country}</p>
                    )}
                  </div>

                  {/* Email Address */}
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

                  {/* password */}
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
                              className={`feather-icon icon-${!show?.new ? 'eye-off' : 'eye'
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
                              className={`feather-icon icon-${!show?.old ? 'eye-off' : 'eye'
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

                  {/* Business Name */}
                  {/* <div className="mb-3">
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
                  </div> */}

                  {/* Full Name */}
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Full Name</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="form-control custom-input"
                      disabled={socialData?.displayName ? true : false}
                      name="name"
                      onChange={handleChange}
                      value={values.name}
                    />
                    {errors.name && touched.name && errors.name && (
                      <p className="text-danger">{errors?.name as string}</p>
                    )}
                  </div>

                  {/* Phone Number */}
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
                          <p className="text-danger">
                            {errors?.mobileNumber as string}
                          </p>
                        )}
                      {/* {(values?.mobileNumber?.length >= 8 && values?.mobileNumber?.length <= 13) && !values.isMobileVerified && (
                      <p className="text-danger">Mobile Number not verified!</p>
                    )} */}
                    </div>
                  </div>

                  {/* Website URL */}
                  {/* <div className="mb-3">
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
                  </div> */}
                  {values.email && !values.isMobileVerified && (
                    <div className="w-100 mb-4">

                    </div>
                  )}
                  {/* Data Sharing Consent */}
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="ssoConsent"
                      name="ssoConsent"
                      checked={values.ssoConsent}
                      onChange={handleChange}
                    />
                    <label
                      className="form-check-label fw-semibold fs-6"
                      htmlFor="dataSharingConsent"
                    >
                      <span className="fs-6 me-1">I agree to data sharing across World TradeX platforms</span>
                      <Tooltip>  
                        <p className="mb-3 fs-6 text-secondary">
                        I authorize <strong>World TradeX</strong> to securely use this account across all its
                        services to streamline login and onboarding, in accordance with the{' '}
                        <span className="checkbox-label">
                          <a href="/privacy-policy" target="_blank" className="checkbox-label">
                            Privacy Policy
                          </a>
                          .
                        </span>
                      </p>
                      </Tooltip>
                      {/* <span className="text-danger">*</span> */}
                    </label>
                  </div>
                  <div className="form-check custom-check mb-4 w-auto">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="tc"
                      name="tc"
                      checked={values.tc}
                      onChange={(e) => {
                        handleChange(e);
                      }}
                    // onBlur={handleBlur}
                    />
                    <label className="form-check-label" htmlFor="tc">
                      {/* <div className="row"> */}
                        <p className="checkbox-label1 m-0">
                          {' '}
                          I agree to{' '}
                          <a
                            href="/terms"
                            target="_blank"
                            className="checkbox-label"
                          >
                            Terms & Services{' '}
                          </a>
                          and{' '}
                          <a
                            href="/privacy-policy"
                            target="_blank"
                            className="checkbox-label"
                          >
                            Privacy Policy{' '}
                          </a>{' '}
                        </p>
                      {/* </div> */}
                    </label>
                  </div>
                  {errors.tc && touched.tc && errors.tc && (
                    <p className="text-danger mt-6 mt-md-0">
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
