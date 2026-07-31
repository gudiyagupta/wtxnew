/* eslint-disable @typescript-eslint/no-empty-function */
'use client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { VERIFY_OTP, SEND_OTP } from '../../graphql/mutation/auth';
import {
  VALIDATE_EMAIL,
  CREATE_PUSH_NOTIFICATION,
} from '../../graphql/mutation/index';
import { useMutation } from '@apollo/client';
import { registerUserDeviceOnAuth } from '../../utils/userDevice';
import OtpInput from 'react-otp-input';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

interface IProps {
  backButton: any;
  successHandler: any;
  title: any;
  email: string;
  type: string;
}

const OtpPage = ({
  backButton,
  successHandler,
  title,
  email,
  type = '',
}: IProps) => {
  const [verifyOtp] = useMutation(VERIFY_OTP);
  const [sendOtp] = useMutation(SEND_OTP);
  const [validateOtp] = useMutation(VALIDATE_EMAIL);
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(true);
  const router = useRouter();

  const resendOtp = async () => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email,
          ...(type === 'custom' && {
            updateOtp: true,
          }),
        },
      },
    });
    if (!data?.resendOtp?.success) toast.error(data?.resendOtp?.message);
    else {
      toast.success('Otp Resent Succesfully!');
    }
  };

  const validateOtpHandler = async () => {
    try {
      setLoading(true);
      const { data } = await validateOtp({
        variables: {
          otp,
        },
      });
      if (!data?.validateEmail?.success) {
        type === 'custom'
          ? setError(data?.validateEmail?.message)
          : toast.error(data?.validateEmail?.message);
      } else {
        successHandler(email);
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const submitOtp = async () => {
    if (type === 'custom') {
      validateOtpHandler();
      return;
    }
    try {
      setLoading(true);
      const { data } = await verifyOtp({
        variables: {
          input: {
            email,
            otp,
          },
        },
      });
      if (!data?.signupOtpVerify?.success) {
        type === 'custom'
          ? setError(data?.signupOtpVerify?.message)
          : toast.error(data?.signupOtpVerify?.message);
      } else {
        toast.success('Otp Verified Successfully!');
        Cookies.set('idToken', data?.signupOtpVerify?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.signupOtpVerify?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('userId', data?.signupOtpVerify?.userId, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken',  data?.signupOtpVerify?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus',   data?.signupOtpVerify?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        localStorage.setItem('email', data?.signupOtpVerify?.email);
        localStorage.setItem('userName', data?.signupOtpVerify?.userName);
        // register device for push - runs after the tokens are stored and never
        // gates the redirect below
        await registerUserDeviceOnAuth(createPushNotification);
        window.location.href = '/onboarding';
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (global?.window && !show) {
      // setShow(true)
    }
  }, []);

  useEffect(() => {
    let interval: any;

    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer((prevTimer: number) => {
          if (prevTimer === 1) {
            setIsTimerActive(false);
            return 0;
          } else return prevTimer - 1;
        });
      }, 1000);
    } else {
      setIsTimerActive(false);
      setTimer(60);
    }

    return () => clearInterval(interval);
  }, [isTimerActive]);
  
  const generateOTP = () => {
    // Logic to generate a new OTP
    const newOTP = Math.floor(1000 + Math.random() * 9000);
    // setOtp(newOTP.toString());
    startTimer();
  };

  const startTimer = () => {
    setIsTimerActive(true);
    setTimer(60);
  };

  const handleResend = () => {
    resendOtp();
    generateOTP();
  };

  // Mask email for privacy
  const maskEmail = (email: string) => {
    if (!email) return '';
    const [username, domain] = email.split('@');
    if (username.length <= 2) return email;
    const masked = username[0] + '*'.repeat(username.length - 2) + username[username.length - 1];
    return `${masked}@${domain}`;
  };

  const handleChange = (event: any) => {
    // id should be equal to state name inorder to index correctly
    setOtp(event);
    setError('');
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  return (

      <>
      {/* Page Title */}
      <div className="text-center mb-3 mt-7">
        <h5 className="fw-bold fs-3 mb-0 auth-page-title-custom">
          Verify your OTP
        </h5>
      </div>

      {/* Instruction Text with Masked Email */}
      <p className="auth-instruction-text mb-4">
        We've sent a one-time password to your email<br />
        {maskEmail(email)}. Enter it below.
      </p>

      {/* OTP Input */}
      <div className="mb-3">
        <div className="otp-input-container">
          <OtpInput
            numInputs={6}
            shouldAutoFocus
            value={otp}
            onChange={handleChange}
            renderSeparator={<span className="otp-separator"></span>}
            renderInput={(props) => <input {...props} className="otp-input-box" />}
          />
        </div>
        {error && (
          <div className="auth-error-text text-center mt-3">{error}</div>
        )}
      </div>

      {/* Timer */}
      <div className="text-center mb-4">
        <p className="auth-timer-text mb-0">
          {timer} Second{timer !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Submit Button */}
      <div className="d-grid mb-3">
        <button
          type="submit"
          onClick={submitOtp}
          disabled={otp.length < 6 || loading}
          className="auth-btn-primary"
        >
          {!loading ? (
            'Next'
          ) : (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Verifying...
            </>
          )}
        </button>
      </div>

      {/* Back Link */}
      <div className="text-center">
        <button
          type="button"
          onClick={backButton}
          className="btn btn-link text-decoration-none p-0"
          style={{ 
            fontSize: '14px',
            color: '#183B59',
            fontWeight: 500
          }}
        >
          Back to {type === 'Login' ? 'Log In' : 'Sign Up'}
        </button>
      </div>

      {/* Resend OTP - Shows when timer expires */}
      {!isTimerActive && (
        <div className="text-center mt-3">
          <button
            type="button"
            onClick={handleResend}
            className="btn btn-link text-decoration-none p-0"
            style={{ 
              fontSize: '14px',
              color: '#6c757d',
              fontWeight: 500
            }}
          >
            Resend OTP
          </button>
        </div>
      )}
      </>
    
  );
};

export default OtpPage;
