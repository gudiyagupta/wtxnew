import React from 'react';
const SsoProfileModal = (props: any) => {
  const { onClose, handleAutofill } = props;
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


            <>
              <p className="text-center mt-5">
                You already have a World TradeX account. Would you like to use your existing details to
                speed up your onboarding on this platform?
              </p>
            </>

            <div
              className="modal-body "
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-4 mb-2 w-25"
                  onClick={() => {
                    onClose();

                  }}
                >
                  No
                </button>
                <button
                  className="btn-internal-5 mb-2 w-25"
                  onClick={() => {
                    handleAutofill()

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
