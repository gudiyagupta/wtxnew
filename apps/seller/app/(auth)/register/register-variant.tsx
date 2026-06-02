'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Formik } from 'formik';
import { useLazyQuery, useMutation } from '@apollo/client';
import PhoneInput from 'react-phone-number-input';
import Cookies from 'js-cookie';
import { auth, provider, appleProvider } from '../../../firebase';
import { signInWithPopup } from 'firebase/auth';
import toast from 'react-hot-toast';
import { debounce } from 'lodash';
import Select from 'react-select';
import Image from 'next/image';
// custom components
import validationSchema from '../../../validations/registerValidation';
import socialValidationSchema from '../../../validations/socialSignupValidation';
import OtpPage from '../../../components/modal/otp';
import countriesList from '../../../data/countries.json';
import { clearUserData, handleNameBlur, decodeJWTToken } from 'apps/seller/utils/functions';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import useSocialAuth from 'apps/seller/hooks/useSocialAuth';
import { USDA_LOGO } from 'apps/seller/assets';
import { trackMixpanelEvent } from 'apps/seller/utils';
import usdaValidationSchema from 'apps/seller/validations/usdaSignupValidation';
import { TRACK_AUTH_SIGNUP } from 'apps/seller/constants';
import AuthLayout from '../components/AuthLayout';
import googleIcon from '../../../assets/auth/google.png';
import appleIcon from '../../../assets/auth/apple.png';
// api
import {
  SIGNUP_USER,
  SOCIAL_SIGNUP_USER,
  FIND_USDA_ACTION,
} from '../../../graphql/mutation/auth';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';
import { ALERT_ICON } from 'apps/seller/assets';
import tooltipStyles from './RegisterTooltip.module.css';
// css

// Custom Tooltip wrapper for register form to prevent overflow and UI crashes
// This is specific to this component and won't affect other Tooltip usages
const RegisterTooltip = ({ children }: { children: React.ReactNode }) => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [position, setPosition] = useState<'top' | 'bottom'>('bottom');
  const [leftOffset, setLeftOffset] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLSpanElement>(null);

  const handleMouseEnter = () => {
    if (!iconRef.current) return;

    // Show tooltip immediately
    setShowTooltip(true);

    // Use requestAnimationFrame to calculate positioning after tooltip is rendered
    requestAnimationFrame(() => {
      if (!iconRef.current) return;
      
      try {
        const iconRect = iconRef.current.getBoundingClientRect();
        const tooltipWidth = 280;
        const tooltipHeight = 120;
        const spaceBelow = window.innerHeight - iconRect.bottom;
        const spaceAbove = iconRect.top;
        
        // Check if tooltip fits below, otherwise show above
        if (spaceBelow < tooltipHeight + 20 && spaceAbove > tooltipHeight + 20) {
          setPosition('top');
        } else {
          setPosition('bottom');
        }
        
        // Calculate horizontal positioning to prevent overflow
        const tooltipHalfWidth = tooltipWidth / 2;
        let offset = 0;
        
        // Check if tooltip would overflow on the left
        if (iconRect.left - tooltipHalfWidth < 20) {
          offset = 20 - (iconRect.left - tooltipHalfWidth);
        }
        // Check if tooltip would overflow on the right
        else if (iconRect.right + tooltipHalfWidth > window.innerWidth - 20) {
          offset = (window.innerWidth - 20) - (iconRect.right + tooltipHalfWidth);
        }
        
        setLeftOffset(offset);
      } catch (error) {
        // Fallback to bottom if calculation fails
        setPosition('bottom');
        setLeftOffset(0);
      }
    });
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <span 
      className={`d-inline-flex align-items-center position-relative ${tooltipStyles.tooltipWrapper}`}
    >
      <span 
        ref={iconRef} 
        className={`cursor-pointer d-inline-flex align-items-center ${tooltipStyles.tooltipIconContainer}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <Image 
          src={ALERT_ICON} 
          height={16} 
          width={16} 
          alt="help" 
          className={tooltipStyles.tooltipIcon}
        />
      </span>
      {showTooltip && (
        <div
          ref={tooltipRef}
          className={`${tooltipStyles.tooltipBox} ${
            position === 'top' ? tooltipStyles.tooltipBoxTop : tooltipStyles.tooltipBoxBottom
          }`}
          style={{
            transform: `translateX(calc(-50% + ${leftOffset}px))`,
          }}
          onMouseEnter={(e) => {
            e.stopPropagation();
            // Keep tooltip open when hovering over it
            setShowTooltip(true);
          }}
          onMouseLeave={handleMouseLeave}
        >
          {children}
        </div>
      )}
    </span>
  );
};
// import 'react-slider-verify/dist/index.css';

export default function RegisterControl() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const socialData: any = useSocialAuth();

  const [accessToken, setAccessToken] = useState('');
  const [isInvitedSignup, setIsInvitedSignup] = useState<boolean>(false);
  const [inviteTokenData, setInviteTokenData] = useState<any>(null);
  const [tokenProcessed, setTokenProcessed] = useState<boolean>(false);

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

  const successHandler = () => {
    router.push('/login');
  };

  const getEntityAddress = (selectedOption: any) => {
    return `${selectedOption?.streetLine1}, ${selectedOption?.city}, ${selectedOption?.state} - ${selectedOption?.zipcode}`;
  };

  // login via USDA
  const [entityNameOptions, setEntityNameOptions] = useState<any[]>([]);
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
      isInvitedSignup: isInvitedSignup,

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

  // Handle token from URL for invited signup
  useEffect(() => {
    // Prevent processing token multiple times
    if (tokenProcessed) return;
    
    // Get token from URL - try searchParams first, then fallback to window.location
    let token: string | null = null;
    try {
      token = searchParams?.get('token') || null;
    } catch (e) {
      // Fallback to window.location if searchParams fails
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        token = urlParams.get('token');
      }
    }
    
    if (token) {
      setTokenProcessed(true);
      try {
        console.log('Token found, decoding...');
        // Decode the JWT token
        const decodedToken: any = decodeJWTToken(token);
        console.log('Decoded token:', decodedToken);
        
        // Check token expiry
        const currentTime = Math.floor(Date.now() / 1000);
        if (decodedToken.exp && decodedToken.exp < currentTime) {
          toast.error('This invitation link has expired. Please request a new one.');
          // Remove token from URL
          router.replace('/register');
          return;
        }

        // Check if token type is signup-invite (optional check - token might not have type field)
        // If type exists, it should be 'signup-invite', otherwise we proceed if required fields exist
        if (decodedToken.type && decodedToken.type !== 'signup-invite') {
          toast.error('Invalid invitation token.');
          router.replace('/register');
          return;
        }

        // Extract data from token
        const { sellerId, name, email } = decodedToken;
        
        if (!sellerId || !name || !email) {
          console.error('Missing required fields:', { sellerId, name, email });
          toast.error('Invalid token data. Missing required information.');
          router.replace('/register');
          return;
        }

        console.log('Token validated, setting up form...');
        // Set invited signup flag
        setIsInvitedSignup(true);
        setInviteTokenData({ sellerId, name, email });
        
        // Enable USDA signup mode
        setLoginViaUSDA(true);
        
        // Pre-fill form with token data
        setInitialValues((prev) => ({
          ...prev,
          email: email,
          name: name,
          entityName: name, // Set entity name which will trigger address lookup
        }));

        // Trigger entity search to auto-fill address
        if (name && name.length >= 3) {
          console.log('Triggering entity search for:', name);
          setLoadingENtity(true);
          findUSDAAction({ variables: { input: { name: name } } });
        }
      } catch (error: any) {
        console.error('Error decoding token:', error);
        toast.error('Invalid invitation token. Please check the link and try again.');
        router.replace('/register');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Auto-select entity when options are loaded for invited signup
  useEffect(() => {
    if (inviteTokenData && entityNameOptions.length > 0 && !selectedEntityData?.sellerId) {
      const { sellerId, name } = inviteTokenData;
      
      // Find matching entity by sellerId if available, otherwise use first result
      const matchingEntity = entityNameOptions.find(
        (opt: any) => opt.sellerId === sellerId
      ) || entityNameOptions[0];
      
      if (matchingEntity) {
        setSelectedEntityData(matchingEntity);
        setInitialValues((prev) => ({
          ...prev,
          entityName: matchingEntity.value,
          entityAddress: getEntityAddress(matchingEntity),
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityNameOptions, inviteTokenData]);

  useEffect(() => {
    clearUserData();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <>
      {fcmCalled && <FcmTokenComp />}
      <AuthLayout>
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
                loginViaUSDA
                  ? usdaValidationSchema
                  : isSocial?.social
                    ? socialValidationSchema
                    : validationSchema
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
                resetForm,
                isValid,
                dirty,
              }) => (
                <form onSubmit={handleSubmit}>
                    {!isSocial?.social && (
                    <div className="mb-4">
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
                        className={`auth-social-btn w-100 d-flex align-items-center justify-content-center gap-2 ${loginViaUSDA ? 'text-white menu-background' : ''}`}
                      >
                        <Image
                          src={USDA_LOGO?.src}
                          alt="USDA"
                          width={20}
                          height={20}
                        />
                        Sign Up with USDA
                      </button>
                    </div>
                  )}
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
                        disabled={loginViaUSDA}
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
                  {!isSocial?.social && (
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

                  {/* USDA Specific Fields */}
                  {loginViaUSDA && (
                    <div className="mb-4">
                      <h6 className="fw-bold mb-2">USDA Information</h6>
                      <p className="text-muted mb-3" style={{ fontSize: '13px' }}>
                        Search and select your USDA entity.
                      </p>

                      {/* Entity Name */}
                      <div className="mb-3">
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
                          isLoading={loadingEntity}
                          loadingMessage={() => "Searching..."}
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
                            <div className="auth-error-text mt-2">{errors?.entityName}</div>
                          )}
                      </div>

                      {/* Entity Address */}
                      <div className="mb-3">
                        <input
                          type="text"
                          id="entityAddress"
                          className="auth-form-input"
                          name="entityAddress"
                          placeholder="Entity Address"
                          value={values.entityAddress}
                          disabled
                        />
                        {errors.entityAddress &&
                          touched.entityAddress &&
                          errors.entityAddress && (
                            <div className="auth-error-text mt-2">
                              {errors?.entityAddress}
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                  {/* Data Sharing Consent */}
                  {!loginViaUSDA && (
                    <div className="mb-4">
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
                          className="form-check-label d-flex align-items-center"
                          htmlFor="ssoConsent"
                        >
                          <span className="checkbox-label1">
                            I agree to data sharing across World TradeX platforms
                          </span>
                          <RegisterTooltip>
                            <p className="mb-0 fs-6 text-secondary" style={{ marginBottom: '0' }}>
                              I authorize <strong>World TradeX</strong> to securely use this account across all its
                              services to streamline login and onboarding, in accordance with the{' '}
                              <a href="/privacy-policy" target="_blank" style={{ color: '#183B59', fontWeight: 500 }}>
                                Privacy Policy
                              </a>
                              .
                            </p>
                          </RegisterTooltip>
                        </label>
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
                        checked={values.tc || false}
                        onChange={(e) => {
                          setFieldValue('tc', e.target.checked);
                        }}
                      />
                      <label
                        className="form-check-label"
                        htmlFor="flexCheckDefault"
                      >
                        <p className="checkbox-label1 mb-0">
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
                  {!isSocial?.social && (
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
                                    setIsSocial({ social: true, provider: 'Google' });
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

                      {/* USDA Sign Up Button */}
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
            type="signup"
          />
        )}
      </AuthLayout>
    </>
  );
}
