import React from 'react';
import { Download } from 'lucide-react';

import RightSidebarModal from '../RightSidebarModal';

interface Props {
  successHandler: () => void;
  requestHandler: () => void;
  handleClose?: () => void;
}

const ManageAccountModal = ({
  successHandler,
  requestHandler,
  handleClose,
}: Props) => {
  return (
    <RightSidebarModal
      open
      onClose={() => handleClose?.()}
      title="Manage Your Account"
      width={420}
    >
      <div className="d-flex flex-column gap-3">
        <p className="mb-0 " style={{ fontSize: '14px' }}>
          Control your account data and deletion preferences
        </p>
        <ul className=" small ps-3 mb-0" style={{ fontSize: '13px' }}>
          <li>Account deletion includes a 14-day grace period</li>
          <li>
            Data export includes profile, orders, and transaction history
          </li>
          <li>
            You can reactivate your account anytime during the grace period
          </li>
        </ul>
        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn-custom-radius btn btn-outline-secondary d-flex align-items-center"
            onClick={requestHandler}
          >
            <Download size={16} className="me-1" />
            Request for Data
          </button>
          <button
            className="btn-custom-radius btn btn-danger"
            onClick={successHandler}
          >
            Delete Your Account
          </button>
        </div>
      </div>
    </RightSidebarModal>
  );
};

export default ManageAccountModal;
