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
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative"
            style={{
              height: '170px',
              width: '550px',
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
               Before raising any Request for Quotation (RFQ). View seller detail 
              <br />
              and Reviews. You must be Logged In.To login, please click yes.
            </p>
            <div
              className="modal-body mb-9 mt-3"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-4 mb-2 w-25"
                  onClick={props.onClose}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 mb-2 w-25"
                  onClick={() => {
                    window.location.href="/login"
                    onClose();
                  }}
                >
                  yes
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
