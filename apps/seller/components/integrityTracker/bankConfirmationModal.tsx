import React from 'react';

const BankConfirmationModal = (props: any) => {
  // `content`/`onProceed` are optional so existing callers that pass only
  // `onClose` keep the legacy behavior (redirect to profile on Proceed). When
  // `onProceed` is provided the Proceed button hands control back to the parent
  // (e.g. to open the bank-details modal) instead of redirecting.
  const { onClose, onProceed, content = 'Please add your bank account before sending a quote.' } = props;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        zIndex: 100001,
        padding: '18px',
        overflowY: 'auto',
        backgroundColor: 'rgba(0, 0, 0, 0.35)',
      }}
      role="dialog"
      aria-live="assertive"
      aria-labelledby="bankConfirmationTitle"
    >
      <div
        className="mx-auto d-flex align-items-center justify-content-between gap-3 flex-wrap flex-md-nowrap"
        style={{
          background: '#ffffff',
          border: '1px solid #d9d9d9',
          borderRadius: '8px',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.14)',
          maxWidth: '1110px',
          width: '100%',
          padding: '16px 20px',
          marginBottom: '491px',
        }}
      >
        <div
          className="d-flex flex-column gap-1"
          style={{ flex: '1 1 0', minWidth: 0 }}
        >
          <p
            id="bankConfirmationTitle"
            className="mb-0"
            style={{ fontSize: '16px', color: '#2d2d2d', lineHeight: '1.35' }}
          >
            {content}
          </p>
          <p className="mb-0" style={{ fontSize: '16px', color: '#2d2d2d' }}>
            Click on proceed to continue.
          </p>
        </div>
        <div
          className="d-flex align-items-center gap-3 ms-md-3"
          style={{ width: 'min(100%, 212px)', flex: '0 0 auto' }}
        >
          <button className="btn-internal-4" style={{ width: 'calc(50% - 6px)' }} onClick={onClose}>
            No
          </button>
          <button
            className="btn-internal-5"
            style={{ width: 'calc(50% - 6px)' }}
            onClick={() => {
              if (onProceed) {
                onProceed();
              } else {
                window.location.href = '/app/profile?openBankDetails=true';
              }
              onClose();
            }}
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );
};

export default BankConfirmationModal;
