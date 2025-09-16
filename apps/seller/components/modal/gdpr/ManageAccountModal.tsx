import React from 'react';
import { Download } from 'lucide-react';
import CloseIcon from '../../../assets/Close.png';

interface Props {
  successHandler: () => void;
  requestHandler: () => void;
  handleClose?: () => void;
}

const manageAccountModal = ({
  successHandler,
  requestHandler,
  handleClose,
}: Props) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
        role="dialog"
        aria-labelledby="manageAccountModal"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative p-5 rounded-3">
            {handleClose && (
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={handleClose}
                />
              </div>
            )}

            <div>
              <h4 className="fw-bold">Manage Your Account</h4>
              <p className="text-muted mb-4" style={{ fontSize: '14px' }}>
                Control your account data and deletion preferences
              </p>
            </div>

            <div className="d-flex  flex-wrap gap-2 mb-4">
              <button className="btn btn-danger" onClick={successHandler}>
                Delete Your Account
              </button>
              <button
                className="btn btn-outline-secondary d-flex align-items-center"
                onClick={requestHandler}
              >
                <Download size={16} className="me-1" />
                Request for Data
              </button>
            </div>

            <ul
              className="text-muted small px-2 mb-0"
              style={{ fontSize: '13px' }}
            >
              <li>Account deletion includes a 14-day grace period</li>
              <li>
                Data export includes profile, orders, and transaction history
              </li>
              <li>
                You can reactivate your account anytime during the grace period
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default manageAccountModal;
