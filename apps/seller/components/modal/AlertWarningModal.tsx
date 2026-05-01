import kycIllustration from '../../assets/auth/kycstart.png';
import styles from './AlertWarningModal.module.css';

interface AlertModalProps {
  textLine1: string;
  textLine2?: string;
  handleAlert: () => void;
  handleClose: () => void;
  variant?: 'default' | 'kyc';
  title?: string;
  primaryCtaLabel?: string;
}

const AlertWarningModal: React.FC<AlertModalProps> = ({
  textLine1,
  textLine2,
  handleAlert,
  handleClose,
  variant = 'default',
  title,
  primaryCtaLabel,
}) => {
  if (variant === 'kyc') {
    const description =
      textLine1 || textLine2 ? `${textLine1 || ''} ${textLine2 || ''}`.trim() : '';

    return (
      <div className={styles.backdrop} role="dialog" aria-modal="true">
        <div className={styles.card}>
          <div className={styles.headerRow}>
            <button
              type="button"
              className={styles.backButton}
              onClick={handleClose}
              aria-label="Go back"
            >
              &#8592;
            </button>
            <h3 className={styles.title}>{title || 'KYB Verification'}</h3>
          </div>
          <div className={styles.illustration}>
            <img src={kycIllustration?.src} alt="KYB verification" />
          </div>
          {description && <p className={styles.subtitle}>{description}</p>}
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={handleAlert}
            >
              {primaryCtaLabel || 'Start'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const primaryLabel = primaryCtaLabel || 'Yes';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '18px',
        zIndex: 1055,
      }}
      role="dialog"
      aria-labelledby="alertWarningTitle"
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          boxShadow: '0 8px 24px rgba(0,0,0,0.14)',
          maxWidth: '700px',
          width: '100%',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '24px',
          flexWrap: 'wrap',
        }}
      >
        {/* Text */}
        <div style={{ flex: '1 1 0', minWidth: 0 }}>
          <p
            id="alertWarningTitle"
            style={{ fontSize: '15px', color: '#1e293b', fontWeight: 500, margin: 0, lineHeight: '1.5' }}
          >
            {textLine1}
          </p>
          {textLine2 && (
            <p style={{ fontSize: '15px', color: '#1e293b', margin: '2px 0 0', lineHeight: '1.5' }}>
              {textLine2}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={handleClose}
            style={{
              padding: '9px 28px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              background: '#ffffff',
              color: '#475569',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            No
          </button>
          <button
            type="button"
            onClick={handleAlert}
            style={{
              padding: '9px 28px',
              border: 'none',
              borderRadius: '8px',
              background: '#183b59',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertWarningModal;
