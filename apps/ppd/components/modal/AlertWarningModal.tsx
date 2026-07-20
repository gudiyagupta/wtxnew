import Image from 'next/image';
import kycSymbol from '../../assets/kyc-symbol.jpg';

interface AlertModalProps {
  textLine1: string;
  textLine2?: string;
  handleAlert: () => void;
  handleClose: () => void;
  title?: string;
}

const AlertWarningModal: React.FC<AlertModalProps> = ({
  textLine1,
  textLine2,
  handleAlert,
  handleClose,
  title = 'Complete onboarding',
}) => {
  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-dialog modal-dialog-centered warning-modal-dialog warning-modal-dialog-figma"
        role="document"
      >
        <div className="modal-content border-0 shadow-lg position-relative warning-modal-content warning-modal-content-figma">
          <div className="warning-modal-header">
            <span className="warning-modal-title">{title}</span>
            <button
              type="button"
              className="warning-modal-close"
              onClick={handleClose}
              aria-label="Close"
            >
              X
            </button>
          </div>
          <div className="modal-body px-3 px-sm-4 pb-4 pt-3">
            <div className="warning-illustration">
              <Image
                src={kycSymbol}
                alt="Onboarding illustration"
                fill
                sizes="220px"
                priority
              />
            </div>
            {textLine1 && (
              <p className="warning-body text-center mb-0">
                <span className="d-block">{textLine1}</span>
                {textLine2 && <span className="d-block">{textLine2}</span>}
              </p>
            )}
            <div className="d-flex flex-row align-items-center justify-content-center gap-3 mt-4 warning-action-row">
              <button
                type="button"
                className=" w-100 px-4 warning-secondary-button warning-secondary-button-figma"
                onClick={handleClose}
              >
                No
              </button>
              <button
                type="button"
                className="w-100 px-4 warning-primary-button warning-primary-button-figma"
                onClick={handleAlert}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertWarningModal;
