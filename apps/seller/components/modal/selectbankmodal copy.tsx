import React from 'react';

const BANK_OPTION_ICON =
  'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lquteh2556.png';

const BankPayoutModal = ({
  onClose,
  UserData,
  setAddBankModal,
  setopenplaid,
}: any) => {
  const overlayStyle = {
    position: 'fixed' as const,
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    zIndex: 1050,
    display: 'flex',
    justifyContent: 'flex-end',
    fontFamily: 'Inter, sans-serif',
  };

  const panelStyle = {
    width: '567px',
    height: '960px',
    backgroundColor: '#fff',
    boxShadow: '-12px 0 32px rgba(63, 68, 80, 0.08)',
    display: 'flex',
    flexDirection: 'column' as const,
    // borderTopLeftRadius: '16px',
    borderBottomLeftRadius: '16px',
  };

  const headerStyle = {
    padding: '28px 32px 0 32px',
    borderBottom: '1px solid #E5E7EB',
  };

  const headerDescriptionStyle = {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #E5E7EB',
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
    <div style={overlayStyle}>
      <div style={panelStyle}>
        <div style={headerStyle}>
          <div className="d-flex justify-content-between align-items-start gap-2 pb-3">
            <div>
              <h5
                className="fw-semibold mb-1"
                style={{ fontSize: '18px', color: '#111827' }}
              >
                Bank Payouts
              </h5>
              <p className="mb-0" style={headerDescriptionStyle}>
                Select your preferred method and add bank details to receive your payouts.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              style={{
                border: 'none',
                background: 'transparent',
                padding: 0,
                cursor: 'pointer',
                lineHeight: 0,
              }}
              aria-label="Close bank payout modal"
            >
              <span style={{ fontSize: '20px', color: '#111827' }}>✕</span>
            </button>
          </div>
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
                  {UserData?.isAccountAdded ? 'Edit' : 'Add'} Bank (Manual
                  Transfer)
                </div>
              </div>
            </div>
            <div style={optionCardDescriptionStyle}>
              Receive money through Manual Bank Transfer
            </div>
          </div>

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
                  Add Bank (PayX)
                </div>
              </div>
            </div>
            <div style={optionCardDescriptionStyle}>
              Receive money through PayX
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankPayoutModal;
