/* eslint-disable react/no-unescaped-entities */
'use client';

import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { signInWithPopup } from 'firebase/auth';
import Cookies from 'js-cookie';
import Image from 'next/image';

// Static imports
import { auth, provider, appleProvider } from '../../../firebase';
import OtpPage from '../../../components/modal/otp';
import validationSchema from '../../../validations/loginValidation';
import FcmTokenComp from 'apps/buyer/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/buyer/utils/functions';
import { registerUserDeviceOnAuth } from 'apps/buyer/utils/userDevice';
import AuthLayout from '../components/AuthLayout';
import LanguageDropdown from 'apps/buyer/components/currency/language-currency';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';
// api
import {
  LOGIN_USER,
  SEND_OTP,
  SOCIAL_SIGNIN_USER,
} from '../../../graphql/mutation/auth';
import { CREATE_PUSH_NOTIFICATION } from '../../../graphql/mutation';
import {
  BUYER_SIGN_IN,
} from 'apps/buyer/constants/mix_panel_constant';
import {
  MixpanelUserIdentity,
  trackMixpanelEvent,
} from 'apps/buyer/utils/mixPanel';

/**
 * Same-origin redirect targets only. Rejects absolute URLs and protocol-relative
 * '//host' paths, which a bare startsWith('/') check would let through.
 */
const getSafeRedirect = (value?: string | null) =>
  value && value.startsWith('/') && !value.startsWith('//') ? value : null;

export default function RegisterControl() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loginUser] = useMutation(LOGIN_USER);
  const [fcmCalled, setFCMCalled] = useState(false);
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);

  // api - social signin
  const [socialLogin] = useMutation(SOCIAL_SIGNIN_USER, {
    errorPolicy: 'all',
  });

  const [loading, setLoading] = useState(false);
  const [sendOtp] = useMutation(SEND_OTP);
  const [showVerification, setShowVerification] = useState(false);
  const [show, setShow] = useState({
    old: false,
    new: false,
  });
  const [initialValues, setInitialValues] = useState({
    email: '',
    password: '',
  });
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      setInitialValues((prev) => ({ ...prev, email: savedEmail }));
    }
  }, []);


  // function to handle social login
  const verifySignInWithSocials = async (token: any) => {
    try {
      const { data } = await socialLogin({
        variables: {
          input: { token: token },
        },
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
        // register device for push - runs after the tokens are stored and never
        // gates the redirect below
        await registerUserDeviceOnAuth(createPushNotification);
        if (data?.socialLogin?.onboardedStatus === 'false') {
          window.location.href = '/onboarding';
        } else {
          router.push('/app/dashboard');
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
      // Already signed in: honour ?redirect= the same way the post-signin path
      // does, so deep links (e.g. Contact PPD -> /app/message) aren't swallowed
      // by the dashboard.
      const normalizedRedirect = getSafeRedirect(searchParams?.get('redirect'));

      router.replace(normalizedRedirect ?? '/app/dashboard');
    } else {
      setAuthChecked(true);
    }
  }, [router, searchParams]);



  const backToSignup = () => {
    setShowVerification(false);
  };

  const successHandler = () => {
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
      toast.success('OTP sent successfully!');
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
      const { data } = await loginUser({
        variables: {
          input: {
            email,
            password,
          },
        },
      });
      if (data?.buyerSignin?.success) {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        localStorage.setItem('userName', data?.buyerSignin?.userName);
        localStorage.setItem('email', data?.buyerSignin?.email);
        if (rememberMe) {
          localStorage.setItem('rememberedEmail', email);
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        Cookies.set('userName', data?.buyerSignin?.userName, {
          expires: 1,
          secure: true,
        });
        Cookies.set('email', data?.buyerSignin?.email, {
          expires: 1,
          secure: true,
        });
        Cookies.set('idToken', data?.buyerSignin?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.buyerSignin?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('userId', data?.buyerSignin?.userId, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken', data?.buyerSignin?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus', data?.buyerSignin?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        trackMixpanelEvent(BUYER_SIGN_IN);
        MixpanelUserIdentity(data?.buyerSignin?.userId);
        // register device for push - runs after the tokens are stored and never
        // gates the redirects below
        await registerUserDeviceOnAuth(createPushNotification);
        if (data?.buyerSignin?.deleteRequest) {
          window.location.href = "/account-reactivate"
          return;
        }

        if (data?.buyerSignin?.onboardedStatus) {
          const normalizedRedirect = getSafeRedirect(searchParams?.get('redirect'));

          if (normalizedRedirect) {
            router.push(normalizedRedirect);
            setLoading(false);
            return;
          }
          const sessionTempId = sessionStorage.getItem('visitorTempId');
          const cookieTempId = document.cookie
            .split('; ')
            .find((row) => row.startsWith('visitorTempId='))
            ?.split('=')[1];

          const redirectPath = sessionStorage.getItem('redirectPath');

          const isSameSession =
            sessionTempId && cookieTempId && sessionTempId === cookieTempId;

          if (redirectPath && isSameSession) {
            // ✅ Clean up
            sessionStorage.removeItem('visitorTempId');
            sessionStorage.removeItem('redirectPath');
            document.cookie = 'visitorTempId=; Max-Age=0; path=/';

            // ✅ Redirect to previous page
            router.push(redirectPath);
          } else {
            router.push('/');
          }
        } else {
          window.location.href = '/onboarding';
        }
        setLoading(false);
      } else {
        if (data?.buyerSignin?.isEmailVerified === false) {
          showOtpModal(values);
        } else toast.error(data?.buyerSignin?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const [rememberMe, setRememberMe] = useState(!!localStorage.getItem('rememberedEmail'));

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
      <AuthLayout
        topRightContent={<LanguageDropdown />}
      >
        {!showVerification ? (
          <div className="auth-form-content-enter">
            {/* Instruction Text */}
            <p className="auth-instruction-text px-2">
              Enter your email and password <br />to access your account.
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
                <>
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
                            className={`feather-icon icon-${!show?.new ? 'eye-off' : 'eye'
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
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setRememberMe(checked);
                            if (!checked) {
                              localStorage.removeItem('rememberedEmail');
                            }
                          }}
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
                  {/* Footer Link */}
                  <p className="text-center text-secondary mb-0" style={{ fontSize: '14px', marginTop:'140px' }}>
                    Don't have an account?&nbsp; {' '}
                    <span
                      className="auth-footer-link"
                      onClick={() => (window.location.href = '/user-selection')}
                    >
                      Sign Up
                    </span>
                  </p>
                </>
              )}
            </Formik>
          </div>
        ) : (
          <OtpPage
            title="Validate OTP"
            backButton={backToSignup}
            email={initialValues?.email}
            successHandler={successHandler}
            type="Login"
          />
        )}
      </AuthLayout>

    </>
  );
}



