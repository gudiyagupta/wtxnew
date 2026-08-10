import React from 'react';
import kyxcomplete from '../../assets/auth/kyxcomplete.png';

interface KycCompleteModalProps {
  onClose: () => void;
}

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.55)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1100,
  padding: '16px', // helps on small screens
};

const cardStyle: React.CSSProperties = {
  width: '583px',
  maxWidth: '95vw',
  height: '600px',
  maxHeight: '90vh',
  borderRadius: '20px',
  backgroundColor: '#FFFFFF',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
  overflow: 'hidden',
};

const headerStyle: React.CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  position: 'relative',
  borderBottom: '1px solid #E0E0E0',
  minHeight: '52px',
  padding: '0 16px',
  boxSizing: 'border-box',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontWeight: 600,
  fontSize: '18px',
  color: '#333',
};

const closeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  right: '16px',
  top: '50%',
  transform: 'translateY(-50%)',
  width: '36px',
  height: '36px',
  borderRadius: '10px',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  fontSize: '18px',
  fontWeight: 700,
  lineHeight: 1,
  color: '#111',
};

const contentStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '24px 16px',
  boxSizing: 'border-box',
};

const subtitleStyle: React.CSSProperties = {
  textAlign: 'center',
  fontSize: '16px',
  fontWeight: 400,
  color: '#555',
  marginTop: '24px',
  marginBottom: '0',
  maxWidth: '420px',
  lineHeight: 1.4,
};

const outerRingStyle: React.CSSProperties = {
  border: '1px solid #F7F7F8',
  padding: '20px',
  borderRadius: '50%',
};

const innerRingStyle: React.CSSProperties = {
  border: '1px solid lightgray',
  padding: '10px',
  borderRadius: '50%',
};

const illustrationWrapperStyle: React.CSSProperties = {
  width: '241px',
  height: '241px',
  borderRadius: '50%',
  backgroundColor: 'white',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const footerStyle: React.CSSProperties = {
  padding: '20px',
  borderTop: '1px solid #F3F3F3',
  boxSizing: 'border-box',
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: '#1FC16B',
  padding: '16px 10px',
  width: '100%',
  borderRadius: '10px',
  color: 'white',
  textAlign: 'center',
  border: 'none',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: '16px',
};

const KycCompleteModal: React.FC<KycCompleteModalProps> = ({ onClose }) => {
  return (
    <div style={backdropStyle} role="dialog" aria-modal="true">
      <div style={cardStyle}>
        <div style={headerStyle}>
          <p style={titleStyle}>KYB Verification</p>

          <button
            type="button"
            onClick={onClose}
            style={closeBtnStyle}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div style={contentStyle}>
          <div style={outerRingStyle}>
            <div style={innerRingStyle}>
              <div style={illustrationWrapperStyle}>
                <img
                  src={kyxcomplete.src}
                  alt="KYB complete"
                  style={{
                    width: '132%',
                    height: '132%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
            </div>
          </div>

          <p style={subtitleStyle}>
            Congratulations! Your KYB verification is complete
          </p>
        </div>

        <div style={footerStyle}>
          <button style={buttonStyle} type="button" onClick={onClose}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default KycCompleteModal;
