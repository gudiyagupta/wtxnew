/* eslint-disable @typescript-eslint/no-empty-function */
'use client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { VERIFY_OTP, SEND_OTP } from '../../graphql/mutation/auth';
import { useMutation } from '@apollo/client';
import OtpInput from 'react-otp-input';
import Cookies from 'js-cookie';
import { TRACK_RESEND_OTP, TRACK_VERIFY_OTP } from 'apps/seller/constants';
import { trackMixpanelEvent } from 'apps/seller/utils';

interface IProps {
  backButton: any;
  title: any;
  email: string;
}

const OtpPage = ({ backButton, title, email }: IProps) => {
  const [verifyOtp] = useMutation(VERIFY_OTP);
  const [sendOtp] = useMutation(SEND_OTP);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);
  const [timer, setTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const resendOtp = async () => {
    const { data } = await sendOtp({
      variables: {
        input: {
          email,
        },
      },
    });

    // track mixpanel event
    trackMixpanelEvent(TRACK_RESEND_OTP, {
      email: email,
      success: data?.resendOtp?.success,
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

      // track mixpanel event
      trackMixpanelEvent(TRACK_VERIFY_OTP, {
        email: email,
        success: data?.signupOtpVerify?.success,
      });

      if (!data?.signupOtpVerify?.success) {
        toast.error(data?.signupOtpVerify?.message);
      } else {
        toast.success('Otp verified succesfully!');
        localStorage.setItem('accessToken', data?.signupOtpVerify?.accessToken);
        Cookies.set('accessToken', data?.signupOtpVerify?.accessToken, {
          expires: 1,
          secure: true,
        });
        localStorage.setItem('idToken', data?.signupOtpVerify?.idToken);
        localStorage.setItem(
          'refreshToken',
          data?.signupOtpVerify?.refreshToken
        );
        localStorage.setItem('userId', data?.signupOtpVerify?.userId);
        localStorage.setItem('userName', data?.signupOtpVerify?.userName);
        localStorage.setItem('email', data?.signupOtpVerify?.email);
        Cookies.set('onboardedStatus', data?.signupOtpVerify?.onboardedStatus);
        localStorage.setItem(
          'onboardedStatus',
          data?.signupOtpVerify?.onboardedStatus
        );
        if (data?.signupOtpVerify?.onboardedStatus === false) {
          window.location.href = '/onboarding';
        }
          else {
            toast.success("Otp verified succesfully!");
            Cookies.set('accessToken', data?.signupOtpVerify?.accessToken, {
              expires: 1,
              secure: true,
            });
            Cookies.set('idToken', data?.signupOtpVerify?.idToken, {
              expires: 1,
              secure: true,
            });
            Cookies.set( 'refreshToken',data?.signupOtpVerify?.refreshToken, {
              expires: 1,
              secure: true,
            });
            Cookies.set('userId', data?.signupOtpVerify?.userId, {
              expires: 1,
              secure: true,
            });
            Cookies.set('onboardedStatus', data?.signupOtpVerify?.onboardedStatus, {
             expires: 1,
             secure: true,
           });
            localStorage.setItem('userName', data?.signupOtpVerify?.userName);
            localStorage.setItem('email', data?.signupOtpVerify?.email);
            if (data?.signupOtpVerify?.onboardedStatus === false) {
              window.location.href = "/onboarding"
            }
          }
        setLoading(false);
      }catch(err:any){
        console.log(err);
        toast.error(err.message);
        setLoading(false);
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
      setTimer(30);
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
    setTimer(30);
  };

  const handleResend = () => {
    resendOtp();
    generateOTP();
  };

  const handleChange = (event: any) => {
    // id should be equal to state name inorder to index correctly
    setOtp(event);
  };
  return (
    <div className="col-lg-11 mx-auto bac position-relative">
      <div
        className="d-flex align-items-center mt-3 cursor-pointer back-arrow-container"
        onClick={backButton}
      >
        <i
          className="fa fa-angle-left back-arrow"
          style={{ fontSize: '25px', marginRight: '10px', color: 'black' }}
          aria-hidden="true"
        ></i>
        <h5 className="back-button m-0">Back</h5>
      </div>
      <div className="mb-4">
        <h2 className="text-center fs-1 header-main">{title}</h2>
        <h3 className="text-center header-main-1 mt-6">
          Please enter the 6 digit OTP sent to your email ID
        </h3>
        <div className="d-flex align-items-center justify-content-center mt-10 mb-3 flex-column">
          {/* { show && <OTPInput
                    value={otp}
                    onChange={handleChange}
                    autoFocus
                    OTPLength={6}
                    otpType="number"
                    disabled={false}
                    inputClassName="otp-box"
                    inputStyle={{
                        padding: 10,
                        width: 48,
                        height: 48,
                    }}
                    containerStyle={{
                        justifyContent: "space-around",
                        width: "100%",
                        maxWidth: 360,
                    }}
                /> } */}
          <div className="otp-input-box">
            <OtpInput
              numInputs={6}
              shouldAutoFocus
              value={otp}
              onChange={handleChange}
              renderSeparator={<span> </span>}
              renderInput={(props) => <input {...props} />}
              inputStyle={{
                padding: 10,
                width: 48,
                height: 48,
                border: 'none',
                borderBottom: '2px solid #9E9E9E',
              }}
              containerStyle={{
                justifyContent: 'space-around',
                width: '100%',
                marginRight: '50px',
                maxWidth: 360,
              }}
            />
            {otp.length < 6 && error && (
              <p className="text-danger mt-5 mb-0 pb-0">
                {'Please enter your 6 digit OTP'}
              </p>
            )}
          </div>
        </div>
        <div className="d-grid gap-2">
          <button
            type="submit"
            onClick={submitOtp}
            disabled={otp.length < 6 || loading}
            className="btn-custom mb-4 mt-6"
          >
            {!loading ? (
              'Validate'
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
          <p
            className="checkbox-label d-inline mb-5"
            onClick={!isTimerActive ? handleResend : () => {}}
          >
            Resend OTP {isTimerActive && `(${timer}s)`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default OtpPage;
