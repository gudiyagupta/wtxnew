import React from 'react';
const SsoProfileModal = (props: any) => {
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
              height: '210px',
              width: '550px',
            }}
          >
            {/* <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div> */}

            <>
              <p className="text-center mt-5">
                {' '}
                We found an existing account with the same credentials on
                <br />
                WorldTradeX. Would you like us to use your existing
                <br />
                information to help you set up your profile on this platform?.
              </p>
            </>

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
                  onClick={() => {
                    props.onClose;
                    window.location.href = '/onboarding';
                  }}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 mb-2 w-25"
                  onClick={() => {
                    onClose();
                    window.location.href = '/onboarding';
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

export default SsoProfileModal;
