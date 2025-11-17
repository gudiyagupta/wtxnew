import React from 'react';

import RightSidebarModal from './RightSidebarModal';

interface ConfirmationModalProps {
  successHandler: () => void;
  title: string;
  subtitle?: string;
  btnName1: string;
  btnName2: string;
  onClose: () => void;
  loading?: boolean;
}

const ConfirmationModal = ({
  successHandler,
  title,
  subtitle,
  btnName1,
  btnName2,
  onClose,
  loading,
}: ConfirmationModalProps) => {
  return (
    <RightSidebarModal
      open
      onClose={onClose}
      title={title}
      description={subtitle}
    >
      <div className="d-flex flex-column gap-4">
        <div className="d-flex flex-column flex-sm-row gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={successHandler}
            className="btn-custom flex-fill bg-success text-white"
          >
            {!loading ? (
              btnName1
            ) : (
              <>
                <span
                  className="spinner-border spinner-border-sm loader-btn me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Loading...
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-custom flex-fill bg-danger text-white"
          >
            {btnName2}
          </button>
        </div>
      </div>
    </RightSidebarModal>
  );
};

export default ConfirmationModal;
