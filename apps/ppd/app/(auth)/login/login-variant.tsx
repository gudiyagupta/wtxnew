/* eslint-disable react/no-unescaped-entities */
'use client';

import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import Cookies from 'js-cookie';
import Image from 'next/image';

// Static imports
import OtpPage from '../../../components/modal/otp';
import {
  LOGIN_USER,
  SEND_OTP,
  SOCIAL_SIGNIN_USER,
} from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/loginValidation';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { registerUserDeviceOnAuth } from 'apps/ppd/utils/userDevice';
import { CREATE_PUSH_NOTIFICATION } from 'apps/ppd/graphql/mutation/query';
import { clearUserData } from 'apps/ppd/utils';
import {
  MixpanelUserIdentity,
  trackMixpanelEvent,
} from 'apps/ppd/utils/mixPanel';
import {
  PPD_AUTH_GOOGLE_SIGN_IN,
  PPD_AUTH_SIGN_IN,
} from 'apps/ppd/constants/mix_panel_constant';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/ppd/components/currency/language-currency';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';

export default function RegisterControl() {
  const router = useRouter();
  const [fcmCalled, setFCMCalled] = useState(false);
  const [sendOtp] = useMutation(SEND_OTP, {
    errorPolicy: 'all',
  });
  const [socialLogin] = useMutation(SOCIAL_SIGNIN_USER, {
    errorPolicy: 'all',
  });
  const [loginUser] = useMutation(LOGIN_USER, {
    errorPolicy: 'all',
  });
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);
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
  const [rememberMe, setRememberMe] = useState(false);

  const verifySignInWithSocials = async (body: any) => {
    try {
      const { data } = await socialLogin({
        variables: {
          input: { token: body },
        },
      });
      MixpanelUserIdentity(data?.socialLogin?.userId)
      trackMixpanelEvent(PPD_AUTH_GOOGLE_SIGN_IN, {
        status: data?.socialLogin?.success,

      });
      if (!data?.socialLogin?.success) {
        toast.error(data?.socialLogin?.message);
        clearUserData();
      } else {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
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
        Cookies.set('idToken', data?.socialLogin?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.socialLogin?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus', data?.socialLogin?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        console.log(
          '[CHECK] [PPD-LOGIN] social sign in success - auth cookies stored, starting device registration'
        );
        // register device for push - runs after the tokens are stored and never
        // gates the redirect below
        await registerUserDeviceOnAuth(createPushNotification);
        console.log(
          '[CHECK] [PPD-LOGIN] social sign in - device registration finished, redirecting'
        );
        if (data?.socialLogin?.onboardedStatus === false)
          window.location.href = '/onboarding';
        else router.push('/app/dashboard');
      }
    } catch (err) {
      console.log('[CHECK] [PPD-LOGIN] social sign in threw', err);
      console.log('err', err);
    }
  };

  const validateAuth = () => {
    const loggedIn = Cookies.get('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (validateAuth()) {
      router.push('/app/dashboard');
    }
  }, []);
  useEffect(() => {
    const token = Cookies.get('accessToken');
    const onboarded = Cookies.get('onboardedStatus') === 'true';

    if (token && onboarded) {
      router.replace('/app/dashboard');
    }
    // else: stay on /login
  }, []);

  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
    // setShowVerification(false);
    // setInitialValues({ ...initialValues, isMobileVerified: true });
    setShowVerification(false);
    setInitialValues({ email: '', password: '' });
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
      toast.success('OTP sent succesfully!');
      setShowVerification(true);
      setInitialValues(values);
    }
    setLoading(false);
  };

  // Login user
  const handleLoginSubmit = async (values: any) => {
    setLoading(true);
    const { email, password } = values;
    try {
      console.log('[CHECK] [PPD-LOGIN] calling PpdSignin API');
      const { data } = await loginUser({
        variables: {
          input: {
            email,
            password,
          },
        },
      });
      console.log('[CHECK] [PPD-LOGIN] PpdSignin API responded', {
        success: data?.ppdSignin?.success,
        message: data?.ppdSignin?.message,
      });
      MixpanelUserIdentity(data?.ppdSignin?.userId)
      trackMixpanelEvent(PPD_AUTH_SIGN_IN, {
        status: data?.ppdSignin?.success,
        email: email,
      });
      if (data?.ppdSignin?.success) {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        localStorage.setItem('userName', data?.ppdSignin?.userName);
        localStorage.setItem('email', data?.ppdSignin?.email);
        Cookies.set('userId', data?.ppdSignin?.userId, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken', data?.ppdSignin?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('idToken', data?.ppdSignin?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.ppdSignin?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus', data?.ppdSignin?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        console.log(
          '[CHECK] [PPD-LOGIN] PpdSignin success - auth cookies stored, starting device registration',
          {
            userId: Cookies.get('userId') || 'MISSING',
            accessTokenPresent: Boolean(Cookies.get('accessToken')),
          }
        );
        // register device for push - runs after the tokens are stored and never
        // gates the redirects below
        await registerUserDeviceOnAuth(createPushNotification);
        console.log(
          '[CHECK] [PPD-LOGIN] device registration finished, redirecting now'
        );
        if (data?.ppdSignin?.onboardedStatus) {
          window.location.href = '/app/dashboard';
        } else {
          window.location.href = '/onboarding';
        }
        setLoading(false);
      } else {
        console.log(
          '[CHECK] [PPD-LOGIN] PpdSignin failed - no device registration will run',
          {
            message: data?.ppdSignin?.message,
            isEmailVerified: data?.ppdSignin?.isEmailVerified,
          }
        );
        if (data?.ppdSignin?.isEmailVerified === false) {
          setShowVerification(true);
        setInitialValues({ email: email, password: '' })

        } else toast.error(data?.ppdSignin?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log('[CHECK] [PPD-LOGIN] PpdSignin threw', err);
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <>
      {fcmCalled && <FcmTokenComp />}
      <AuthLayout topRightContent={<LanguageDropdown />}>
        {!showVerification ? (
          <div
            className="d-flex flex-column justify-content-between h-100"
            style={{ minHeight: '100%' }}
          >
            <div>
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
                {({ values, errors, touched, handleChange, handleSubmit }) => (
                  <>
                    <form onSubmit={handleSubmit}>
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

                      <div className="auth-divider">Or Sign In with</div>

                      <div className="d-flex flex-column flex-sm-row gap-2 mb-4">
                        <button
                          type="button"
                          className="auth-social-btn flex-fill d-flex align-items-center justify-content-center gap-2"
                          onClick={(e) => {
                            try {
                              e.preventDefault();
                              signInWithPopup(auth, provider)
                                .then((data: any) => {
                                  verifySignInWithSocials(data.user.accessToken);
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
                                  verifySignInWithSocials(data.user.accessToken);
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
                  </>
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
