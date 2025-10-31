'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import PaymentFailed from '../../assets/paymentFailed.gif';
import bank from '../../assets/online-banking.png';
import { Info, ArrowRight, Check } from 'lucide-react';

type PaymentModalProps = {
  onClose: () => void;
  payxResponse?: any;
  acceptOrder?: (transactionId: string) => void;
  setIsComponentVisible?: (visible: boolean) => void;
  animation?: boolean;
};

const PaymentModal: React.FC<PaymentModalProps> = ({
  onClose,
  payxResponse,
  acceptOrder,
  setIsComponentVisible,
  animation,
}) => {
  const [paymentStatus, setPaymentStatus] = useState('');

  // Step 1: Initialize payment status
  useEffect(() => {
    if (payxResponse?.status === 'pending') {
      setPaymentStatus(payxResponse?.status);
    }
    if (payxResponse?.orderStatus === 'PENDING') {
      setPaymentStatus(payxResponse?.orderStatus);
    }
  }, [payxResponse]);

  // Step 2: Manage payment flow
  useEffect(() => {
    let closeTimer: NodeJS.Timeout;

    if (paymentStatus === 'PENDING') {
      // After 2s → set component visible, then close modal
      closeTimer = setTimeout(() => {
        {
          animation && setIsComponentVisible?.(true);
        }

        // 🔥 Start acceptRFQHandler timer BEFORE unmount (safe)
        if (payxResponse?.plaidTransactionId && acceptOrder) {
          setTimeout(
            () => {
              console.log('accept called');
              acceptOrder(payxResponse.plaidTransactionId);
            },
            animation ? 6000 : 2500
          );
        }

        onClose(); // Now unmounts safely after scheduling accept
      }, 2000);
    }

    return () => {
      clearTimeout(closeTimer);
    };
  }, [
    paymentStatus,
    payxResponse,
    acceptOrder,
    setIsComponentVisible,
    onClose,
  ]);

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

          {/* Loader before data arrives */}
          {paymentStatus === '' && (
            <div
              className="d-flex justify-content-center align-items-center h-100"
              style={{ minHeight: '300px' }}
            >
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          )}

          {/* Pending UI */}
          {paymentStatus === 'pending' && (
            <>
              <div
                className="d-flex align-items-center justify-content-center mt-5 gap-2 p-3 text-dark"
                style={{ background: '#cfe2ff' }}
              >
                <Info size={16} />
                <div className="text-start text-dark">
                  <strong>Note:</strong> Please do not press the back button or
                  close the screen until the payment is complete.
                </div>
              </div>

              <h5 className="text-center fw-bold mb-4 mt-3">
                Complete your payment
              </h5>

              <div className="d-flex justify-content-center mb-3">
                <div className="p-3 bg-light rounded-circle">
                  <img
                    src={bank.src}
                    alt="Bank"
                    style={{ width: 90, height: 90 }}
                  />
                </div>
              </div>

              <ul className="list-unstyled px-3 mb-0">
                <li className="d-flex align-items-start mb-3">
                  <div className="d-flex justify-content-center align-items-center me-3 text-dark">
                    <ArrowRight size={18} />
                  </div>
                  <p className="mb-0 text-start">
                    Go to <strong> PayX linked mobile app </strong> or click the
                    notification from your PayX app.
                  </p>
                </li>
                <li className="d-flex align-items-start mb-3">
                  <div className="d-flex justify-content-center align-items-center me-3 text-dark">
                    <ArrowRight size={18} />
                  </div>
                  <p className="mb-0 text-start">
                    <strong>Check</strong> pending transactions.
                  </p>
                </li>
                <li className="d-flex align-items-start">
                  <div
                    className="rounded-circle bg-success text-white d-flex justify-content-center align-items-center me-3"
                    style={{ width: 22, height: 22 }}
                  >
                    <Check size={16} />
                  </div>
                  <p className="mb-0 text-start">
                    <strong>Complete</strong> the payment by selecting the bank
                    and entering your PIN.
                  </p>
                </li>
              </ul>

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
          )}

          {/* Success UI */}
          {paymentStatus === 'PENDING' && (
            <div className="d-flex flex-column align-items-center gap-6 mt-4">
                  <img
                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-q7g6ha35tk.png"
                    alt="Success"
                width="180"
                height="150"
                className="mb-3"
                  />
              <h4 className="modal-title mb-2 fs-2">Order Payment completed</h4>
            </div>
          )}

          {/* Failed UI */}
          {paymentStatus === 'failed' && (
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
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
