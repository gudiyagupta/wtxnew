import React from 'react';
import BackArrowIcon from '../../assets/back_arrow_icon.png';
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
  alignItems: 'center',
  justifyContent: 'space-between',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
  overflow: 'hidden',
};

const headerStyle: React.CSSProperties = {
  width: '100%',
  padding: '18px 20px 16px',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  cursor: 'pointer',
  borderBottom: '1px solid #E0E0E0',
  minHeight: '52px',
  boxSizing: 'border-box',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontWeight: 600,
  fontSize: '18px',
  color: '#333',
  textAlign: 'center',
  width: '100%',
};

const illustrationWrapperStyle: React.CSSProperties = {
  width: '280px',
  height: '280px',
  borderRadius: '50%',
  border: '2px solid #E8F4F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '40px 0',
  backgroundColor: '#F7F7F7',
  overflow: 'hidden',
  position: 'relative',
};

const subtitleStyle: React.CSSProperties = {
  textAlign: 'center',
  fontSize: '16px',
  fontWeight: 400,
  color: '#555',
  marginBottom: '60px',
};

const KycCompleteModal: React.FC<KycCompleteModalProps> = ({ onClose }) => {
  return (
    <div style={backdropStyle} role="dialog" aria-modal="true">
      <div style={cardStyle}>
        <div style={headerStyle} onClick={onClose}>
          <img src={BackArrowIcon?.src} alt="Back" width={18} height={18} />
          <p style={titleStyle}>KYC Verification</p>
        </div>

        <div style={illustrationWrapperStyle}>
          <img
            src={kyxcomplete?.src}
            alt="KYC complete"
            style={{ width: '220px', height: '220px', objectFit: 'contain' }}
          />
        </div>

        <div style={subtitleStyle}>
          Congratulations! Your KYC verification is complete
        </div>
      </div>
    </div>
  );
};

export default KycCompleteModal;
