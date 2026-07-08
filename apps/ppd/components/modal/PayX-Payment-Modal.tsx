'use client';

import React, { useEffect, useRef, useState } from 'react';
import PaymentFailed from '../../assets/paymentFailed.gif';
import paypaymentModal from '../../assets/paypaymentModal.png';
import { RefreshCw, X } from 'lucide-react';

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
  // 'orderPurchased' arrives twice on CRB (pay-in + escrow); accept the order only once.
  const acceptFiredRef = useRef(false);

  useEffect(() => {
    if (payxResponse?.status === 'pending') {
      setPaymentStatus(payxResponse?.status);
    }
    if (payxResponse?.orderStatus === 'PENDING') {
      setPaymentStatus(payxResponse?.orderStatus);
    }
  }, [payxResponse]);

  useEffect(() => {
    let closeTimer: NodeJS.Timeout;

    if (paymentStatus === 'PENDING') {
      closeTimer = setTimeout(() => {
        animation && setIsComponentVisible?.(true);
        // CRB has no plaidTransactionId (engine sends crbLeg1PaymentId); fall back to
        // paymentId so the CRB rail can proceed. Fire exactly once.
        const acceptId =
          payxResponse?.plaidTransactionId ?? payxResponse?.paymentId;
        if (acceptId && acceptOrder && !acceptFiredRef.current) {
          acceptFiredRef.current = true;
          setTimeout(() => acceptOrder(acceptId), animation ? 6000 : 2500);
        }
        onClose();
      }, 2000);
    }

    return () => clearTimeout(closeTimer);
  }, [
    paymentStatus,
    payxResponse,
    acceptOrder,
    setIsComponentVisible,
    onClose,
    animation,
  ]);

  return (
    <div className="modal show d-block" style={{ background: '#00000080' }}>
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div
          className="modal-content position-relative text-center"
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            width: '460px',
          }}
        >
          {paymentStatus === '' && (
            <div
              className="d-flex justify-content-center align-items-center h-100"
              style={{ minHeight: '300px' }}
            >
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          )}

          {paymentStatus === 'pending' && (
            <>
              <div
                className="position-relative px-3 py-3"
                style={{
                  background: '#eef5ff',
                  borderBottom: '1px solid #d9e6ff',
                }}
              >
                <div
                  className="text-start text-dark"
                  style={{ fontSize: '15px' }}
                >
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
                <h5
                  className="text-center fw-semibold mb-4"
                  style={{ color: '#333' }}
                >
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
                  <div className="d-flex align-items-start mb-4">
                    <div className="d-flex flex-column align-items-center me-3">
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 9,
                          border: '2px solid #1f2937',
                        }}
                      />
                      <div
                        style={{ width: 2, height: 28, background: '#d1d5db' }}
                      />
                    </div>
                    <p className="mb-0 text-start" style={{ color: '#4b5563' }}>
                      Go to PayX linked mobile app or click the notification
                      from your PayX app.
                    </p>
                  </div>
                  <div className="d-flex align-items-start mb-4">
                    <div className="d-flex flex-column align-items-center me-3">
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 9,
                          border: '2px solid #9ca3af',
                          background: '#f9fafb',
                        }}
                      />
                      <div
                        style={{ width: 2, height: 28, background: '#d1d5db' }}
                      />
                    </div>
                    <p className="mb-0 text-start" style={{ color: '#4b5563' }}>
                      Check pending transactions.
                    </p>
                  </div>
                  <div className="d-flex align-items-start">
                    <div className="d-flex flex-column align-items-center me-3">
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 9,
                          border: '2px solid #9ca3af',
                          background: '#f9fafb',
                        }}
                      />
                    </div>
                    <p className="mb-0 text-start" style={{ color: '#4b5563' }}>
                      Complete the payment by selecting the bank and entering
                      your PIN.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2 mt-4"
                  style={{
                    background: '#173b5a',
                    color: '#fff',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontWeight: 600,
                  }}
                >
                  <RefreshCw size={16} />
                  Waiting for PayX app...
                </button>
              </div>
            </>
          )}

          {/* {paymentStatus === 'PENDING' && (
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
          )} */}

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
