'use client';
import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import PaymentFailed from '../../assets/paymentFailed.gif';
import PaymentSuccess from '../../assets/paymentSuccess.gif';
import { Info } from 'lucide-react';
import { ArrowRight, Check } from 'lucide-react';
import bank from '../../assets/online-banking.png';

type PaymentModalProps = {
  onClose: () => void;
};

const PaymentModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const [paymentStatus, setPaymentStatus] = useState<
    'pending' | 'success' | 'failed'
  >('pending');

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

          {paymentStatus === 'pending' ? (
            <>
              <div
                className="d-flex align-items-center justify-content-center mt-5 gap-2 p-3 text-dark "
                style={{ background: '#cfe2ff' }}
              >
                <div>
                  <Info size={16} />
                </div>
                <div className="text-start text-dark">
                  <strong>Note:</strong> Please do not press back button or
                  close the screen until the payment is complete.
                </div>
              </div>
              {/* Header */}
              <h5 className="text-center fw-bold mb-4 mt-3">
                Complete your payment
              </h5>

              {/* Illustration */}
              <div className="d-flex justify-content-center mb-3">
                <div
                  className="p-3 bg-light rounded-circle"
                  // style={{ width: 80, height: 80 }}
                >
                  <img
                    src={bank.src}
                    alt=""
                    style={{ width: 90, height: 90 }}
                  />
                </div>
              </div>

              {/* Steps */}
              <ul className="list-unstyled px-3 mb-0">
                {/* Step 1 */}
                <li className="d-flex align-items-start mb-3">
                  <div
                    className=" d-flex justify-content-center align-items-center me-3 text-dark"
                    style={{ width: 26, height: 26, fontSize: '16px' }}
                  >
                    <ArrowRight size={18} />
                  </div>
                  <p className="mb-0 text-start">
                    Go to{' '}
                    <span className="fw-bold text-dark">
                      PayX linked mobile app
                    </span>{' '}
                    or click on the notification from your PayX linked mobile
                    app.
                  </p>
                </li>

                {/* Step 2 */}
                <li className="d-flex align-items-start mb-3">
                  <div
                    className="d-flex justify-content-center align-items-center me-3 text-dark"
                    style={{ width: 26, height: 26, fontSize: '16px' }}
                  >
                    <ArrowRight size={18} />
                  </div>
                  <p className="mb-0 text-start">
                    <span className="fw-bold text-dark">Check</span> pending
                    transactions.
                  </p>
                </li>

                {/* Step 3 */}
                <li className="d-flex align-items-start">
                  <div
                    className="rounded-circle bg-success text-white d-flex justify-content-center align-items-center me-3"
                    style={{ width: 22, height: 22 }}
                  >
                    <Check size={16} />
                  </div>
                  <p className="mb-0 text-start">
                    <span className="fw-bold text-dark">Complete</span> the
                    payment by selecting the bank and entering your PIN.
                  </p>
                </li>
              </ul>

              {/* Bottom Info Bar */}
              <div
                className="text-center text-white fw-semibold py-2 mt-3"
                style={{
                  backgroundColor: '#183b59',
                  borderBottomLeftRadius: '0.3rem',
                  borderBottomRightRadius: '0.3rem',
                }}
              >
                Please proceed to complete your payment on PayX App
              </div>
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
                <button
                  className="btn btn-dark px-10 py-3"
                  onClick={() => {
                    window.location.href = '/app/rfq';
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
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
