import React from 'react';

import RightSidebarModal from './RightSidebarModal';

const BankPayoutModal = ({
  onClose,
  UserData,
  setAddBankModal,
  setopenplaid,
}: any) => {
  const handleManualBank = () => {
    setAddBankModal(true);
    onClose();
  };

  const handlePayxBank = () => {
    setopenplaid(true);
    onClose();
  };

  const renderOption = (
    title: string,
    subtitle: string,
    action: () => void
  ) => (
    <button
      type="button"
      onClick={action}
      className="d-flex align-items-center w-100 p-3 border rounded-3 bg-white text-start"
      style={{
        borderColor: '#e0e0e0',
        transition: 'background-color 0.2s ease',
      }}
      onMouseEnter={(event) => {
        event.currentTarget.style.backgroundColor = '#f8f9fa';
      }}
      onMouseLeave={(event) => {
        event.currentTarget.style.backgroundColor = '#ffffff';
      }}
    >
      <div className="me-3 d-flex align-items-center justify-content-center">
        <img
          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lquteh2556.png"
          alt="payx"
          style={{
            width: '45px',
            height: '45px',
            borderRadius: '50%',
          }}
        />
      </div>
      <div className="text-start">
        <div className="fw-bold text-dark" style={{ fontSize: '15px' }}>
          {title}
        </div>
        <small className="text-muted">{subtitle}</small>
      </div>
    </button>
  );

  return (
    <RightSidebarModal
      open
      onClose={onClose}
      title="Bank Payouts"
      description="Select your preferred method and add bank details to receive your payouts."
    >
      <div className="d-flex flex-column gap-3">
        {renderOption(
          `${UserData?.isAccountAdded ? 'Edit' : 'Add'} Bank (Manual Transfer)`,
          'Receive money through Manual Bank Transfer',
          handleManualBank
        )}
        {/* PayX bank accounts disabled — option commented out
        {renderOption(
          'Add Bank (PayX)',
          'Receive money through PayX',
          handlePayxBank
        )}
        */}
      </div>
    </RightSidebarModal>
  );
};

export default BankPayoutModal;
