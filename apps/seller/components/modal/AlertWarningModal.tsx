import kycIllustration from '../../assets/auth/kycstart.png';

interface AlertModalProps {
  textLine1: string;
  textLine2?: string;
  handleAlert: () => void;
  handleClose: () => void;
  variant?: 'default' | 'kyc';
  title?: string;
  primaryCtaLabel?: string;
}

const ModalBody: React.FC<{
  title: string;
  textLine1: string;
  textLine2?: string;
  primaryLabel: string;
  handleAlert: () => void;
  handleClose: () => void;
}> = ({ title, textLine1, textLine2, primaryLabel, handleAlert, handleClose }) => (
  <div
    className="modal show d-block"
    style={{ background: '#00000080' }}
    role="dialog"
    aria-modal="true"
  >
    <div
      className="modal-dialog modal-dialog-centered seller-warning-modal-dialog seller-warning-modal-dialog-figma"
      role="document"
    >
      <div className="modal-content border-0 position-relative seller-warning-modal-content seller-warning-modal-content-figma">
        <div className="seller-warning-modal-header">
          <span className="seller-warning-modal-title">{title}</span>
          <button
            type="button"
            className="seller-warning-modal-close"
            onClick={handleClose}
            aria-label="Close"
          >
            X
          </button>
        </div>
        <div className="modal-body px-4 pb-4 pt-0">
          <div className="seller-warning-illustration">
            <img
              src={kycIllustration?.src ?? (kycIllustration as unknown as string)}
              alt="Onboarding illustration"
              style={{ width: '80%', height: '80%', objectFit: 'contain' }}
            />
          </div>
          {textLine1 && (
            <p className="seller-warning-body text-center mb-0">
              <span className="d-block">{textLine1}</span>
              {textLine2 && <span className="d-block">{textLine2}</span>}
            </p>
          )}
          <div className="seller-warning-action-row">
            <button
              type="button"
              className="seller-warning-secondary-button seller-warning-secondary-button-figma"
              onClick={handleClose}
            >
              No
            </button>
            <button
              type="button"
              className="seller-warning-primary-button seller-warning-primary-button-figma"
              onClick={handleAlert}
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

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
    return (
      <ModalBody
        title={title || 'Complete onboarding'}
        textLine1={textLine1}
        textLine2={textLine2}
        primaryLabel={primaryCtaLabel || 'Yes'}
        handleAlert={handleAlert}
        handleClose={handleClose}
      />
    );
  }

  return (
    <ModalBody
      title={title || 'Complete onboarding'}
      textLine1={textLine1}
      textLine2={textLine2}
      primaryLabel={primaryCtaLabel || 'Yes'}
      handleAlert={handleAlert}
      handleClose={handleClose}
    />
  );
};

export default AlertWarningModal;
