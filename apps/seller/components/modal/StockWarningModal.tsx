import styles from './StockWarningModal.module.css';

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
    <div
      className={styles.backdrop}
      id="stockWarningModal"
      role="alertdialog"
      aria-live="assertive"
      aria-labelledby="stockWarningTitle"
    >
      <div className={styles.toastContainer}>
        <div className={styles.toastCard}>
        <div className={styles.icon}>
          <i className="fa fa-exclamation-triangle" aria-hidden="true"></i>
        </div>
        <div className={styles.content}>
          <h3 id="stockWarningTitle" className={styles.title}>
            Stock Warning
          </h3>
          <p className={styles.message}>{message}</p>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.proceedButton}
            onClick={onProceed}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span
                  className={styles.spinner}
                  role="status"
                  aria-hidden="true"
                ></span>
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
  );
};

export default StockWarningModal;
