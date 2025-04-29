'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
// import ToolTip from '../../../../../components/tooltip/variant';
import PaymentFailed from '../../assets/paymentFailed.gif';
import PaymentSuccess from '../../assets/paymentSuccess.gif';
import Tooltip from '../tooltip/variant';
import { Clock } from 'lucide-react';
// import ToolTip from '../../components/tooltip/variant'

type PaymentModalProps = {
  onClose: () => void;
};

const PaymentModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const [timeLeft, setTimeLeft] = useState<number>(120);
  const [paymentStatus, setPaymentStatus] = useState<
    'pending' | 'success' | 'failed'
  >('pending');

  useEffect(() => {
    if (timeLeft > 0 && paymentStatus === 'pending') {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0) {
      // Simulate a payment result
      const isFailed = false;
      setPaymentStatus(isFailed ? 'failed' : 'success');
    }
  }, [timeLeft, paymentStatus]);

  const progress: number = (timeLeft / 120) * 100;
  const circumference = 2 * Math.PI * 54;

  return (
    <div className="modal show d-block" style={{ background: '#00000080' }}>
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content position-relative p-4 text-center">
          <div
            className="position-absolute"
            style={{ right: '8px', top: '10px' }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={onClose}
            />
          </div>
          <div className="d-flex flex-column align-items-center gap-6 mt-4">
                <Clock  height="60"  width="70"/>
                <h4 className="modal-title mb-2 fs-2">Coming Soon</h4>
                <button className="btn btn-dark px-10 py-3" onClick={()=>{
                     window.location.href="/app/rfq"
               }}
               >
                  Back to Home
                </button>
              </div>
          {/* {paymentStatus === 'pending' ? (
            <>
              <h4 className="modal-title mb-2">Complete the Payment</h4>
              <p>Go to the PayX application and approve the payment</p>
              <div className="d-flex justify-content-center my-4">
                <svg width="170" height="150" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="55"
                    stroke="#E0E0E0"
                    strokeWidth="10"
                    fill="none"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="55"
                    stroke="#002C55"
                    strokeWidth="10"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={
                      circumference - (progress * circumference) / 100
                    }
                    strokeLinecap="round"
                    transform="rotate(-90 60 60)"
                  />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dy="0.3em"
                    fontSize="14"
                    fontWeight="bold"
                  >
                    {timeLeft} Sec Left
                  </text>
                </svg>
              </div>
              <p className="fw-bold cursor-pointer">
                View Instructions{' '}
                <Tooltip text="Instrictions">
                  <div>
               
                    <p className="form-label-custom me-2">
                      The Integrity Tracker is a World TradeX temperature and
                      location sensor that provides real-time data on your
                      shipment. By enabling this feature, you can:
                    </p>
                    <p className="form-label-custom me-2 m-0">
                      <b>Real-Time Monitoring</b>: Track temperature and
                      location changes instantly.
                    </p>
                    <p className="form-label-custom me-2 m-0">
                      <b>Data Accuracy</b>: Ensure your shipment data stays
                      consistent from origin to destination.
                    </p>
                    <p className="form-label-custom me-2 m-0">
                      <b>Instant Alerts</b>: Receive notifications for any
                      unexpected changes to prevent potential issues.
                    </p>
                    <p className="form-label-custom me-2 m-0">
                      <b>Comprehensive Logs</b>:: Access detailed logs for
                      auditing and compliance.
                    </p>
                    <p className="form-label-custom me-2 mb-2 mt-2">
                      Opting in strengthens the protection of your shipment,
                      giving you full visibility into its journey.
                    </p>
                    <p className="form-label-custom me-2">
                      <b>Note: </b> Enabling the Integrity Tracker may increase
                      your quoted cost.
                    </p>
                  </div>
                </Tooltip>
              </p>
            </>
          ) : paymentStatus === 'success' ? (
            <>
              <div className="d-flex flex-column align-items-center gap-6 mt-4">
                <img
                  src={PaymentSuccess.src}
                  alt="Success"
                  width="150"
                  height="125"
                  className="mb-3"
                />
                <h4 className="modal-title mb-2 fs-2">Payment Completed</h4>
                <button className="btn btn-dark px-10 py-3" onClick={()=>{
                     window.location.href="/app/rfq"
               }}
               >
                  Back to Home
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="d-flex flex-column align-items-center gap-6 mt-4">
                <img
                  src={PaymentFailed.src}
                  alt="Failed"
                  width="160"
                  height="100"
                  className="mb-3"
                />
                <h4 className="modal-title mb-2 fs-3">Payment Failed</h4>
                <button
                  className="btn btn-outline-danger px-11 py-3 mt-3"
                  onClick={() => setPaymentStatus('pending')}
                >
                  Try Again
                </button>
              </div>
            </>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
