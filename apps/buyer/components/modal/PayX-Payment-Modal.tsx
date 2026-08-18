'use client';
import React, { useEffect, useRef, useState } from 'react';
import PaymentFailed from '../../assets/paymentFailed.gif';
import { RefreshCw, X } from 'lucide-react';
import paypaymentModal from '../../assets/paypaymentModal.png';
import styles from './payment-animation.module.css';
import { resolveAcceptPaymentId } from '../../utils/payx-accept';
import { payxLog, payxWarn } from '../../utils/payx-log';

export type PayxTerminalState = {
  kind: 'expired' | 'cancelled' | 'declined';
  reason?: string;
};

type PaymentModalProps = {
  onClose: () => void;
  payxResponse?: any;
  /**
   * Hands the payment-engine `paymentId` back to the caller. The caller decides
   * what happens next — call the accept mutation itself, or hand off to the
   * server-side accept worker. This modal does not know which is in play.
   */
  acceptOrder?: (paymentId: string) => void;
  setIsComponentVisible?: (visible: boolean) => void;
  animation?: boolean;
  /**
   * A terminal PayX event landed for this quote (EXPIRED / cancelled / DECLINE).
   * Without this the waiting dialog stays open forever — the buyer app used to
   * react only to `status: 'pending'` and `orderPurchased` and dropped the rest.
   */
  terminal?: PayxTerminalState | null;
  /**
   * Backstop: fired ~11 minutes in (just past the server's 10-minute expiry) when
   * no terminal event ever arrived. Run refreshPaymentState() and let it decide
   * what to show — a timeout does NOT mean the payment failed; it may well have
   * succeeded with the event lost.
   */
  onTimeout?: () => void;
  /** Re-derive state from the server instead of reloading the whole page. */
  onRefreshStatus?: () => void;
  isRefreshing?: boolean;
};

// Just past the server's 10-minute expiry, so a real EXPIRED event wins the race.
const TERMINAL_BACKSTOP_MS = 11 * 60 * 1000;

const TERMINAL_COPY: Record<
  PayxTerminalState['kind'],
  { title: string; body: string }
> = {
  expired: {
    title: 'Payment request expired',
    body: 'The request timed out before it was completed in your PayX app. You can start the payment again.',
  },
  cancelled: {
    title: 'Payment cancelled',
    body: 'This payment request was cancelled. You can start the payment again.',
  },
  declined: {
    title: 'Payment declined',
    body: 'The payment was declined in your PayX app.',
  },
};

const PaymentModal: React.FC<PaymentModalProps> = ({
  onClose,
  payxResponse,
  acceptOrder,
  setIsComponentVisible,
  animation,
  terminal,
  onTimeout,
  onRefreshStatus,
  isRefreshing,
}) => {
  const [paymentStatus, setPaymentStatus] = useState('');
  const [waitedTooLong, setWaitedTooLong] = useState(false);
  // 'orderPurchased' arrives twice on CRB (pay-in + escrow); accept the order only once.
  // This is a within-session double-fire guard ONLY — never a source of truth for
  // what the user sees. That is derived from the server (refreshPaymentState).
  const acceptFiredRef = useRef(false);

  // Step 1: Initialize payment status
  useEffect(() => {
    if (payxResponse?.status === 'pending') {
      setPaymentStatus(payxResponse?.status);
    }
    if (payxResponse?.orderStatus === 'PENDING') {
      setPaymentStatus(payxResponse?.orderStatus);
    }
  }, [payxResponse]);

  // Step 1b: A terminal event supersedes whatever we were waiting on. Without
  // this the dialog hangs on the spinner after a rejection or an expiry.
  useEffect(() => {
    if (terminal) setPaymentStatus(`terminal:${terminal.kind}`);
  }, [terminal]);

  // Step 2: Manage payment flow
  useEffect(() => {
    let closeTimer: NodeJS.Timeout;

    if (paymentStatus === 'PENDING') {
      // After 2s → set component visible, then close modal
      closeTimer = setTimeout(() => {
        {
          animation && setIsComponentVisible?.(true);
        }

        // 🔥 Start acceptRFQHandler timer BEFORE unmount (safe).
        // `paymentId` is the payment-engine id Accept RFQ resolves on — not the
        // PayX transaction `_id`, and not the reference code. See §13.5.
        const acceptId = resolveAcceptPaymentId(payxResponse);
        if (!acceptId) {
          // The purchase landed but carries no usable id — the accept can never
          // fire, and without this the screen just sits there unexplained.
          payxWarn('no paymentId on orderPurchased — accept cannot be sent', {
            paymentId: payxResponse?.paymentId ?? null,
            plaidTransactionId: payxResponse?.plaidTransactionId ?? null,
            paymentStage: payxResponse?.paymentStage ?? '(absent)',
          });
        }
        if (acceptId && acceptOrder && !acceptFiredRef.current) {
          acceptFiredRef.current = true;
          const delay = animation ? 6000 : 2500;
          payxLog('accept scheduled', { paymentId: acceptId, delayMs: delay });
          setTimeout(() => {
            payxLog('accept firing', { paymentId: acceptId });
            acceptOrder(acceptId);
          }, delay);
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

  // Step 3: Safety fallback. The waiting state is resolved ONLY by the
  // 'orderPurchased' socket event; there is no poll/refetch. If that event
  // never arrives (e.g. the engine callback didn't fire), surface a manual
  // escape after a timeout instead of hanging on the spinner forever.
  useEffect(() => {
    if (paymentStatus !== 'pending') {
      setWaitedTooLong(false);
      return;
    }
    const t = setTimeout(() => setWaitedTooLong(true), 60000);
    return () => clearTimeout(t);
  }, [paymentStatus]);

  // Step 4: Hard backstop. All three terminal states arrive as socket events, and
  // a room-broadcast event can be missed. If none has landed ~11 minutes in, stop
  // waiting and hand control back to the caller's refreshPaymentState() — it, not
  // this timer, decides whether the outcome was success or failure.
  useEffect(() => {
    if (!onTimeout) return;
    if (terminal) return;
    if (paymentStatus !== 'pending' && paymentStatus !== '') return;

    const t = setTimeout(() => {
      onTimeout();
    }, TERMINAL_BACKSTOP_MS);
    return () => clearTimeout(t);
  }, [onTimeout, terminal, paymentStatus]);

  const handleRefreshStatus = () => {
    if (onRefreshStatus) {
      onRefreshStatus();
      return;
    }
    window.location.reload();
  };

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
          {!terminal && paymentStatus === '' && (
            <div
              className="d-flex justify-content-center align-items-center h-100"
              style={{ minHeight: '300px' }}
            >
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          )}

          {/* Pending UI */}
          {!terminal && paymentStatus === 'pending' && (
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
                  ].map((text, i) => (
                    <div
                      key={i}
                      className={`d-flex align-items-start ${i < 2 ? 'mb-4' : ''}`}
                    >
                      <div className="d-flex flex-column align-items-center me-3">
                        <div
                          className={styles.stepDot}
                          style={{ width: 18, height: 18, borderRadius: 9, fontSize: 10 }}
                        >
                          {i + 1}
                        </div>
                        {i < 2 && <div className={styles.stepLineVertical} />}
                      </div>
                      <p className="mb-0 text-start" style={{ color: '#4b5563' }}>
                        {text}
                      </p>
                    </div>
                  ))}
                </div>

                {!waitedTooLong ? (
                  <button
                    type="button"
                    disabled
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
                ) : (
                  <div className="mt-4">
                    <p
                      className="text-start mb-3"
                      style={{ color: '#6b7280', fontSize: '13px' }}
                    >
                      Taking longer than expected. If you&apos;ve completed the
                      payment in your PayX app, refresh to check the latest
                      status — or close this and track it under Active Orders.
                    </p>
                    <div className="d-flex gap-2">
                      <button
                        type="button"
                        onClick={handleRefreshStatus}
                        disabled={isRefreshing}
                        className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                        style={{
                          background: '#173b5a',
                          color: '#fff',
                          borderRadius: 10,
                          padding: '10px 12px',
                          fontWeight: 600,
                        }}
                      >
                        <RefreshCw size={16} />
                        {isRefreshing ? 'Checking…' : 'Refresh status'}
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="btn w-100"
                        style={{
                          border: '1px solid #d1d5db',
                          color: '#374151',
                          borderRadius: 10,
                          padding: '10px 12px',
                          fontWeight: 600,
                        }}
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Success UI */}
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

          {/* Terminal UI — expired / cancelled / declined.
              Closing here re-derives state via refreshPaymentState() in the
              parent, which is what puts the Pay button back. Never by flipping a
              local flag: a flag does not survive a reload, the server state does. */}
          {terminal && (
            <div className={`d-flex flex-column align-items-center px-4 py-5 ${styles.failEnter}`}>
              <img
                src={PaymentFailed.src}
                alt={TERMINAL_COPY[terminal.kind].title}
                width="160"
                height="100"
                className="mb-3"
              />
              <h4 className="modal-title mb-2 fs-4">
                {TERMINAL_COPY[terminal.kind].title}
              </h4>
              <p
                className="text-center mb-4"
                style={{ color: '#6b7280', fontSize: '14px' }}
              >
                {terminal.reason || TERMINAL_COPY[terminal.kind].body}
              </p>
              <button
                type="button"
                className="btn w-100"
                onClick={onClose}
                style={{
                  background: '#173b5a',
                  color: '#fff',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontWeight: 600,
                }}
              >
                Close
              </button>
            </div>
          )}

          {/* Failed UI */}
          {!terminal && paymentStatus === 'failed' && (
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
