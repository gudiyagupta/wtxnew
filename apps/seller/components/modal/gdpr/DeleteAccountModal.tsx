import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle } from 'lucide-react';
import CloseIcon from '../../../assets/Close.png';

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
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!show || !isMounted) return null;

  const modal = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(0, 0, 0, 0.65)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: '12px',
          padding: '32px',
          maxWidth: '500px',
          width: '90%',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <img
          src={CloseIcon.src}
          alt="Close"
          style={{ position: 'absolute', top: 10, right: 10, cursor: 'pointer' }}
          onClick={onClose}
        />

        {/* Header */}
        <div className="text-center">
          <AlertTriangle size={36} className="text-danger mb-2" />
          <h5 className="fw-bold">Close Your World TradeX Account</h5>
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
                loading...
              </>
            ) : (
              'Confirm Delete'
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
};

export default DeleteAccountModal;
