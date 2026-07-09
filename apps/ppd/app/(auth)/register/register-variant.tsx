'use client';

import { useState, useEffect } from 'react';
import { Formik } from 'formik';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';
import PhoneInput from 'react-phone-number-input';
import toast from 'react-hot-toast';
import Image from 'next/image';
import Cookies from 'js-cookie';
import { signInWithPopup } from 'firebase/auth';
import 'react-slider-verify/dist/index.css';

import validationSchema from '../../../validations/registerValidation';
import SocialValidationSchema from 'apps/ppd/validations/socialSignupValidator';
import OtpPage from '../../../components/modal/otp';
import {
  SIGNUP_USER,
  SOCIAL_SIGNUP_USER,
} from '../../../graphql/mutation/auth';
import { auth, provider, appleProvider } from '../../../firebase';
import useSocialAuth from 'apps/ppd/hooks/useSocialAuth';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/ppd/utils';
import { MixPanelRegister, trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  PPD_AUTH_REGISTER,
  PPD_AUTH_SOCIAL_REGISTER,
} from 'apps/ppd/constants/mix_panel_constant';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/ppd/components/currency/language-currency';
import countriesList from '../../../data/countries.json';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';
import Tooltip from 'apps/ppd/components/tooltip/DynamicTooltip';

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
    ssoConsent: false,
  });
  const [isSocial, setIsSocial] = useState(false);
  const [fcmCalled, setFCMCalled] = useState(false);

  const [signupUser] = useMutation(SIGNUP_USER); /* api - signup */
  const [socialSignupUser] = useMutation(SOCIAL_SIGNUP_USER, {
    errorPolicy: 'all',
  });

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    router.push('/login');
  };

  const handleSocialSignup = async (values: any) => {
    try {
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

      MixPanelRegister({
        fullName: values.name,
        phone: values.mobileNumber,
        email: values.email,
        accessToken: values?.socialToken,
        country: values.country,
        status: data?.socialSignUp?.success,
      });
      trackMixpanelEvent(PPD_AUTH_SOCIAL_REGISTER);

      if (!data?.socialSignUp?.success) {
        toast.error(data?.socialSignUp?.message || 'Social signup failed');
        return;
      }

      if (data?.socialSignUp?.isEmailVerified === true) {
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
        setFCMCalled(true);
        clearUserData();
        window.location.href = '/onboarding';
        return;
      }

      toast.success('OTP sent successfully!');
      setShowVerification(true);
      setInitialValues(values);
    } catch (error: any) {
      console.error('Social signup error:', error);
      toast.error(error?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserSignup = async (values: any) => {
    setLoading(true);
    const { name, email, password, country, mobileNumber } = values;

    try {
      const body = {
        fullName: name,
        phone: mobileNumber,
        email,
        password,
        country,
        ...(values?.ssoConsent && { ssoConsent: values?.ssoConsent }),
      };

      const { data } = await signupUser({
        variables: { input: body },
      });

      MixPanelRegister({
        fullName: name,
        phone: mobileNumber,
        email,
        country,
        status: data?.ppdSignup?.success,
      });
      trackMixpanelEvent(PPD_AUTH_REGISTER);

      if (data?.ppdSignup?.success) {
        toast.success(data?.ppdSignup?.message || 'Signup successful!');
        setShowVerification(true);
        setInitialValues(values);
      } else {
        toast.error(data?.ppdSignup?.message || 'Signup failed');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      if (isSocial) {
        await handleSocialSignup(values);
      } else {
        await handleUserSignup(values);
      }
    } catch (err: any) {
      toast.error(err?.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (socialData?.accessToken?.length) {
      setInitialValues((prev) => ({
        ...prev,
        email: socialData?.email,
        mobileNumber: socialData?.phoneNumber,
        name: socialData?.displayName,
        socialToken: socialData.accessToken,
      }));
    }
  }, [socialData]);

  useEffect(() => {
    clearUserData();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      {fcmCalled && <FcmTokenComp />}
      <AuthLayout topRightContent={<LanguageDropdown />}>
        {!showVerification ? (
          <>
            <div className="text-center mb-4">
              <h5 className="fw-bold fs-3 mb-0 auth-page-title-custom">
                Complete your Profile
              </h5>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={
                isSocial ? SocialValidationSchema : validationSchema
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
                handleSubmit,
                setFieldValue,
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <h6 className="fw-bold mb-2">Basic Details</h6>
                    <p className="text-muted mb-3" style={{ fontSize: '13px' }}>
                      Fill in your personal details to create your account.
                    </p>

                    <div className="row g-3 mb-3">
                      <div className="col-12 col-md-6">
                        <input
                          type="text"
                          id="firstName"
                          className="auth-form-input"
                          placeholder="First Name"
                          name="name"
                          onChange={(e) => {
                            const firstName = e.target.value;
                            const lastName = values.name?.split(' ')[1] || '';
                            setFieldValue(
                              'name',
                              lastName ? `${firstName} ${lastName}` : firstName
                            );
                          }}
                          value={values.name?.split(' ')[0] || ''}
                          disabled={!!socialData?.displayName}
                        />
                      </div>
                      <div className="col-12 col-md-6">
                        <input
                          type="text"
                          id="lastName"
                          className="auth-form-input"
                          placeholder="Last Name"
                          name="lastName"
                          onChange={(e) => {
                            const firstName = values.name?.split(' ')[0] || '';
                            const lastName = e.target.value;
                            setFieldValue(
                              'name',
                              lastName ? `${firstName} ${lastName}` : firstName
                            );
                          }}
                          value={values.name?.split(' ').slice(1).join(' ') || ''}
                          disabled={!!socialData?.displayName}
                        />
                      </div>
                    </div>
                    {errors.name && touched.name && (
                      <div className="auth-error-text mb-3">
                        {errors.name as string}
                      </div>
                    )}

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

                    <div className="mb-3">
                      <input
                        type="email"
                        id="email"
                        className="auth-form-input"
                        placeholder="Email Address"
                        name="email"
                        disabled={!!socialData?.email}
                        onChange={handleChange}
                        value={values.email}
                      />
                      {errors.email && touched.email && (
                        <div className="auth-error-text mt-2">
                          {errors.email as string}
                        </div>
                      )}
                    </div>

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
                        <div className="auth-error-text mt-2">
                          {errors.country}
                        </div>
                      )}
                    </div>
                  </div>

                  {!isSocial && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-2">Create Password</h6>
                      <p
                        className="text-muted mb-3"
                        style={{ fontSize: '13px' }}
                      >
                        Create a password with at least 8 characters.
                      </p>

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
                          <div className="auth-error-text mt-2">
                            {errors.password}
                          </div>
                        )}
                      </div>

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

                  <div className="mb-3">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="ssoConsent"
                        name="ssoConsent"
                        checked={values.ssoConsent || false}
                        onChange={(e) => {
                          setFieldValue('ssoConsent', e.target.checked);
                        }}
                      />
                      <label
                        className="form-check-label d-flex align-items-center gap-2"
                        htmlFor="ssoConsent"
                      >
                        <span className="checkbox-label1 mb-0">
                          I agree to data sharing across World TradeX platforms
                        </span>
                        <Tooltip>
                          <p className="mb-0 fs-6 text-secondary">
                            I authorize World TradeX to securely use this account across all its
                            services to streamline login and onboarding, in accordance with the{' '}
                            <a
                              href="/privacy-policy"
                              target="_blank"
                              rel="noreferrer"
                              style={{ color: '#183B59', fontWeight: 500 }}
                            >
                              Privacy Policy
                            </a>
                            .
                          </p>
                        </Tooltip>
                      </label>
                    </div>
                  </div>
                  <div className="mb-2">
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

                  <div className="d-grid mb-3">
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

                  {!isSocial && (
                    <>
                      <div className="auth-divider mb-4">Or Signup with</div>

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
            title="Verify your OTP"
            backButton={backToSignup}
            email={initialValues?.email}
            successHandler={successHandler}
          />
        )}
      </AuthLayout>
    </>
  );
}
