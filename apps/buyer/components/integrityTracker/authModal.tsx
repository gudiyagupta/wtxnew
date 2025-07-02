import React from 'react';
import CloseIcon from '../../assets/Close.png';

const AuthModal = (props: any) => {
  const { onClose } = props;
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: '170px',
              width: '400px',
            }}
          >
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>

            <p className="text-center mt-5">
              {' '}
              This action requires an account.
              <br />
              Please log in or sign up to proceed.
            </p>
            <div
              className="modal-body"
            >
              <div
                className="w-100 d-flex gap-4 "
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-4 w-25"
                  onClick={props.onClose}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 w-25"
                  onClick={() => {
                    window.location.href = '/login';
                    onClose();
                  }}
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
