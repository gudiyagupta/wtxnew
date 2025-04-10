'use client';

import { useState, useEffect } from 'react';
import { Formik } from 'formik';
import { useMutation, useQuery } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import Cookies from 'js-cookie';
import { auth, provider, appleProvider} from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import toast from 'react-hot-toast';
// custom components
import validationSchema from '../../../validations/registerValidation';
import socialValidationSchema from '../../../validations/socialSignupValidation'
import OtpPage from '../../../components/modal/otp';
import countriesList from '../../../data/countries.json';
import { clearUserData, handleNameBlur } from 'apps/seller/utils/functions';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import useSocialAuth from 'apps/seller/hooks/useSocialAuth';
// api
import { SIGNUP_USER, SEND_OTP, SOCIAL_SIGNUP_USER } from '../../../graphql/mutation/auth';
import { VERIFY_SOCIAL_LOGIN } from '../../../graphql/queries/index';
// css
import 'react-slider-verify/dist/index.css';

export default function RegisterControl() {
  // const ref = useRef({} as any);
  const socialData: any = useSocialAuth();

  const [accessToken, setAccessToken] = useState("")
  const [isSocial, setIsSocial] = useState(false);
  const [fcmCalled, setFCMCalled] = useState(false);
  const [loading, setLoading] = useState(false)
  
  const [showVerification, setShowVerification] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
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
    login_option: '',
    entityName: '',
    entityAddress: ''
  });

  const [signupUser] = useMutation(SIGNUP_USER); /* api - signup */ 
  const [sendOtp] = useMutation(SEND_OTP); /* api - send otp */
  
  // api - social signup 
  const [socialSignupUser] = useMutation(SOCIAL_SIGNUP_USER, {
    errorPolicy: 'all',
  });

  const backToSignup = () => {
    setShowVerification(false);
  };
  
  const showOtpModal = async(values:any) => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email: values.email
        },
      },
    });
    if (!data?.resendOtp?.success)
        toast.error(data?.resendOtp?.message);
      else {
        //
      }
      setLoading(false);
  }

  // function to handle social signup
  const handleSocialSignup = async (values: any) => {
    const body = {
      fullName: values?.name,
      email: values?.email,
      businessName: values?.business_name,
      phone: values?.mobileNumber,
      country: values?.country,
      accessToken: values?.socialToken,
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
      localStorage.setItem('userId', data?.socialSignUp?.userId);
      localStorage.setItem('userName', data?.socialSignUp?.userName);
      localStorage.setItem('email', data?.socialSignUp?.email);
      localStorage.setItem('accessToken', data?.socialSignUp?.accessToken);
      Cookies.set('accessToken', data?.socialSignUp?.accessToken, {
        expires: 1,
        secure: true,
      });
      localStorage.setItem('idToken', data?.socialSignUp?.idToken);
      localStorage.setItem('refreshToken', data?.socialSignUp?.refreshToken);
      setFCMCalled(true);
      clearUserData();
      window.location.href = '/onboarding';
    } else {
      setLoading(false);
      setInitialValues(values);
    }
  };

  const handleUserSignup = async (values:any) => {
    const { name, email, password, country, mobileNumber, business_name } =
        values;
      const body = {
        fullName: name,
        phoneNo: mobileNumber,
        businessName: business_name,
        email,
        password,
        country,
      };
    const { data } = await signupUser({
      variables: {
        input: body,
      },
    });

    if (!data?.sellerSignup?.success){
      toast.error(data?.sellerSignup?.message);
      setLoading(false);
    }
    else {
      // toast.success(data?.sellerSignup?.message);
      // showOtpModal(values)
      toast.success("Otp sent succesfully!");
      setShowVerification(true);
      setInitialValues(values);
      setLoading(false);
    }
  }

  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      if(isSocial){
        handleSocialSignup(values)
      }else{
        handleUserSignup(values)
    }
    } catch (err: any) {
      console.log('signup error', err);
      toast.error(err?.message);
      setLoading(false);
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
  
  useEffect(()=>{
    clearUserData()
  },[])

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
              <h2 className="text-center header-main">Start Selling </h2>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={
                isSocial ? socialValidationSchema : validationSchema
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
                  <div className="mb-3 position-relative">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Country</span>
                      <span className="form-label-required">*</span>
                    </label>
                    <select
                      id="country_dropdown"
                      className="form-control"
                      name="country"
                      onChange={handleChange}
                      // onBlur={handleBlur}
                      value={values.country}
                      required
                    >
                      {countriesList?.map((country) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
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
                      {/* login password */}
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

                      {/* confirm password */}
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

                  {/* Login via USDA */}
                  <div className="mb-3">
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="loginViaUsda"
                        name="login_option"
                        checked={values.login_option === 'usda'}
                        onChange={(e) =>
                          setFieldValue(
                            'login_option',
                            e.target.checked ? 'usda' : ''
                          )
                        }
                      />
                      <label
                        className="form-label-custom"
                        htmlFor="loginViaUsda"
                      >
                        Login via USDA
                      </label>
                    </div>
                  </div>

                  {values.login_option === 'usda' ? (
                    <>
                      {/* Entity Name */}
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Entity Name</span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="entityName"
                          className="form-control custom-input"
                          name="entityName"
                          onChange={handleChange}
                          onBlur={(e) => handleNameBlur(e, setFieldValue)}
                          value={values.entityName}
                        />
                        {errors.entityName &&
                          touched.entityName &&
                          errors.entityName && (
                            <p className="text-danger">{errors?.entityName}</p>
                          )}
                      </div>

                      {/* Entity Address */}
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Entity Address
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="entityAddress"
                          className="form-control custom-input"
                          name="entityAddress"
                          onChange={handleChange}
                          onBlur={(e) => handleNameBlur(e, setFieldValue)}
                          value={values.entityAddress}
                        />
                        {errors.entityAddress &&
                          touched.entityAddress &&
                          errors.entityAddress && (
                            <p className="text-danger">
                              {errors?.entityAddress}
                            </p>
                          )}
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Business Name */}
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">
                            Business Name
                          </span>
                          <span className="form-label-required">*</span>
                        </label>
                        <input
                          type="text"
                          id="business_name"
                          className="form-control custom-input"
                          // placeholder="email@example.com"
                          name="business_name"
                          onChange={handleChange}
                          onBlur={(e) => handleNameBlur(e, setFieldValue)}
                          value={values.business_name}
                        />
                        {errors.business_name &&
                          touched.business_name &&
                          errors.business_name && (
                            <p className="text-danger">
                              {errors?.business_name}
                            </p>
                          )}
                      </div>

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
                          // placeholder="email@example.com"
                          name="name"
                          onChange={handleChange}
                          onBlur={(e) => handleNameBlur(e, setFieldValue)}
                          value={values.name}
                          disabled={socialData?.displayName ? true : false}
                        />
                        {errors.name && touched.name && errors.name && (
                          <p className="text-danger">
                            {errors?.name as string}
                          </p>
                        )}
                      </div>
                    </>
                  )}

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
                      id="flexCheckDefault"
                      name="tc"
                      checked={values.tc}
                      onChange={handleChange}
                      // onBlur={handleBlur}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="flexCheckDefault"
                    >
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
          />
        )}
      </div>
    </div>
  );
}
