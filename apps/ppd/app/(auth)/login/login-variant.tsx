/* eslint-disable react/no-unescaped-entities */
'use client';

import { toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import Cookies from 'js-cookie';

// Static imports
import OtpPage from '../../../components/modal/otp';
import { LOGIN_USER, SEND_OTP, SOCIAL_SIGNIN_USER } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/loginValidation';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import { VERIFY_SOCIAL_LOGIN } from '../../../graphql/queries/index';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import { clearUserData } from 'apps/ppd/utils';
import { MixpanelUserIdentity, trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_AUTH_GOOGLE_SIGN_IN, PPD_AUTH_SIGN_IN } from 'apps/ppd/constants/mix_panel_constant';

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
  const [accessToken, setAccessToken] = useState('');
  const { data } = useQuery(VERIFY_SOCIAL_LOGIN, {
    variables: {
      token: accessToken,
    },
    errorPolicy: 'all',
  });

  const verifySignInWithSocials = async (body:any) => {
    try {
      const { data } = await socialLogin({
        variables: {
          input: {token : body},
        },
      });
         MixpanelUserIdentity(data?.socialLogin?.userId)
         trackMixpanelEvent(PPD_AUTH_GOOGLE_SIGN_IN, {
         status: data?.socialLogin?.success,

      });
      if (!data?.socialLogin?.success) {
        toast.error(data?.socialLogin?.message);
        clearUserData()
      } else {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        localStorage.setItem('userId', data?.socialLogin?.userId);
        localStorage.setItem('userName', data?.socialLogin?.userName);
        localStorage.setItem('email', data?.socialLogin?.email);
        localStorage.setItem('accessToken', data?.socialLogin?.accessToken);
        Cookies.set('accessToken', data?.socialLogin?.accessToken, {
          expires: 1,
          secure: true,
        });
        localStorage.setItem('idToken', data?.socialLogin?.idToken);
        localStorage.setItem(
          'refreshToken',
          data?.socialLogin?.refreshToken
        );
          Cookies.set('onboardedStatus',   data?.socialLogin?.onboardedStatus, {
            expires: 1,
            secure: true,
          });
        localStorage.setItem(
          'onboardedStatus',
          data?.socialLogin?.onboardedStatus
        );
        if (data?.socialLogin?.onboardedStatus === false)
          window.location.href ='/onboarding';
        else router.push('/app/dashboard');
      }
      setAccessToken('');
    } catch (err) {
      console.log('err', err);
    }
  };

  // useEffect(() => {
  //   if (data?.verifySocialLogin?.success && accessToken.length) {
  //     verifySignInWithSocials();
  //   }
  // }, [data]);

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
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
  // console.log('ii', initialValues);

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
      toast.success('Otp sent succesfully!');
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
      MixpanelUserIdentity(data?.ppdSignin?.userId)
       trackMixpanelEvent(PPD_AUTH_SIGN_IN, {
        status: data?.ppdSignin?.success,
        email:email,
      });
      if (data?.ppdSignin?.success) {
        setFCMCalled(true);
        toast.success('Logged in Successfully');
        Cookies.set('accessToken', data?.ppdSignin?.accessToken, { expires: 1, secure: true });
        localStorage.setItem('userId', data?.ppdSignin?.userId);
        localStorage.setItem('userName', data?.ppdSignin?.userName);
        localStorage.setItem('email', data?.ppdSignin?.email);
        localStorage.setItem('accessToken', data?.ppdSignin?.accessToken);
        localStorage.setItem('idToken', data?.ppdSignin?.idToken);
        localStorage.setItem('refreshToken', data?.ppdSignin?.refreshToken);
          Cookies.set('onboardedStatus',   data?.ppdSignin?.onboardedStatus, {
            expires: 1,
            secure: true,
          });
        localStorage.setItem(
          'onboardedStatus',
          data?.ppdSignin?.onboardedStatus
        );
        if (data?.ppdSignin?.onboardedStatus) {
          window.location.href ='/app/dashboard';
        } else {          
          window.location.href = '/onboarding';}
        setLoading(false);
      } else {
        if (data?.ppdSignin?.isEmailVerified === false) {
          setShowVerification(true);
          setInitialValues({email:email,password:''})
          // showOtpModal(values);
        } else toast.error(data?.ppdSignin?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="col-12 col-md-12 col-xl-12 sign_up_container p-4">
      <div
        className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
        {fcmCalled && <FcmTokenComp />}
        {!showVerification ? (
          <div className="col-lg-11 mx-auto bac">
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center fs-1 header-main">Sign In </h2>
            </div>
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
                isValid,
                dirty,
                /* and other goodies */
              }) => (
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Email ID</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="form-control custom-input"
                      name="email"
                      onChange={handleChange}
                      value={values.email}
                    />
                    {errors.email && touched.email && errors.email && (
                      <p className="text-danger">{errors?.email}</p>
                    )}
                  </div>

                  <div className="mb-3">
                    <label className="form-label-custom" htmlFor="email">
                      <span className="form-label-custom">Password</span>
                      {/* <span className="form-label-required">*</span> */}
                    </label>
                    <div className="input-group flex-nowrap">
                      <input
                        type={`${!show?.new ? 'password' : 'text'}`}
                        id="password"
                        className="form-control custom-input"
                        name="password"
                        onChange={handleChange}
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
                    {errors.password && touched.password && errors.password && (
                      <p className="text-danger">{errors?.password}</p>
                    )}
                  </div>
                  <div className="d-flex justify-content-end">
                    <p
                      className="checkbox-label"
                      onClick={() => router.push('/forgot-password')}
                    >
                      Forgot password?
                    </p>
                  </div>

                  <div className="d-grid gap-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-custom mb-4 mt-6"
                    >
                      {!loading ? (
                        'Sign In'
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
                  <div className="d-flex align-items-center justify-content-center">
                    <h2 className="fs-5 fw-normal">or</h2>
                  </div>
                  <div className="d-lg-flex gap-2">
                    <button
                      // disabled={loading}
                      onClick={(e) => {
                        try {
                          e.preventDefault();
                          signInWithPopup(auth, provider)
                            .then((data: any) => {
                              setAccessToken(data.user.accessToken);
                              // console.log("data from firebase", data);
                              verifySignInWithSocials(data.user.accessToken);
                            })
                            .catch((err) => console.log('err', err));
                        } catch (err) {
                          console.log('err', err);
                        }
                      }}
                      className="btn-custom1 mb-2 mt-4"
                    >
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-o6hmfy3x2dn.png"
                        alt="Google"
                        className="social-icons"
                      />
                      Sign In with Google
                    </button>
                    <button
                      // disabled={loading}
                      onClick={(e) => {
                        try {
                          e.preventDefault();
                          signInWithPopup(auth, appleProvider)
                            .then((data: any) => {
                              setAccessToken(data.user.accessToken);
                              verifySignInWithSocials(data.user.accessToken);
                              
                            })
                            .catch((error) => {
                              console.log(error.message);
                            });
                        } catch (err) {
                          console.log('err', err);
                        }
                      }}
                      className="btn-custom1 mb-2 mt-4"
                    >
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-qyizah1tymq.png"
                        alt="Google"
                        className="social-icons"
                      />
                      Sign In with Apple
                    </button>
                  </div>
                  <div>
                    <div className="d-flex justify-content-center mt-4 mb-8">
                      <label
                        className="form-check-label"
                        htmlFor="flexCheckDefault"
                      >
                        <p className="checkbox-label1">
                          {' '}
                          Don't have an account?{' '}
                          <a
                            onClick={() => router.push('/user-selection')}
                            className="checkbox-label"
                          >
                            Sign Up{' '}
                          </a>
                        </p>
                      </label>
                    </div>
                  </div>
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
