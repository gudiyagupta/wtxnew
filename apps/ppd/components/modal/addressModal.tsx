import React from 'react';
import { useMutation } from '@apollo/client';
import BackArrowIcon from '../../assets/back_arrow_icon.png';
import kycIllustration from '../../assets/auth/kycstart.png';
import { handleRequestKyc } from 'apps/ppd/utils';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';

const modalBackdropStyle: React.CSSProperties = {
  backgroundColor: 'rgba(0, 0, 0, 0.55)',
};

const modalCardStyle: React.CSSProperties = {
  borderRadius: '30px',
  padding: '12px 18px 32px',
  maxWidth: '520px',
  width: '100%',
  border: 'none',
  boxShadow: '0 24px 50px rgba(15, 23, 42, 0.18)',
  backgroundColor: '#ffffff',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 0 12px',
  marginBottom: '16px',
  minHeight: '52px',
  backgroundColor: '#ffffff',
  borderBottom: '1px solid #f2f4f7',
  width: '100%',
};

const backButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  padding: 0,
};

const titleStyle: React.CSSProperties = {
  fontSize: '16px',
  fontWeight: 700,
  margin: 0,
  flex: 1,
  textAlign: 'center',
  color: '#1f2933',
  lineHeight: '24px',
  opacity: 1,
};

const illustrationWrapperStyle: React.CSSProperties = {
  position: 'relative',
  width: '240px',
  height: '240px',
  margin: '14px auto 10px',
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
  margin: '18px 0 12px',
  fontSize: '14px',
};

const startButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  backgroundColor: '#16a34a',
  color: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  fontWeight: 600,
  fontSize: '15px',
  cursor: 'pointer',
};

const spacerStyle: React.CSSProperties = { width: '36px' };

const AddressModal = (props: any) => {
  const [RequestKYC, { loading }] = useMutation(REQUEST_KYC);
  const { onClose } = props;
  const headingText =
    typeof props?.title === 'string' && props.title.trim().length > 0
      ? props.title
      : 'KYC Verification';

  return (
    <div>
      <div
        className="modal show d-block"
        style={modalBackdropStyle}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative" style={modalCardStyle}>
            <div style={{ ...headerStyle, borderBottom: '1px solid #f2f4f7', paddingBottom: '8px' }}>
              <button style={backButtonStyle} onClick={onClose} aria-label="Go back">
                <img src={BackArrowIcon?.src} alt="back" width={18} height={18} />
              </button>
              <h5 style={titleStyle}>{headingText}</h5>
              <div style={spacerStyle} />
            </div>

            <div style={illustrationWrapperStyle}>
              <div style={ringStyle} />
              <div style={innerRingStyle} />
              <div style={illustrationCircleStyle}>
                <img
                  src={kycIllustration?.src}
                  alt="KYC verification"
                  style={{ width: '140px', height: '140px', objectFit: 'contain' }}
                />
              </div>
            </div>

            <p style={subtitleStyle}>
              KYC verification is required to activate your profile.
            </p>

            <button
              style={startButtonStyle}
              disabled={loading}
              onClick={() => {
                handleRequestKyc(RequestKYC);
                onClose();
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
