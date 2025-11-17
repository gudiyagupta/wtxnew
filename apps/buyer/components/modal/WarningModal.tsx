interface AlertModalProps {
  textLine1: string;
  textLine2?: string;
  handleAlert: () => void;
  handleClose: () => void;
}

const WarningModal: React.FC<AlertModalProps> = ({
  textLine1,
  textLine2,
  handleAlert,
  handleClose,
}) => {
  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="modal-dialog modal-dialog-centered warning-modal-dialog"
        role="document"
      >
        <div className="modal-content border-0 shadow-lg rounded-4 py-4 px-3 px-sm-4 position-relative warning-modal-content">
          <div className="modal-body px-2 px-sm-3 px-md-4">
            {textLine1 && (
              <p className="fw-semibold text-center mb-2 warning-title">
                {textLine1}
              </p>
            )}

            {textLine2 && (
              <p className="fw-semibold text-center mb-2 warning-title">
                {textLine2}
              </p>
            )}
            <div className="d-flex flex-rowflex-sm-column align-items-center justify-content-center gap-3 mt-4">
              <button
                type="button"
                className="btn w-100 px-4 warning-secondary-button"
                onClick={handleClose}
              >
                No
              </button>
              <button
                type="button"
                className="btn w-100 px-4 warning-primary-button"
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

export default WarningModal;
