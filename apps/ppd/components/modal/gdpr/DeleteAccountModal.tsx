import React from 'react';
import { AlertTriangle } from 'lucide-react';
import CloseIcon from '../../../assets/Close.png';
import DeleteIcon from '../../../assets/deleteIcon.png';

interface Props {
  show: boolean;
  onClose: () => void;
  onConfirmDelete: () => void;
  isloading?: boolean;
}

const DeleteAccountModal: React.FC<Props> = ({
  show,
  onClose,
  onConfirmDelete,
  isloading,
}) => {
  if (!show) return null;

  return (
    <div
      className="modal show d-flex"
      style={{
        background: '#00000080',
        position: 'fixed',
        inset: 0,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog" role="document">
        <div className="modal-content p-4 position-relative rounded-3">
          {/* Close Button */}
          <img
            src={CloseIcon.src}
            alt="Close"
            className="position-absolute"
            style={{ top: 10, right: 10, cursor: 'pointer' }}
            onClick={onClose}
          />

          {/* Header */}
          <div className="text-center">
            <h5 className="fw-bold">Close Your World TradeX Account</h5>
            <div
              className="my-3 d-inline-flex align-items-center justify-content-center"
              style={{
                background: '#f44336',
                borderRadius: '50%',
                width: 64,
                height: 64,
              }}
            >
              <img
                src={DeleteIcon.src}
                alt="Delete account"
                width={28}
                height={28}
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            </div>
            <p className="text-muted mb-3">This action cannot be undone</p>
          </div>

          {/* Warning Box */}
          <div
            className="border border-danger text-danger bg-opacity-10 rounded-3 p-3 mb-3"
            style={{ fontSize: '14px' }}
          >
            <strong className="text-danger">
              <AlertTriangle size={16} className="text-danger me-1 mb-1" />
              Warning:
            </strong>{' '}
            This action is irreversible. Your account and all associated data
            will be permanently deleted after a 14-day period. Your access will
            be immediately revoked.
          </div>

          {/* Deletion Details */}
          <div
            className="bg-light rounded-2 p-3 mb-4"
            style={{ fontSize: '14px', color: '#4b4f56' }}
          >
            <p className="fw-semibold mb-2">What will be deleted:</p>
            <ul className="mb-0 ps-3">
              <li>Your profile and account information</li>
              <li>All messages and communications</li>
              <li>Order history and transaction records</li>
              <li>Preferences and settings</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="d-flex justify-content-end gap-2">
            <button
              className="btn btn-outline-secondary"
              style={{ borderRadius: "10px" }}
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              onClick={onConfirmDelete}
              className="btn btn-danger"
              style={{ borderRadius: 10 }}
              disabled={isloading}
            >
              {isloading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
              ></span>
              loading...
            </>
          ) : (
            'Delete Account'
          )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountModal;
