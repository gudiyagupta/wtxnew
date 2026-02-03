import React from 'react';

const BankConfirmationModal = (props: any) => {
  const { onClose } = props;

  return (
    <div
      className="position-fixed top-0 start-0 end-0"
      style={{ zIndex: 1055, padding: '18px' }}
      role="dialog"
      aria-live="assertive"
      aria-labelledby="bankConfirmationTitle"
    >
      <div
        className="mx-auto d-flex align-items-center justify-content-between gap-3"
        style={{
          background: '#ffffff',
          border: '1px solid #d9d9d9',
          borderRadius: '12px',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.12)',
          maxWidth: '1120px',
          padding: '18px 22px',
        }}
      >
        <div className="d-flex flex-column gap-1">
          <p
            id="bankConfirmationTitle"
            className="mb-0"
            style={{ fontSize: '18px', color: '#2d2d2d', lineHeight: '1.35' }}
          >
            Please add your bank account before sending a quote.
          </p>
          <p className="mb-0" style={{ color: '#5f6368' }}>
            Click on proceed to continue.
          </p>
        </div>
        <div className="d-flex align-items-center gap-3">
          <button className="btn-internal-4" onClick={onClose}>
            No
          </button>
          <button
            className="btn-internal-5"
            onClick={() => {
              window.location.href = '/app/profile';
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
