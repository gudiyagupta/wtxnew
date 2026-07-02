'use client';
import React, { useEffect, useState } from 'react';
import PaymentFailed from '../../assets/paymentFailed.gif';
import { RefreshCw, X } from 'lucide-react';
import paypaymentModal from '../../assets/paypaymentModal.png';
import styles from './payment-animation.module.css';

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
  // Cosmetic progression through the "waiting" checklist — purely visual,
  // does not affect the acceptOrder/onClose timers below.
  const [checklistStep, setChecklistStep] = useState(0);

  // Step 1: Initialize payment status
  useEffect(() => {
    if (payxResponse?.status === 'pending') {
      setPaymentStatus(payxResponse?.status);
    }
    if (payxResponse?.orderStatus === 'PENDING') {
      setPaymentStatus(payxResponse?.orderStatus);
    }
  }, [payxResponse]);

  // Step 1b: Animate the waiting checklist through its 3 stages while pending
  useEffect(() => {
    if (paymentStatus !== 'pending') {
      setChecklistStep(0);
      return;
    }
    const t1 = setTimeout(() => setChecklistStep(1), 2200);
    const t2 = setTimeout(() => setChecklistStep(2), 4400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [paymentStatus]);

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
        <div
          className={`modal-content position-relative text-center ${styles.payxCardEnter}`}
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            width: '460px',
          }}
        >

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
                className="position-relative px-3 py-3"
                style={{ background: '#eef5ff', borderBottom: '1px solid #d9e6ff' }}
              >
                <div className="text-start text-dark" style={{ fontSize: '15px' }}>
                  <strong>Note:</strong> Please do not press the back button or
                  close the screen until the payment is complete.
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={onClose}
                  className="btn p-0 position-absolute"
                  style={{
                    right: '20px',
                    top: '20px',
                    width: '24px',
                    height: '24px',
                    lineHeight: 0,
                  }}
                >
                  <X size={24} />
                </button>
              </div>

              <div className="px-4 pt-4 pb-4">
                <h5 className="text-center fw-semibold mb-4" style={{ color: '#333' }}>
                  Complete your payment
                </h5>

                <div className="d-flex justify-content-center mb-4">
                  <img
                    src={paypaymentModal.src}
                    alt="PayX payment"
                    style={{ width: 140, height: 140 }}
                  />
                </div>

                <div className="px-2">
                  {[
                    'Go to PayX linked mobile app or click the notification from your PayX app.',
                    'Check pending transactions.',
                    'Complete the payment by selecting the bank and entering your PIN.',
                  ].map((text, i) => {
                    const isDone = i < checklistStep;
                    const isActive = i === checklistStep;
                    return (
                      <div
                        key={i}
                        className={`d-flex align-items-start ${i < 2 ? 'mb-4' : ''}`}
                      >
                        <div className="d-flex flex-column align-items-center me-3">
                          <div
                            className={
                              isDone || isActive ? styles.stepDotActive : styles.stepDot
                            }
                            style={{ width: 18, height: 18, borderRadius: 9, fontSize: 10 }}
                          >
                            {isDone ? '✓' : ''}
                          </div>
                          {i < 2 && (
                            <div
                              className={
                                isDone ? styles.stepLineVerticalDone : styles.stepLineVertical
                              }
                            />
                          )}
                        </div>
                        <p className="mb-0 text-start" style={{ color: '#4b5563' }}>
                          {text}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className={`btn w-100 d-flex align-items-center justify-content-center gap-2 mt-4 ${styles.waitingBtn}`}
                  style={{
                    background: '#173b5a',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontWeight: 600,
                  }}
                >
                  <span className={styles.spinIcon}>
                    <RefreshCw size={16} />
                  </span>
                  Waiting for PayX app...
                </button>
              </div>
            </>
          )}

          {/* Success UI */}
          {paymentStatus === 'PENDING' && (
            <div className={`d-flex flex-column align-items-center gap-6 mt-4 ${styles.successEnter}`}>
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
            <div className={`d-flex flex-column align-items-center gap-6 mt-4 ${styles.failEnter}`}>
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
