import React from 'react';
const BankPayoutModal = ({ onClose ,UserData,setAddBankModal,      setopenplaid}: any) => {
  return (
    <div
      className="modal show d-block"
      style={{
        backgroundColor: 'rgba(0,0,0,0.5)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div className="modal-dialog modal-dialog-centered p-4" role="document">
        <div
          className="modal-content p-4 border-0 shadow-sm"
          style={{
            borderRadius: '12px',
            width: '420px',
            margin: 'auto',
          }}
        >
          {/* Close Icon */}
          <div
            className="position-absolute"
            style={{
              right: '16px',
              top: '12px',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#555',
            }}
            onClick={onClose}
          >
            ✕
          </div>

          {/* Modal Header */}
          <div className="text-center">
            <h5
              className="fw-semibold mb-2"
              style={{ fontSize: '20px', color: '#111' }}
            >
              Bank Payouts
            </h5>
            <p
              className="text-dark mb-4"
              style={{ fontSize: '14px', lineHeight: '1.4' }}
            >
              Select your preferred method and add bank details to receive your
              payouts.
            </p>
          </div>

          {/* Bank Options */}
          <div className="d-flex flex-column gap-3 p-2">
            {/* Option 1 */}
            <div
              className="d-flex align-items-center p-3 border rounded-3"
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                borderColor: '#e0e0e0',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = '#f8f9fa')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = 'white')
              }
              onClick={()=>{
                setAddBankModal(true)
                onClose()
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
                 {UserData?.isAccountAdded?"Edit":"Add"} Bank (Manual Transfer)
                </div>
                <small className="text-muted">
                  Receive money through Manual Bank Transfer
                </small>
              </div>
            </div>

            {/* Option 2 */}
            <div
              className="d-flex align-items-center p-3 border rounded-3"
              style={{
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                borderColor: '#e0e0e0',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = '#f8f9fa')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = 'white')
              }
               onClick={()=>{
               setopenplaid(true)
                onClose()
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
                  Add Bank (PayX)
                </div>
                <small className="text-muted">Receive money through PayX</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BankPayoutModal;
