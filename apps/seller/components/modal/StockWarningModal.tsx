import CloseIcon from '../../assets/Close.png';

interface Props {
  show: boolean;
  message: string;
  onCancel: () => void;
  onProceed: () => void;
  isLoading?: boolean;
}

const StockWarningModal = ({
  show,
  message,
  onCancel,
  onProceed,
  isLoading = false,
}: Props) => {
  if (!show) return null;

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="stockWarningModal"
        role="dialog"
        aria-labelledby="stockWarningModalTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div className="modal-content position-relative p-4">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onCancel}
              />
            </div>
            <div className="gap-2">
              <div className="text-center mb-3">
                <i className="fa fa-exclamation-triangle" style={{ 
                  fontSize: '48px', 
                  color: '#ffc107',
                  marginBottom: '10px'
                }}></i>
              </div>
              <h2 className="text-center header-main-success-1">
                Stock Warning
              </h2>
              <h4 className="text-center header-main-success-2 mt-3 fw-semibold">
                {message}
              </h4>
              <div className="d-grid gap-2 mt-4">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary flex-fill"
                    onClick={onCancel}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-dark flex-fill"
                    onClick={onProceed}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Proceeding...
                      </>
                    ) : (
                      'Proceed'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockWarningModal;
