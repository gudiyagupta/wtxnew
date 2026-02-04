import CloseIcon from '../../assets/Close.png';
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
            <h3 className={styles.title}>{title || 'KYB Verification'}</h3>
            <button
              type="button"
              className={styles.closeButton}
              onClick={handleClose}
              aria-label="Close"
            >
              X
            </button>
          </div>
          <div className={styles.titleDivider} />
          <div className={styles.illustration}>
            <img src={kycIllustration?.src} alt="KYB verification" />
          </div>
          {description && <p className={styles.subtitle}>{description}</p>}
          <div className={styles.actionRow}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleClose}
            >
              No
            </button>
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
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: '170px',
              width: '550px',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={handleClose}
              />
            </div>

            <>
              <p className="text-center mt-5">
                {textLine1}
                <br />
                {textLine2}
              </p>
            </>

            <div
              className="modal-body mb-9 mt-3"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-4 mb-2 w-25"
                  onClick={handleClose}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 mb-2 w-25"
                  onClick={handleAlert}
                >
                  {primaryLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertWarningModal;
