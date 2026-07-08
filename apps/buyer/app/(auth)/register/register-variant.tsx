'use client';
// third party
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { Formik } from 'formik';
import PhoneInput from 'react-phone-number-input';
import toast from 'react-hot-toast';
import Image from 'next/image';

import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import 'react-slider-verify/dist/index.css';
import { VERIFY_SOCIAL_LOGIN } from '../../../graphql/queries/index';
import useSocialAuth from 'apps/buyer/hooks/useSocialAuth';
import Cookies from 'js-cookie';
// custom
import validationSchema from '../../../validations/registerValidation';
import socialValidationSchema from '../../../validations/socialSignupValidation';
import OtpPage from '../../../components/modal/otp';
import countriesList from '../../../data/countries.json';
import { clearUserData } from 'apps/buyer/utils/functions';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/buyer/components/currency/language-currency';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';
// api
import {
  SIGNUP_USER,
  SOCIAL_SIGNUP_USER,
} from '../../../graphql/mutation/auth';
// mixpanel events
import {
  MixPanelRegister,
  trackMixpanelEvent,
} from 'apps/buyer/utils/mixPanel';
import { BUYER_REGISTER } from 'apps/buyer/constants/mix_panel_constant';
// css
import 'react-slider-verify/dist/index.css';

export default function RegisterControl() {
  const router = useRouter();
  const socialData: any = useSocialAuth();

  const [accessToken, setAccessToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [initialValues, setInitialValues] = useState({
    country: 'US',
    email: socialData?.email || '',
    password: '',
    confirm_password: '',
    name: socialData?.displayName || '',
    tc: false,
    isMobileVerified: true,
    mobileNumber: socialData?.phoneNumber || undefined,
  });
  const [isSocial, setIsSocial] = useState(false);
  const [fcmCalled, setFCMCalled] = useState(false);

  const [signupUser] = useMutation(SIGNUP_USER); /* api - signup */

  // api - social signup 
  const [socialSignupUser] = useMutation(SOCIAL_SIGNUP_USER, {
    errorPolicy: 'all',
  });

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    router.push('/login');
  };

  // function to handle social signup
  const handleSocialSignup = async (values: any) => {
    const body = {
      fullName: values?.name,
      email: values?.email,
      country: values?.country,
      phone: values?.mobileNumber,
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
      localStorage.setItem('email', data?.socialSignUp?.email);
      localStorage.setItem('userName', data?.socialSignUp?.userName);
      Cookies.set('userId', data?.socialSignUp?.userId, {
        expires: 1,
        secure: true,
      });
      Cookies.set('accessToken', data?.socialSignUp?.accessToken, {
        expires: 1,
        secure: true,
      });

      Cookies.set('onboardedStatus', data?.socialSignUp?.onboardedStatus, {
        expires: 1,
        secure: true,
      });
      Cookies.set('idToken', data?.socialSignUp?.idToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('refreshToken', data?.socialSignUp?.refreshToken, {
        expires: 1,
        secure: true,
      });
      const countryName =
        countriesList.find((c: any) => c.code === values?.country)?.name ||
        values?.country ||
        '';
      localStorage.setItem('userCountry', values?.country || '');
      localStorage.setItem('userCountryName', countryName);
      localStorage.setItem('userName', values?.name || '');
      localStorage.setItem('userAddress', countryName);
      setFCMCalled(true);
      clearUserData();
      window.location.href = '/onboarding';
      setLoading(false);
    } else {
      setLoading(false);
      setInitialValues(values);
    }
  };

  const handleUserSignup = async (values: any) => {
    setLoading(true);
    const { name, email, password, country, mobileNumber, business_name } = values;

    try {
      const body = {
        fullName: name,
        phone: mobileNumber,
        businessName: business_name,
        email,
        password,
        country,
      };

      const { data } = await signupUser({
        variables: { input: body },
      });

      // Track events
      MixPanelRegister({
        fullName: name,
        phone: mobileNumber,
        businessName: business_name,
        email,
        country,
        status: data?.buyerSignup?.success,
      });
      trackMixpanelEvent(BUYER_REGISTER);

      if (data?.buyerSignup?.success) {
        toast.success(data?.buyerSignup?.message || "Signup successful!");
        Cookies.set("userId", data?.buyerSignup?.userId, {
          expires: 1,
          secure: true,
        });
        localStorage.setItem("email", data?.buyerSignup?.email || "");
        localStorage.setItem("userName", data?.buyerSignup?.userName || "");
        const countryName =
          countriesList.find((c: any) => c.code === country)?.name || country || "";
        localStorage.setItem("userCountry", country || "");
        localStorage.setItem("userCountryName", countryName);
        localStorage.setItem("userAddress", countryName);
        Cookies.set("accessToken", data?.buyerSignup?.accessToken, {
          expires: 1,
          secure: true,
        });

        Cookies.set("onboardedStatus", data?.buyerSignup?.onboardedStatus, {
          expires: 1,
          secure: true,
        });

        setShowVerification(true);
        setInitialValues(values);
      } else {
        toast.error(data?.buyerSignup?.message || "Signup failed");
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };



  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      if (isSocial) {
        handleSocialSignup(values)
      } else {
        handleUserSignup(values)
      }
    } catch (err: any) {
      console.log('data api error', err);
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
        socialToken: socialData.accessToken
      }));
    }
  }, [socialData]);

  useEffect(() => {
    clearUserData()
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
        <AuthLayout topRightContent={<LanguageDropdown />}>
      {!showVerification ? (
          <>
        
          {/* Page Title */}
          <div className="text-center mb-4">
            <h5 className="fw-bold fs-3 mb-0 auth-page-title-custom">
              Complete your Profile
            </h5>
          </div>
          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={
              isSocial ? socialValidationSchema : validationSchema
            }
            onSubmit={(values) => {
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
              setFieldValue,
              isValid,
              dirty,
            }) => (
              <form onSubmit={handleSubmit}>
                {/* Section 1: Basic Details */}
                <div className="mb-4">
                  <h6 className="fw-bold mb-2">Basic Details</h6>
                  <p className="text-muted mb-3" style={{ fontSize: '13px' }}>
                    Fill in your personal details to create your account.
                  </p>

                  {/* First Name and Last Name */}
                  <div className="row g-3 mb-3">
                    <div className="col-md-6">
                      <input
                        type="text"
                        id="firstName"
                        className="auth-form-input"
                        placeholder="First Name"
                        name="name"
                        onChange={(e) => {
                          const firstName = e.target.value;
                          const lastName = values.name?.split(' ')[1] || '';
                          setFieldValue('name', lastName ? `${firstName} ${lastName}` : firstName);
                        }}
                        value={values.name?.split(' ')[0] || ''}
                        disabled={socialData?.displayName ? true : false}
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="text"
                        id="lastName"
                        className="auth-form-input"
                        placeholder="Last Name"
                        name="lastName"
                        onChange={(e) => {
                          const firstName = values.name?.split(' ')[0] || '';
                          const lastName = e.target.value;
                          setFieldValue('name', lastName ? `${firstName} ${lastName}` : firstName);
                        }}
                        value={values.name?.split(' ').slice(1).join(' ') || ''}
                        disabled={socialData?.displayName ? true : false}
                      />
                    </div>
                  </div>
                  {errors.name && touched.name && (
                    <div className="auth-error-text mb-3">{errors.name as string}</div>
                  )}

                  {/* Phone Number */}
                  <div className="mb-3">
                    <div className="custom-pinput">
                      <PhoneInput
                        name="mobileNumber"
                        placeholder="Phone Number"
                        defaultCountry="US"
                        value={values.mobileNumber}
                        onChange={(e) => setFieldValue('mobileNumber', e)}
                        onCountryChange={(country) => {
                          if (country) {
                            setFieldValue('country', country);
                          }
                        }}
                        className="auth-form-input"
                      />
                    </div>
                    {errors.mobileNumber && touched.mobileNumber && (
                      <div className="auth-error-text mt-2">
                        {errors.mobileNumber as string}
                      </div>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="mb-3">
                    <input
                      type="email"
                      id="email"
                      className="auth-form-input"
                      placeholder="Email Address"
                      name="email"
                      disabled={socialData?.email ? true : false}
                      onChange={handleChange}
                      value={values.email}
                    />
                    {errors.email && touched.email && (
                      <div className="auth-error-text mt-2">{errors.email as string}</div>
                    )}
                  </div>

                  {/* Country Dropdown */}
                  <div className="mb-3">
                    <select
                      id="country_dropdown"
                      className="auth-form-input"
                      name="country"
                      onChange={handleChange}
                      value={values.country}
                      required
                    >
                      <option value="">Choose your Country</option>
                      {countriesList?.map((country: any) => (
                        <option key={country.code} value={country.code}>
                          {country.name}
                        </option>
                      ))}
                    </select>
                    {errors.country && touched.country && (
                      <div className="auth-error-text mt-2">{errors.country}</div>
                    )}
                  </div>
                </div>

                {/* Section 2: Create Password */}
                {!isSocial && (
                  <div className="mb-4">
                    <h6 className="fw-bold mb-2">Create Password</h6>
                    <p className="text-muted mb-3" style={{ fontSize: '13px' }}>
                      Create a password with at least 8 characters.
                    </p>

                    {/* Login Password */}
                    <div className="mb-3">
                      <div className="auth-password-wrapper">
                        <input
                          type={!show?.new ? 'password' : 'text'}
                          id="password"
                          className="auth-form-input"
                          placeholder="Login Password"
                          name="password"
                          onChange={handleChange}
                          value={values.password}
                        />
                        <span
                          onClick={(e) => {
                            e.preventDefault();
                            setShow({ ...show, new: !show.new });
                          }}
                          className="auth-password-toggle"
                        >
                          <i
                            className={`feather-icon icon-${
                              !show?.new ? 'eye-off' : 'eye'
                            }`}
                          ></i>
                        </span>
                      </div>
                      {errors.password && touched.password && (
                        <div className="auth-error-text mt-2">{errors.password}</div>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-3">
                      <div className="auth-password-wrapper">
                        <input
                          type={!show?.old ? 'password' : 'text'}
                          id="confirm_password"
                          className="auth-form-input"
                          placeholder="Confirm Password"
                          name="confirm_password"
                          onChange={handleChange}
                          value={values.confirm_password}
                        />
                        <span
                          onClick={(e) => {
                            e.preventDefault();
                            setShow({ ...show, old: !show.old });
                          }}
                          className="auth-password-toggle"
                        >
                          <i
                            className={`feather-icon icon-${
                              !show?.old ? 'eye-off' : 'eye'
                            }`}
                          ></i>
                        </span>
                      </div>
                      {errors.confirm_password && touched.confirm_password && (
                        <div className="auth-error-text mt-2">
                          {errors.confirm_password}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Terms & Conditions Checkbox */}
                <div className="mb-4">
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="flexCheckDefault"
                      name="tc"
                      checked={values.tc}
                      onChange={handleChange}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="flexCheckDefault"
                    >
                      <p className="checkbox-label1">
                        {' '}
                        I agree to{' '}
                        <a
                          href="/terms"
                          target="_blank"
                          style={{ color: '#183B59', fontWeight: 500 }}
                          
                        >
                          Terms & Services{' '}
                        </a>
                        and{' '}
                        <a
                          href="/privacy-policy"
                          target="_blank"
                          style={{ color: '#183B59', fontWeight: 500 }}
                        >
                          Privacy Policy{' '}
                        </a>{' '}
                      </p>
                    </label>
                  </div>
                  {errors.tc && touched.tc && (
                    <div className="auth-error-text mt-2">
                      Please agree to the terms and conditions
                    </div>
                  )}
                </div>

                {/* Confirm Button */}
                <div className="d-grid mb-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="auth-btn-primary"
                  >
                    {!loading ? (
                      'Confirm'
                    ) : (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Creating...
                      </>
                    )}
                  </button>
                </div>

                {/* Social Login Section */}
                {!isSocial && (
                  <>
                    {/* Divider */}
                    <div className="auth-divider mb-4">Or Signup with</div>

                    {/* Social Login Buttons */}
                    <div className="row g-2 mb-4">
                      <div className="col-6">
                        <button
                          type="button"
                          className="auth-social-btn w-100 d-flex align-items-center justify-content-center gap-2"
                          onClick={(e) => {
                            try {
                              e.preventDefault();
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
                           <Image
                      src={googleIcon}
                      alt="Google"
                      width={20}
                      height={20}
                    />
                      
                          Google
                        </button>
                      </div>
                      <div className="col-6">
                        <button
                          type="button"
                          className="auth-social-btn w-100 d-flex align-items-center justify-content-center gap-2"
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
                        >
                           <Image
                      src={appleIcon}
                      alt="Apple"
                      width={20}
                      height={20}
                    />
                          Apple
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {/* Sign In Link */}
                <div className="text-center">
                  <p className="mb-0 auth-footer-text">
                    I have an account?{' '}
                    <span
                      onClick={() => router.push('/login')}
                      className="auth-footer-link"
                      style={{ cursor: 'pointer' }}
                    >
                      Sign in
                    </span>
                  </p>
                </div>
              </form>
            )}
          </Formik>
          </>
        ) : (
        <OtpPage
          title="Validate OTP"
          backButton={backToSignup}
          email={initialValues?.email}
          successHandler={successHandler}
          type="signup"
        />
      )}

        </AuthLayout>
     
    </>
  );
}
