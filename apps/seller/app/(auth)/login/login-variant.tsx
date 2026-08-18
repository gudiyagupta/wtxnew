/* eslint-disable react/no-unescaped-entities */
'use client';

import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { signInWithPopup } from 'firebase/auth';
import Cookies from 'js-cookie';
import Image from 'next/image';

// Static imports
import { auth, provider, appleProvider } from '../../../firebase';
import OtpPage from '../../../components/modal/otp';
import validationSchema from '../../../validations/loginValidation';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/seller/utils/functions';
import { registerUserDeviceOnAuth } from 'apps/seller/utils/userDevice';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/seller/components/currency/language-currency';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';
// Import icons from buyer assets since seller doesn't have them
import {
  LOGIN_USER,
  SEND_OTP,
  SOCIAL_SIGNIN_USER,
} from '../../../graphql/mutation/auth';
import { CREATE_PUSH_NOTIFICATION } from '../../../graphql/mutation/notifications';
import { TRACK_RESEND_OTP, TRACK_AUTH_LOGIN } from 'apps/seller/constants';
import { MixpanelUserIdentity, trackMixpanelEvent } from 'apps/seller/utils';

export default function RegisterControl() {
  const router = useRouter();
  const [sendOtp] = useMutation(SEND_OTP);
  const [loginUser] = useMutation(LOGIN_USER);
  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [showVerification, setShowVerification] = useState(false);
  const [initialValues, setInitialValues] = useState({
    email: '',
    password: '',
  });
  const [fcmCalled, setFCMCalled] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);

  // api - social signin
  const [socialLogin] = useMutation(SOCIAL_SIGNIN_USER, {
    errorPolicy: 'all',
  });

  // function to handle social login
  const verifySignInWithSocials = async (token: any, providerName: string) => {
    try {
      const { data } = await socialLogin({
        variables: {
          input: { token: token },
        },
      });
      // track login event
      trackMixpanelEvent(TRACK_AUTH_LOGIN, {
        via: providerName,
        success: data?.socialLogin?.success,
      });
      if (!data?.socialLogin?.success) {
        toast.error(data?.socialLogin?.message);
        clearUserData();
      } else {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        // track user id
        MixpanelUserIdentity(
          data?.socialLogin?.userId,
          data?.socialLogin?.userName,
          data?.socialLogin?.email
        );
        localStorage.setItem('userName', data?.socialLogin?.userName);
        localStorage.setItem('email', data?.socialLogin?.email);
        Cookies.set('userId', data?.socialLogin?.userId, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken', data?.socialLogin?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus', data?.socialLogin?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        Cookies.set('idToken', data?.socialLogin?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.socialLogin?.refreshToken, {
          expires: 1,
          secure: true,
        });
        // register device for push - runs after the tokens are stored and never
        // gates the redirect below
        await registerUserDeviceOnAuth(createPushNotification);
        if (data?.socialLogin?.onboardedStatus === true) {
          router.push('/app/dashboard');
        } else {
          window.location.href = '/onboarding';
        }
      }
    } catch (err) {
      console.log('err', err);
    }
  };

  useEffect(() => {
    const token = Cookies.get('accessToken');
    const onboarded = Cookies.get('onboardedStatus') === 'true';

    if (token && onboarded) {
      router.replace('/app/dashboard');
    } else {
      setAuthChecked(true);
    }
  }, []);

  const backToSignup = () => {
    setShowVerification(false);
  };

  const showOtpModal = async (values: any) => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email: values.email,
        },
      },
    });

    // track mixpanel event
    trackMixpanelEvent(TRACK_RESEND_OTP, {
      email: values.email,
      success: data?.resendOtp?.success,
    });

    if (!data?.resendOtp?.success) toast.error(data?.resendOtp?.message);
    else {
      toast.success('OTP sent successfully!');
      setShowVerification(true);
      setInitialValues(values);
    }
    setLoading(false);
  };

  // a profile switch that landed on an unverified account parks the email here
  // instead of failing - resume at the OTP step rather than asking for a
  // password the switch-created profile may never have been given
  useEffect(() => {
    const verifyEmail = new URLSearchParams(window.location.search).get(
      'verifyEmail'
    );

    if (!verifyEmail) return;
    // keep the email out of history / the referrer header
    window.history.replaceState(null, '', '/login');
    showOtpModal({ email: verifyEmail, password: '' });
  }, []);

  // function to handle login
  const handleLoginSubmit = async (values: any) => {
    setLoading(true);
    const { email, password } = values;
    try {
      // api call - login
      const { data } = await loginUser({
        variables: {
          input: {
            email,
            password,
          },
        },
      });
      // track login event
      trackMixpanelEvent(TRACK_AUTH_LOGIN, {
        via: 'Email',
        success: data?.sellerSignin?.success,
      });
      // if success - redirect to dashboard / onboarding
      if (data?.sellerSignin?.success) {
        // track user id
        MixpanelUserIdentity(
          data?.sellerSignin?.userId,
          data?.sellerSignin?.userName,
          data?.sellerSignin?.email
        );
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        Cookies.set('onboardedStatus', data?.sellerSignin?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken', data?.sellerSignin?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('idToken', data?.sellerSignin?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.sellerSignin?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('userId', data?.sellerSignin?.userId, {
          expires: 1,
          secure: true,
        });
        localStorage.setItem('userName', data?.sellerSignin?.userName);
        localStorage.setItem('email', data?.sellerSignin?.email);
        // register device for push - runs after the tokens are stored and never
        // gates the redirects below
        await registerUserDeviceOnAuth(createPushNotification);
       if(data?.sellerSignin?.deleteRequest){
          window.location.href="/account-reactivate"
          return;
        }
        // Check for stored redirect path from AI chat
       if(data?.sellerSignin?.onboardedStatus){
        const storedRedirectPath = sessionStorage.getItem('aiRedirectPath');
        
        if (storedRedirectPath) {
          sessionStorage.removeItem('aiRedirectPath'); // Clear after use
          window.location.href = storedRedirectPath;
        }
        else{
          router.push('/app/dashboard');
        }
        } else {
          window.location.href = '/onboarding';
        }
        setLoading(false);
      } else {
        if (data?.sellerSignin?.isEmailVerified === false) {
          showOtpModal(values);
        } else toast.error(data?.sellerSignin?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  if (!authChecked) {
    return (
      <AuthLayout>
        <div className="d-flex flex-column" style={{ gap: '16px', paddingTop: '20px' }}>
          <div className="auth-skeleton auth-skeleton-text" style={{ width: '70%', margin: '0 auto 8px' }} />
          <div className="auth-skeleton auth-skeleton-input" />
          <div className="auth-skeleton auth-skeleton-input" />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
            <div className="auth-skeleton auth-skeleton-text" style={{ width: '30%' }} />
            <div className="auth-skeleton auth-skeleton-text" style={{ width: '35%' }} />
          </div>
          <div className="auth-skeleton auth-skeleton-btn" />
          <div className="auth-skeleton auth-skeleton-text" style={{ width: '50%', margin: '4px auto' }} />
          <div style={{ display: 'flex', gap: '8px' }}>
            <div className="auth-skeleton auth-skeleton-social" />
            <div className="auth-skeleton auth-skeleton-social" />
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <>
      {fcmCalled && <FcmTokenComp />}
      <AuthLayout topRightContent={<LanguageDropdown />}>
        {!showVerification ? (
          <div
            className="d-flex flex-column justify-content-between h-100 auth-form-content-enter"
            style={{ minHeight: '100%' }}
          >
            <div>
              {/* Instruction Text */}
              <p className="auth-instruction-text px-2 mt-5">
                Enter your email and password <br />
                to access your account.
              </p>

              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={validationSchema}
                onSubmit={(values) => {
                  handleLoginSubmit(values);
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleSubmit,
                }) => (
                  <form onSubmit={handleSubmit}>
                    {/* Email Field */}
                    <div className="mb-3 mt-3">
                      <input
                        type="email"
                        id="email"
                        className="auth-form-input"
                        name="email"
                        placeholder="Enter Email ID"
                        onChange={handleChange}
                        value={values.email}
                      />
                      {errors.email && touched.email && (
                        <span className="auth-error-text">{errors?.email}</span>
                      )}
                    </div>

                    {/* Password Field */}
                    <div className="mb-3 mt-5">
                      <div className="auth-password-wrapper">
                        <input
                          type={!show?.new ? 'password' : 'text'}
                          id="password"
                          className="auth-form-input"
                          name="password"
                          placeholder="Enter Password"
                          onChange={handleChange}
                          value={values.password}
                        />
                        <span
                          className="auth-password-toggle"
                          onClick={(e) => {
                            e.preventDefault();
                            setShow({ ...show, new: !show.new });
                          }}
                        >
                          <i
                            className={`feather-icon icon-${
                              !show?.new ? 'eye-off' : 'eye'
                            }`}
                          ></i>
                        </span>
                      </div>
                      {errors.password && touched.password && (
                        <span className="auth-error-text">{errors?.password}</span>
                      )}
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2 mt-2">
                      <div className="d-flex align-items-center gap-2 auth-remember-checkbox">
                        <input
                          type="checkbox"
                          id="rememberMe"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        <label htmlFor="rememberMe">Remember me</label>
                      </div>
                      <span
                        className="auth-forgot-link"
                        onClick={() => router.push('/forgot-password')}
                      >
                        Forgot Password?
                      </span>
                    </div>

                    {/* Login Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="auth-btn-primary mb-3 mt-2"
                    >
                      {!loading ? (
                        'Log In'
                      ) : (
                        <>
                          <span
                            className="spinner-border spinner-border-sm"
                            role="status"
                            aria-hidden="true"
                          ></span>
                          <span> Loading...</span>
                        </>
                      )}
                    </button>

                    {/* Divider */}
                    <div className="auth-divider">Or Sign In with</div>

                    {/* Social Buttons */}
                    <div className="d-flex flex-column flex-sm-row gap-2 mb-4">
                      <button
                        type="button"
                        className="auth-social-btn flex-fill d-flex align-items-center justify-content-center gap-2"
                        onClick={(e) => {
                          try {
                            e.preventDefault();
                            signInWithPopup(auth, provider)
                              .then((data: any) => {
                                verifySignInWithSocials(
                                  data.user.accessToken,
                                  'Google'
                                );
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
                      <button
                        type="button"
                        className="auth-social-btn flex-fill d-flex align-items-center justify-content-center gap-2"
                        onClick={(e) => {
                          try {
                            e.preventDefault();
                            signInWithPopup(auth, appleProvider)
                              .then((data: any) => {
                                verifySignInWithSocials(
                                  data.user.accessToken,
                                  'Apple'
                                );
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
                  </form>
                )}
              </Formik>
            </div>
            <p
              className="text-center auth-footer-text mb-0"
              style={{ fontSize: '14px', marginTop: '140px' }}
            >
              Don't have an account?{' '}
              <span
                className="auth-footer-link"
                onClick={() => router.push('/user-selection')}
              >
                Sign Up
              </span>
            </p>
          </div>
        ) : (
          <OtpPage
            title="Validate OTP"
            backButton={backToSignup}
            email={initialValues?.email}
          />
        )}
      </AuthLayout>
    </>
  );
}
