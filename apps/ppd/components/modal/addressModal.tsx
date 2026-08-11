import React from 'react';
import { useMutation } from '@apollo/client';
import kycIllustration from '../../assets/auth/kycstart.png';
import { handleRequestKyc } from 'apps/ppd/utils';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.55)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1050, // above most content
  padding: '16px',
};

const dialogStyle: React.CSSProperties = {
  width: '390px',
  height: '482px',
};

const cardStyle: React.CSSProperties = {
  width: '390px',
  height: '482px',
  backgroundColor: '#ffffff',
  borderRadius: '16px',
  border: 'none',
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
};

const headerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '14px 16px',
  borderBottom: '1px solid #f2f4f7',
  flex: '0 0 auto',
};

const titleStyle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: 700,
  margin: 0,
  color: '#1f2933',
  lineHeight: '24px',
};

const closeBtnStyle: React.CSSProperties = {
  position: 'absolute',
  right: '10px',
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

const bodyStyle: React.CSSProperties = {
  padding: '14px 18px 18px',
  display: 'flex',
  flexDirection: 'column',
  flex: '1 1 auto',
};

const illustrationWrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: '220px',
  height: '220px',
  margin: '8px auto 10px',
  flex: '0 0 auto',
};

const ringStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  borderRadius: '50%',
  border: '1px solid #e5e7eb',
};

const innerRingStyle: React.CSSProperties = {
  position: 'absolute',
  top: '10px',
  left: '10px',
  right: '10px',
  bottom: '10px',
  borderRadius: '50%',
  border: '1px solid #f2f4f7',
};

const illustrationCircleStyle: React.CSSProperties = {
  position: 'absolute',
  top: '22px',
  left: '22px',
  right: '22px',
  bottom: '22px',
  borderRadius: '50%',
  background: '#f9fafb',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflow: 'hidden',
};

const subtitleStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#5b6475',
  margin: 'auto 0px',
  fontSize: '14px',
  lineHeight: '20px',
  flex: '0 0 auto',
  maxWidth:"80%",
};

const startButtonStyle: React.CSSProperties = {
  marginTop: 'auto',
  width: '100%',
  padding: '12px 16px',
  backgroundColor: '#1FC16B',
  color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '15px',
  cursor: 'pointer',
};

const AddressModal = (props: any) => {
  const [requestKYC, { loading }] = useMutation(REQUEST_KYC);
  const { onClose } = props;

  const headingText =
    typeof props?.title === 'string' && props.title.trim().length > 0
      ? props.title
      : 'KYB Verification';

  // Works for both Next (object with .src) and Vite/CRA (string)
  const imageSrc =
    typeof kycIllustration === 'string'
      ? kycIllustration
      : (kycIllustration as any)?.src;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // close only if clicking the backdrop, not the card
    if (e.target === e.currentTarget) onClose?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="kyc-modal-title"
      style={backdropStyle}
      onClick={handleBackdropClick}
    >
      <div style={dialogStyle}>
        <div style={cardStyle}>
          <div style={headerStyle}>
            <h5 id="kyc-modal-title" style={titleStyle}>
              {headingText}
            </h5>

            <button
              type="button"
              onClick={onClose}
              style={closeBtnStyle}
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <div style={bodyStyle}>
            <div style={illustrationWrapperStyle}>
              <div style={ringStyle} />
              <div style={innerRingStyle} />
              <div style={illustrationCircleStyle}>
                <img
                  src={imageSrc}
                  alt="KYC verification"
                  style={{ width: '140px', height: '140px', objectFit: 'contain' }}
                />
              </div>
            </div>

            <div style={{display:"flex", justifyContent:"center"}}>
                          <p style={subtitleStyle}>
              KYB verification is required to activate your profile.
            </p>
            </div>


            <button
              style={{ ...startButtonStyle, opacity: loading ? 0.8 : 1 }}
              disabled={loading}
              onClick={() => {
                handleRequestKyc(requestKYC);
                onClose?.();
              }}
            >
              {loading ? 'Starting...' : 'Start'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddressModal;
