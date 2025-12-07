/* eslint-disable @typescript-eslint/no-empty-function */
'use client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { VERIFY_OTP, RESEND_OTP } from '../../graphql/mutation/auth';
import { useMutation } from '@apollo/client';
import FcmTokenComp from '../firebaseForeground/firebaseForeground';
import Cookies from 'js-cookie';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_AUTH_OTP_VERIFY } from 'apps/ppd/constants/mix_panel_constant';

interface IProps {
  backButton: any;
  successHandler: any;
  title: any;
  email: string;
}

const maskEmail = (value: string) => {
  if (!value) return '';

  const [local = '', domain = ''] = value.split('@');
  const maskedLocal =
    local.length <= 2
      ? `${local.charAt(0)}***`
      : `${local.charAt(0)}${'*'.repeat(Math.max(local.length - 2, 3))}${local.slice(-1)}`;

  const domainParts = domain.split('.');
  const domainName = domainParts.shift() || '';
  const maskedDomain =
    domainName.length <= 2
      ? `${domainName.charAt(0)}***`
      : `${domainName.charAt(0)}${'*'.repeat(Math.max(domainName.length - 2, 3))}${domainName.slice(-1)}`;

  const tld = domainParts.length ? `.${domainParts.join('.')}` : '';

  return `${maskedLocal}@${maskedDomain}${tld}`;
};

const OtpPage = ({ backButton, successHandler, title, email }: IProps) => {
  const [verifyOtp] = useMutation(VERIFY_OTP, {
    errorPolicy: 'all',
  });
  const [sendOtp] = useMutation(RESEND_OTP, {
    errorPolicy: 'all',
  });
  const [fcmCalled, setFCMCalled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(true);

  const resendOtp = async () => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email,
        },
      },
    });
    if (!data?.resendOtp?.success) toast.error(data?.resendOtp?.message);
    else {
      toast.success('Otp resent succesfully!');
    }
  };

  const submitOtp = async () => {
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
      trackMixpanelEvent(PPD_AUTH_OTP_VERIFY, {
        status: data?.signupOtpVerify?.success,
        onboardStatus: data?.signupOtpVerify?.onboardedStatus,
      });
      if (!data?.signupOtpVerify?.success) {
        toast.error(data?.signupOtpVerify?.message);
      } else {
        setFCMCalled(true);
        toast.success('Otp verified succesfully!');
        localStorage.setItem('email', data?.signupOtpVerify?.email);
        localStorage.setItem('userName', data?.signupOtpVerify?.userName);
        Cookies.set('userId', data?.signupOtpVerify?.userId, {
          expires: 1,
          secure: true,
        });
        Cookies.set('accessToken', data?.signupOtpVerify?.accessToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('idToken', data?.signupOtpVerify?.idToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('refreshToken', data?.signupOtpVerify?.refreshToken, {
          expires: 1,
          secure: true,
        });
        Cookies.set('onboardedStatus', data?.signupOtpVerify?.onboardedStatus, {
          expires: 1,
          secure: true,
        });
        window.location.href = '/onboarding';
        // successHandler()
      }
      setLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setLoading(false);
    }
  };

  // useEffect(() => {
  //   if(global?.window && !show){
  //     // setShow(true)
  //   }
  // },[])

  const startTimer = () => {
    setTimer(60);
    setIsTimerActive(true);
  };

  useEffect(() => {
    startTimer();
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
    }

    return () => clearInterval(interval);
  }, [isTimerActive]);

  const handleResend = () => {
    resendOtp();
    startTimer();
  };

  const handleChange = (event: any) => {
    const sanitizedOtp = event.replace(/\D/g, '').slice(0, 6);
    setOtp(sanitizedOtp);
  };
  return (
    <div className="otp-verify-wrapper">
      {fcmCalled && <FcmTokenComp />}
      <div className="mb-3">
        <h2 className="otp-verify-title">{title || 'Verify your OTP'}</h2>
        <p className="otp-verify-subtitle">
          {`We've sent a one-time password to your email ${maskEmail(email)}. Enter it below.`}
        </p>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          className="otp-full-input"
          placeholder="Enter OTP"
          value={otp}
          maxLength={6}
          onChange={(e) => handleChange(e.target.value)}
        />
        <div className="otp-timer-row">
          <span>{isTimerActive ? `${timer} Second` : "Didn't receive the code?"}</span>
          {!isTimerActive && (
            <button type="button" className="otp-resend-link" onClick={handleResend}>
              Resend OTP
            </button>
          )}
        </div>
        <div className="d-grid gap-2">
          <button
            type="button"
            onClick={submitOtp}
            disabled={otp.length < 6 || loading}
            className="otp-primary-btn"
          >
            {!loading ? (
              'Next'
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
        <button type="button" className="otp-back-link" onClick={backButton}>
          Back to Signup
        </button>
      </div>
    </div>
  );
};

export default OtpPage;
