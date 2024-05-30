'use client';

import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import toast from 'react-hot-toast';
import { SEND_OTP, RESEND_OTP, VERIFY_OTP } from '../../graphql/mutation/auth';
import { useMutation } from '@apollo/client';
import OtpInput from 'react-otp-input';
import { useRouter } from 'next/navigation';
import { useFormik } from 'formik';
import * as Yup from 'yup';

const NewPhoneNumber = (props: any) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [timer, setTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [sendOtp] = useMutation(SEND_OTP, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      toast.success(`${data.sendMobileOtp.message}`);
    },
  });

  const [ResendOtp] = useMutation(RESEND_OTP, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      toast.success(`${data.resentMobileOtp.message}`);
    },
    onError: (error) => {
      toast.error(`${error}`);
    },
  });

  const [VerifyOtp] = useMutation(VERIFY_OTP, {
    errorPolicy: 'all',
    onCompleted: (data) => {
      toast.success(`${data.signupOtpVerify.message}`);
    },
    onError: (error) => {
      toast.error(`${error}`);
    },
  });

  const formik = useFormik({
    initialValues: {
      phoneNumber: props?.number || '',
    },
    validationSchema: Yup.object({
      phoneNumber: Yup.string().required('Phone number is required'),
    }),
    onSubmit: (values) => {
      sendOtp({
        variables: {
          input: {
            phone: values.phoneNumber,
            email: props?.email,
          },
        },
      });
      setShow(true);
      handleSendOTP();
    },
  });

  const backButton = () => {
    setShow(false);
  };

  const generateOTP = () => {
    const newOTP = Math.floor(1000 + Math.random() * 9000);
    startTimer();
  };

  const startTimer = () => {
    setIsTimerActive(true);
    setTimer(30);
  };

  const resendOtp = async () => {
    await ResendOtp({
      variables: {
        input: {
          email: props?.email,
        },
      },
    });
  };

  const handleVerifyOTP = async () => {
    await VerifyOtp({
      variables: {
        input: {
          email: props?.email,
          otp: otp,
        },
      },
    });
  };

  const handleChange = (event: any) => {
    setOtp(event);
  };

  const handleSendOTP = () => {
    generateOTP();
  };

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

  return (
    <>
      <div className="modal-wrapper">
        <div
          className="modal show d-block"
          style={{
            background: '#00000080',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: '999999 !important',
          }}
          id="exampleModalCenter"
          role="dialog"
          aria-labelledby="exampleModalCenterTitle"
          aria-hidden="true"
        >
          <div
            className="modal-dialog modal-dialog-centered justify-content-center"
            role="document"
          >
            <div className="modal-content position-relative">
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={props.onClose}
                />
              </div>
              <div className="modal-header"></div>
              <div className="modal-body p-8 pt-0">
                {show ? (
                  <>
                    <div
                      className="d-flex align-items-center mt-3 cursor-pointer back-arrow-container"
                      onClick={backButton}
                    >
                      <i
                        className="fa fa-angle-left back-arrow"
                        style={{
                          fontSize: '25px',
                          marginRight: '10px',
                          color: 'black',
                        }}
                        aria-hidden="true"
                      ></i>
                      <h5 className="back-button m-0">Back</h5>
                    </div>

                    <h2 className="text-center fs-1 header-main">Verify OTP</h2>
                    <h3 className="text-center header-main-1 mt-6">
                      Please enter the 6 digit OTP sent to your new phone number
                    </h3>
                    <div className="d-flex align-items-center justify-content-center mt-10 mb-3 flex-column">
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
                        disabled={otp.length < 6 || loading}
                        className="btn-custom mb-4 mt-6"
                        onClick={handleVerifyOTP}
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
                        onClick={!isTimerActive ? resendOtp : () => {}}
                      >
                        Resend OTP {isTimerActive && `(${timer}s)`}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <h4 className="text-center mb-10">New Phone Number</h4>
                    <form onSubmit={formik.handleSubmit}>
                      <label>Phone Number</label>
                      <PhoneInput
                        className="mb-4"
                        international={true}
                        defaultCountry="US"
                        name="phoneNumber"
                        id="phoneNumber"
                        value={formik.values.phoneNumber}
                        onChange={(value) =>
                          formik.setFieldValue('phoneNumber', value)
                        }
                        onBlur={formik.handleBlur}
                      />
                      {formik.errors.phoneNumber && (
                        <p className="text-danger pt-2 pb-2">
                          {formik?.errors?.phoneNumber?.toString()}
                        </p>
                      )}

                      <div
                        className="w-100 d-flex"
                        style={{ justifyContent: 'space-between' }}
                      >
                        <button
                          type="button"
                          className="btn-internal-4 mb-8"
                          onClick={props.onClose}
                        >
                          Cancel
                        </button>
                        <button type="submit" className="btn-internal-5 mb-8">
                          Send OTP
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default NewPhoneNumber;
