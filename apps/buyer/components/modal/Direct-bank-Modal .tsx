'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import PaymentFailed from '../../assets/paymentFailed.gif';
import PaymentSuccess from '../../assets/paymentSuccess.gif';

type PaymentModalProps = {
  onClose: () => void;
};

const DirectBankModal: React.FC<PaymentModalProps> = ({ onClose }) => {
  const [timeLeft, setTimeLeft] = useState<number>(120);
  const [showReceipt, setShowReceipt] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [receiptFile, setReceiptFile] = useState<any>(null);
  const [paymentStatus, setPaymentStatus] = useState('');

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
    <>
      {!showReceipt  && (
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

              <div className="d-flex flex-column gap-4 mt-4">
                <h4 className="modal-title mb-3">
                  Direct Bank Transfer Instructions
                </h4>

                <div className="text-start px-3">
                  <div className="mb-3">
                    <label className="fw-bold">Bank Name:</label>
                    <p className="mb-0">HDFC Bank</p>
                  </div>
                  <div className="mb-3">
                    <label className="fw-bold">Account Name:</label>
                    <p className="mb-0">World TradeX Pvt. Ltd.</p>
                  </div>
                  <div className="mb-3">
                    <label className="fw-bold">Account Number:</label>
                    <p className="mb-0">123456789012</p>
                  </div>
                  <div className="mb-3">
                    <label className="fw-bold">IFSC Code:</label>
                    <p className="mb-0">HDFC0001234</p>
                  </div>
                  <div className="mb-3">
                    <label className="fw-bold">Branch:</label>
                    <p className="mb-0">MG Road, Bangalore</p>
                  </div>

                  <hr />
                  <p className="text-muted">
                    Please ensure you mention your RFQ or Invoice Number in the
                    payment reference. Once payment is completed, kindly send
                    the UTR or transaction reference number to{' '}
                    <b>payments@worldtradex.com</b> for confirmation.
                  </p>
                </div>

                <button
                  className="btn btn-dark mt-2 px-5 py-2"
                  onClick={() => {
                    setShowReceipt(true);
                  }}
                >
                  Save Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showReceipt && (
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
                  onClick={() => setShowReceipt(false)}
                />
              </div>

              <h4 className="modal-title mb-3">
                Upload Receipt / Transaction ID
              </h4>
              <div className="form-group text-start mb-3">
                <label>Transaction ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="Enter transaction ID"
                />
              </div>

              <div className="form-group text-start mb-4">
                <label>Upload Payment Receipt</label>
                <input
                  type="file"
                  className="form-control"
                  // onChange={(e) => setReceiptFile(e.target.files[0])}
                />
              </div>

              <button
                className="btn btn-success px-5 py-2"
                onClick={() => {
                  // You can handle file/transaction ID submission here
                  console.log('Transaction ID:', transactionId);
                  console.log('Receipt File:', receiptFile);
                  setPaymentStatus('success');
                }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
      {showReceipt && paymentStatus && (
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
                  onClick={() => {setShowReceipt(false);
                    setPaymentStatus("");
                  onClose()}
                  }
                />
              </div>

              <h4 className="modal-title mb-3">Payment Status</h4>

              {paymentStatus === 'pending' ? (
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
      )}
    </>
  );
};

export default DirectBankModal;
