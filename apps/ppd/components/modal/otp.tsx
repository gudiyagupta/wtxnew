/* eslint-disable @typescript-eslint/no-empty-function */
'use client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { VERIFY_OTP, RESEND_OTP } from '../../graphql/mutation/auth';
import { useMutation } from '@apollo/client';
import FcmTokenComp from '../firebaseForeground/firebaseForeground';
import { registerUserDeviceOnAuth } from '../../utils/userDevice';
import { CREATE_PUSH_NOTIFICATION } from '../../graphql/mutation/query';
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
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);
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
        console.log(
          '[CHECK] [PPD-OTP] OTP verify failed - no device registration will run',
          data?.signupOtpVerify?.message
        );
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
        console.log(
          '[CHECK] [PPD-OTP] OTP verified - auth cookies stored, starting device registration'
        );
        // register device for push - runs after the tokens are stored and never
        // gates the redirect below
        await registerUserDeviceOnAuth(createPushNotification);
        console.log(
          '[CHECK] [PPD-OTP] device registration finished, redirecting now'
        );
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
        <div className="otp-boxes-container">
          {Array.from({ length: 6 }).map((_, idx) => (
            <input
              key={idx}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              className={`otp-box-input${otp[idx] ? ' otp-box-filled' : ''}${idx === otp.length ? ' otp-box-active' : ''}`}
              value={otp[idx] || ''}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, '');
                if (!val) {
                  const newOtp = otp.slice(0, idx) + otp.slice(idx + 1);
                  handleChange(newOtp);
                } else {
                  const newOtp = (otp.slice(0, idx) + val + otp.slice(idx + 1)).slice(0, 6);
                  handleChange(newOtp);
                  const next = e.target.closest('.otp-boxes-container')?.querySelectorAll('.otp-box-input')[idx + 1] as HTMLInputElement;
                  if (next) next.focus();
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Backspace' && !otp[idx]) {
                  const prev = e.currentTarget.closest('.otp-boxes-container')?.querySelectorAll('.otp-box-input')[idx - 1] as HTMLInputElement;
                  if (prev) prev.focus();
                }
              }}
              onPaste={(e) => {
                e.preventDefault();
                const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
                if (!pasted) return;
                const newOtp = (otp.slice(0, idx) + pasted + otp.slice(idx + pasted.length)).slice(0, 6);
                handleChange(newOtp);
                const inputs = e.currentTarget.closest('.otp-boxes-container')?.querySelectorAll('.otp-box-input');
                if (inputs) (inputs[Math.min(idx + pasted.length, 5)] as HTMLInputElement)?.focus();
              }}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>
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
        Back to Sign Up
        </button>
      </div>
    </div>
  );
};

export default OtpPage;
