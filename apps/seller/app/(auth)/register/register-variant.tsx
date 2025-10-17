'use client';

import { useState, useEffect } from 'react';
import { Formik } from 'formik';
import { useLazyQuery, useMutation } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import Cookies from 'js-cookie';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import toast from 'react-hot-toast';
import { debounce } from 'lodash';
import Select from 'react-select';
// custom components
import validationSchema from '../../../validations/registerValidation';
import socialValidationSchema from '../../../validations/socialSignupValidation';
import OtpPage from '../../../components/modal/otp';
import countriesList from '../../../data/countries.json';
import { clearUserData, handleNameBlur } from 'apps/seller/utils/functions';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import useSocialAuth from 'apps/seller/hooks/useSocialAuth';
import { USDA_LOGO } from 'apps/seller/assets';
import { trackMixpanelEvent } from 'apps/seller/utils';
import usdaValidationSchema from 'apps/seller/validations/usdaSignupValidation';
import { TRACK_AUTH_SIGNUP } from 'apps/seller/constants';
// api
import {
  SIGNUP_USER,
  SOCIAL_SIGNUP_USER,
  FIND_USDA_ACTION,
} from '../../../graphql/mutation/auth';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
// css
// import 'react-slider-verify/dist/index.css';

export default function RegisterControl() {
  const socialData: any = useSocialAuth();

  const [accessToken, setAccessToken] = useState('');

  const [isSocial, setIsSocial] = useState({ social: false, provider: '' });
  const [fcmCalled, setFCMCalled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginViaUSDA, setLoginViaUSDA] = useState<boolean>(false);
  const [loadingEntity, setLoadingENtity] = useState(false);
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
    entityAddress: '',
    ssoConsent: false
  });

  const [signupUser] = useMutation(SIGNUP_USER); /* api - signup */

  // api - social signup
  const [socialSignupUser] = useMutation(SOCIAL_SIGNUP_USER, {
    errorPolicy: 'all',
  });

  const backToSignup = () => {
    setShowVerification(false);
  };

  const getEntityAddress = (selectedOption: any) => {
    return `${selectedOption?.streetLine1}, ${selectedOption?.city}, ${selectedOption?.state} - ${selectedOption?.zipcode}`;
  };

  // login via USDA
  const [entityNameOptions, setEntityNameOptions] = useState([]);
  const [selectedEntityData, setSelectedEntityData] = useState<any>({});

  // api - find USDA entity address based on entity name
  const [findUSDAAction] = useLazyQuery(FIND_USDA_ACTION, {
    onCompleted: (data) => {
      setLoadingENtity(false);
      if (data?.findUSDA?.success) {
        // mapping the result of searched entityName
        const mappedOptions = data?.findUSDA?.data?.length
          ? data?.findUSDA?.data?.map((item: any) => ({
            label: item?.name,
            value: item?.name,
            ...item,
          }))
          : [];
        // update entityName options
        setEntityNameOptions(mappedOptions);
            setLoadingENtity(false);
      } else {
        setLoadingENtity(false);
        toast.error(data?.findUSDA?.message);
      }
    },
  });

  // handle debounced search
  const debouncedSearch = debounce((value: string) => {
    if (value.length >= 3) {
      findUSDAAction({ variables: { input: { name: value } } });
    }
  }, 1000);

  // clean up debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, []);

  // handle search on entityName
  const handleInputChange = (
    newValue: string,
    { action }: { action: string },
    setFieldValue: (field: string, value: any) => void
  ) => {
    if (action === 'input-change') {
      debouncedSearch(newValue);

      // reset address only if the user is typing a new entityName
      if (newValue?.length >= 3) {
        setFieldValue('entityAddress', '');
      }
    }
  };

  // handle select on entityName
  const handleSelectChange = (
    selectedOption: any,
    setFieldValue: (field: string, value: any) => void
  ) => {
    setSelectedEntityData(selectedOption);
    setFieldValue('entityName', selectedOption?.value);
    setFieldValue('entityAddress', getEntityAddress(selectedOption));
  };

  // function to handle social signup
  const handleSocialSignup = async (values: any) => {
    const body = {
      fullName: values?.name,
      email: values?.email,
      ...(values?.business_name ? { businessName: values.business_name } : {}),
      // businessName: values?.business_name,
      phone: values?.mobileNumber,
      country: values?.country,
      accessToken: values?.socialToken,
    };
    const { data } = await socialSignupUser({
      variables: {
        input: body,
      },
    });
    // track signup event
    trackMixpanelEvent(TRACK_AUTH_SIGNUP, {
      via: isSocial?.provider,
      email: values?.email,
      success: data?.sellerSignup?.success,
    });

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
      Cookies.set('onboardedStatus', data?.socialSignUp?.onboardedStatus, {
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
    } else {
      setLoading(false);
      setInitialValues(values);
    }
  };
  console.log("selectedEntityData",selectedEntityData)

  // function to handle normal & usda signup
  const handleUserSignup = async (values: any) => {
    const payload = {
      fullName: values?.name,
      email: values?.email,
      password: values?.password,
      // businessName: loginViaUSDA ? values?.entityName : values?.business_name,
      phoneNo: values?.mobileNumber,
      country: values?.country,
      usdaSignUp: loginViaUSDA,

      // Only include ssoConsent if it's actually checked
      ...(values?.ssoConsent && { ssoConsent: values?.ssoConsent }),

      ...(loginViaUSDA && {
        registrationInformation: {
          businessName: values?.entityName,
          country: values?.country,
          state: selectedEntityData?.state ?? '',
          city: selectedEntityData?.city ?? '',
          street: selectedEntityData?.streetLine1  ?? '',
          zipcode: selectedEntityData?.zipcode ?? '',
        },
      }),
        ...(loginViaUSDA && {
       sellerId:selectedEntityData?.sellerId }
        
      
        ),
      }

    // call signup api
    const { data } = await signupUser({
      variables: {
        input: payload,
      },
    });

    // track signup event
    trackMixpanelEvent(TRACK_AUTH_SIGNUP, {
      via: loginViaUSDA ? 'USDA' : 'Email',
      email: values?.email,
      success: data?.sellerSignup?.success,
    });

    if (!data?.sellerSignup?.success) {
      toast.error(data?.sellerSignup?.message);
      setLoading(false);
    } else {
      toast.success(data?.sellerSignup?.message);
      localStorage.setItem('userName', data?.sellerSignup?.userName);
      localStorage.setItem('email', data?.sellerSignup?.email);
      Cookies.set('userId', data?.sellerSignup?.userId, {
        expires: 1,
        secure: true,
      });
      Cookies.set('accessToken', data?.sellerSignup?.accessToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('idToken', data?.sellerSignup?.idToken, {
        expires: 1,
        secure: true,
      });
      Cookies.set('onboardedStatus', data?.sellerSignup?.onboardedStatus, {
        expires: 1,
        secure: true,
      });
      Cookies.set('refreshToken', data?.sellerSignup?.refreshToken, {
        expires: 1,
        secure: true,
      });
      // showOtpModal(values)
      setShowVerification(true);
      setInitialValues(values);
      setLoading(false);
    }
  };

  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      if (isSocial?.social) {
        handleSocialSignup(values);
      } else {
        handleUserSignup(values);
      }
    } catch (err: any) {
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
    <div className="col-12 col-md-12 col-xl-12 sign_up_container p-4">
      <div
        className="row bg-white col-12 col-sm-12 col-md-6 col-lg-5 col-xl-5 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{ margin: '40px 20px' }}
      >
        {fcmCalled && <FcmTokenComp />}
        {!showVerification ? (
          <div className="col-lg-11 mx-auto bac">
            <div className="d-flex justify-content-center mb-4 mt-6">
              <h2 className="text-center header-main">
                {loginViaUSDA ? 'Sign Up via USDA' : 'Start Selling'}
              </h2>
            </div>
            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={
                loginViaUSDA
                  ? usdaValidationSchema
                  : isSocial?.social
                    ? socialValidationSchema
                    : validationSchema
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
                setFieldValue,
                resetForm,
              }) => (
                <form onSubmit={handleSubmit}>
                  {/* NOTE - client confirmation pending */}
                  {/* Sign Up with USDA */}
                  {/* <div>
                    <button
                      type="button"
                      onClick={() => {
                        resetForm();
                        setLoginViaUSDA(!loginViaUSDA);
                        if (loginViaUSDA) {
                          setFieldValue('entityName', '');
                          setFieldValue('entityAddress', '');
                        }
                      }}
                      className={`text-start w-100 btn-custom1 my-4 h-auto min-h-50px ${
                        loginViaUSDA ? 'text-white menu-background' : ''
                      }`}
                    >
                      <img
                        src={USDA_LOGO?.src}
                        className="h-30 me-1 mt-1"
                        alt="Google"
                      />
                      Sign Up with USDA
                    </button>
                  </div> */}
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
                      disabled={loginViaUSDA}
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
                  {!isSocial?.social && (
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

                  {loginViaUSDA ? (
                    <>
                      {/* Entity Name */}
                      <div className="mb-3">
                        <label className="form-label-custom" htmlFor="email">
                          <span className="form-label-custom">Entity Name</span>
                          <span className="form-label-required">*</span>
                        </label>
                        <Select
                          className="custom-react-select"
                          placeholder="Search Entity Name"
                          onInputChange={(newValue, actionMeta) =>
                            handleInputChange(
                              newValue,
                              actionMeta,
                              setFieldValue
                            )
                          }
                          onChange={(e) => {
                            handleSelectChange(e, setFieldValue);
                          }}
                          options={entityNameOptions}
                         isLoading={loadingEntity}  // <-- true when API in progress
                         loadingMessage={() => "Searching..."} // <-- custom loading text
                          value={
                            (entityNameOptions?.length > 0 &&
                              entityNameOptions?.find(
                                (opt: any) => opt?.value === values?.entityName
                              )) ||
                            null
                          }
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
                          value={values.entityAddress}
                          disabled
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
                      {/* <div className="mb-3">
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
                      </div> */}
                    </>
                  )}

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
                    <div className="w-100 mb-4"></div>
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
                  <div className="form-check custom-check w-auto mb-4">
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
                      <p className="checkbox-label1 m-0 p-0">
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
                  {!isSocial?.social && (
                    <>
                      <div className="d-flex align-items-center justify-content-center">
                        <h2 className="fs-5 fw-normal">or</h2>
                      </div>
                      <div className="d-lg-flex gap-2">
                        {/* Sign Up with Google */}
                        <button
                          // disabled={loading}
                          className="btn-custom1 mb-lg-10 mt-4 h-auto min-h-50px"
                          onClick={(e) => {
                            e.preventDefault();
                            try {
                              signInWithPopup(auth, provider)
                                .then((data: any) => {
                                  setIsSocial({ social: true, provider: 'Google' });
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
                        {/* Sign Up with Apple */}
                        <button
                          // disabled={loading}
                          onClick={(e) => {
                            try {
                              e.preventDefault();
                              signInWithPopup(auth, appleProvider)
                                .then((data: any) => {
                                  setIsSocial({ social: true, provider: 'Apple' });
                                  setAccessToken(data.user.accessToken);
                                })
                                .catch((error) => {
                                  console.log(error.message);
                                });
                            } catch (err) {
                              console.log('err', err);
                            }
                          }}
                          className="btn-custom1 mb-lg-10 mt-4 h-auto min-h-50px"
                        >
                          <img
                            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-qyizah1tymq.png"
                            alt="Google"
                          />
                          Sign Up with Apple
                        </button>
                        {/* Sign Up with USDA */}
                        <button
                          type="button"
                          onClick={() => {
                            resetForm();
                            setLoginViaUSDA(!loginViaUSDA);
                            if (loginViaUSDA) {
                              setFieldValue('entityName', '');
                              setFieldValue('entityAddress', '');
                            }
                          }}
                          className={`btn-custom1 mb-lg-10 my-4 h-auto min-h-50px ${loginViaUSDA ? 'text-white menu-background' : ''
                            }`}
                        >
                          <img
                            src={USDA_LOGO?.src}
                            className="h-30 me-1 mt-1"
                            alt="Google"
                          />
                          Sign Up with USDA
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
