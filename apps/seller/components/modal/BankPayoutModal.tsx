import React from 'react';

import RightSidebarModal from './RightSidebarModal';

const BANK_OPTION_ICON =
  'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lquteh2556.png';

const BankPayoutModal = ({
  onClose,
  UserData,
  setAddBankModal,
  setopenplaid,
}: any) => {
  const hasPlaidAccount = Boolean(UserData?.payxAccountId);
  const headerDescriptionStyle = {
    marginTop: '12px',
    paddingTop: '12px',
    fontSize: '14px',
    lineHeight: 1.5,
    color: '#6B7280',
  };

  const cardListStyle = {
    padding: '24px 32px 32px 32px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
    backgroundColor: '#F9FAFB',
  };

  const optionCardStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'stretch',
    gap: '12px',
    border: '1px solid #E5E7EB',
    borderRadius: '14px',
    padding: '16px 20px',
    backgroundColor: '#fff',
    boxShadow: '0 2px 10px rgba(17, 24, 39, 0.08)',
    cursor: 'pointer',
    transition: 'background-color 0.2s ease',
  };

  const optionCardHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  };

  const optionCardDescriptionStyle = {
    marginTop: '4px',
    paddingTop: '12px',
    borderTop: '1px solid #E5E7EB',
    color: '#6B7280',
    fontSize: '14px',
  };

  const handleManualBankClick = () => {
    setAddBankModal(true);
    onClose();
  };

  const handlePayXClick = () => {
    setopenplaid(true);
    onClose();
  };

  return (
    <RightSidebarModal
      open
      onClose={onClose}
      title="Bank Payouts"
      width={567}
      contentClassName="p-0"
    >
      <div className="px-4 py-3" style={{ fontSize: '14px', color: '#6B7280' }}>
        <p className="mb-0" style={headerDescriptionStyle}>
          Select your preferred method and add bank details to receive your payouts.
        </p>
      </div>
      <div style={cardListStyle}>
        <div
          style={optionCardStyle}
          onClick={handleManualBankClick}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = '#F9FAFB')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = '#fff')
          }
        >
          <div style={optionCardHeaderStyle}>
            <div className="d-flex align-items-center justify-content-center">
              <img
                src={BANK_OPTION_ICON}
                alt="Manual Transfer"
                style={{ width: '46px', height: '46px' }}
              />
            </div>
            <div className="text-start">
              <div
                className="fw-semibold text-dark"
                style={{ fontSize: '15px' }}
              >
                {UserData?.isAccountAdded ? 'Edit' : 'Add'} Bank (Manual Transfer)
              </div>
            </div>
          </div>
          <div style={optionCardDescriptionStyle}>
            Receive money through Manual Bank Transfer
          </div>
        </div>

        {/* PayX bank accounts disabled — option card commented out
        <div
          style={optionCardStyle}
          onClick={handlePayXClick}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = '#F9FAFB')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = '#fff')
          }
        >
          <div style={optionCardHeaderStyle}>
            <div className="d-flex align-items-center justify-content-center">
              <img
                src={BANK_OPTION_ICON}
                alt="PayX Transfer"
                style={{ width: '46px', height: '46px' }}
              />
            </div>
            <div className="text-start">
              <div
                className="fw-semibold text-dark"
                style={{ fontSize: '15px' }}
              >
                {hasPlaidAccount ? 'Edit' : 'Add'} Bank (PayX)
              </div>
            </div>
          </div>
          <div style={optionCardDescriptionStyle}>
            Receive money through PayX
          </div>
        </div>
        */}
      </div>
    </RightSidebarModal>
  );
};

export default BankPayoutModal;
