import React from 'react';
import styles from './success-modal.module.css';

const RejectInvitedRfq = ({
  successHandler,
  title,
  subtitle,
  btnName,
  showButton = true,
  variant = 'modal',
}: any) => {
  if (variant === 'card') {
    return (
      <div className={styles.cardWrapper} role="status" aria-live="polite">
        <div className={styles.card}>
          <div className={styles.iconCircle} aria-hidden="true">
            <svg
              viewBox="0 0 16 12"
              className={styles.icon}
              aria-hidden="true"
            >
              <path
                d="M15.3 1.7a1 1 0 0 0-1.4-1.4L6 8.2 2.1 4.3A1 1 0 0 0 .7 5.7l4.6 4.6a1 1 0 0 0 1.4 0L15.3 1.7Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <div className={styles.message}>
            <div className={styles.title}>{title}</div>
            {subtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
          </div>
          {showButton && btnName && (
            <button
              type="button"
              onClick={successHandler}
              className={styles.actionButton}
            >
              {btnName}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="modal-body" style={{ padding: '0px 30px' }}>
              <div className="col-lg-11 mx-auto bac position-relative">
                <div className="d-flex align-items-center justify-content-center mt-8 cursor-pointer">
                  <img
                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-q7g6ha35tk.png"
                    width="500"
                    alt=""
                    className="success-tick"
                  />
                </div>
                <div className="mb-4 mt-6">
                  <h2 className="text-center header-main-success-1">{title}</h2>
                  <h3 className="text-center header-main-success-2 mt-3">
                    {subtitle}
                  </h3>
                  {showButton && btnName && (
                    <div className="d-grid gap-2">
                      <button
                        type="submit"
                        onClick={successHandler}
                        className="btn-custom mb-4 mt-6"
                      >
                        {btnName}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RejectInvitedRfq;
