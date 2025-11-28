import React from 'react';
import { AlertTriangle } from 'lucide-react';

import RightSidebarModal from '../RightSidebarModal';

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
    <RightSidebarModal
      open
      onClose={onClose}
      title="Close Your World TradeX Account"
      description="Deleting your account will remove all data after the 14-day grace period."
    >
      <div className="d-flex flex-column gap-4">
        <div
          className="border border-danger text-danger bg-opacity-10 rounded-3 p-3"
          style={{ fontSize: '14px' }}
        >
          <strong className="text-danger d-flex align-items-center mb-2">
            <AlertTriangle size={18} className="text-danger me-2" />
            Warning
          </strong>
          <span>
            This action is irreversible. Your account and all associated data
            will be permanently deleted after a 14-day period. Your access will
            be immediately revoked.
          </span>
        </div>

        <div
          className="bg-light rounded-2 p-3"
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

        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-outline-secondary" onClick={onClose}>
            Cancel
          </button>

          <button
            onClick={onConfirmDelete}
            className="btn btn-danger"
            disabled={isloading}
          >
            {isloading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Loading...
              </>
            ) : (
              'Confirm Delete'
            )}
          </button>
        </div>
      </div>
    </RightSidebarModal>
  );
};

export default DeleteAccountModal;
