import React from 'react';
import { CheckCircle, Mail } from 'lucide-react';

interface Props {
  show: boolean;
  handleClose: () => void;
}

const DataRequestModal: React.FC<Props> = ({ show, handleClose }) => {
  return (
    <div
      className={`modal fade ${show ? 'show d-block' : ''}`}
      tabIndex={-1}
      role="dialog"
      style={{ backgroundColor: show ? 'rgba(0,0,0,0.5)' : 'transparent' }}
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content text-center p-4">
          <div
            className="d-flex justify-content-center align-items-center mb-3"
            style={{
              width: 48,
              height: 48,
              backgroundColor: '#EAF8F0',
              borderRadius: '50%',
              margin: '0 auto',
            }}
          >
            <CheckCircle color="#2EBD85" size={28} />
          </div>
          <h5 className="fw-bold">Data Request Creation</h5>
          <p className="text-muted mb-4">You're almost done…</p>

          <p className="text-muted" style={{ fontSize: '0.95rem' }}>
            At World Trade X, safeguarding your data and privacy is one of our
            core commitments. To complete your request, we've sent a
            verification link to your registered email. Please click the link to
            confirm your request.
          </p>

          <div className="alert alert-warning text-start my-4 p-3">
            <strong>
              <Mail size={16} className="me-1" /> Important
            </strong>
            <br />
            <span style={{ fontSize: '0.9rem' }}>
              For your security, the link will remain active for 5 days only.
            </span>
          </div>

          <p className="text-muted" style={{ fontSize: '0.95rem' }}>
            You can still access much of your data anytime by logging in to your
            World Trade X account, where you can also manage and update your
            personal information.
          </p>

          <button
            type="button"
            className="btn btn-secondary mt-3 px-4"
            onClick={handleClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataRequestModal;
