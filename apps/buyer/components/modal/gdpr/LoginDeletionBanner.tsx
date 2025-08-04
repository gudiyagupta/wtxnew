import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  deletionDate: string; // e.g., "August 1, 2025"
  onReactivate: () => void;
  isloading?: boolean;
}

const LoginDeletionBanner: React.FC<Props> = ({
  deletionDate,
  onReactivate,
  isloading,
}) => {
  return (
    <div className="d-flex flex-column align-items-center text-center p-4">
      <h5 className="fw-bold">Login Deletion Banner</h5>
      <p className="text-muted mb-4">
        Banner shown to users during the 14-day deletion grace period
      </p>

      <div
        className="d-flex align-items-start border border-warning bg-danger bg-opacity-20 rounded-2 p-3 mb-3"
        style={{ maxWidth: 480 }}
      >
        <AlertTriangle size={18} className="text-white me-2 mt-1" />
        <p className="mb-0 text-start text-white" style={{ fontSize: '14px' }}>
          Your account is currently in deletion mode. It will be permanently
          deleted on <strong>{deletionDate}</strong>.
        </p>
      </div>

      <p className="text-muted mb-3" style={{ fontSize: '14px' }}>
        Click below to cancel deletion and restore full access to your account.
      </p>

      <button
        type="button"
        onClick={onReactivate}
        className="btn-internal-5 w-25"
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
          <>
            <RotateCcw size={16} className="me-1 mb-1" />
            Reactivate Account
          </>
        )}
      </button>
    </div>
  );
};

export default LoginDeletionBanner;
