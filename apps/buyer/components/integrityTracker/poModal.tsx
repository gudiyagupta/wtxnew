import React from 'react';
import CloseIcon from '../../assets/Close.png';

const PoModal = (props: any) => {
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
              height: '250px',
              width: '450px',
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

            <h5 className="text-center mt-5"> Connect Sub PO</h5>

            <div
              className="modal-body mb-9 mt-5"
              style={{ marginTop: '', padding: '0px 20px' }}
            >
              <div className="d-flex align-content-center gap-9">
                <div>
                  <h2 className="table-title1 p-0">Want to procure this ?</h2>
                </div>
                <div>
                  <button style={{ marginLeft: '16px' }}>Create New PO</button>
                </div>
              </div>
              <div className="d-flex align-content-center gap-4 mt-4">
                <div>
                  <h2 className="table-title1 p-0">Have confirmed the PO ?</h2>
                </div>
                <div>
                  <button style={{ marginLeft: '10px' }}>
                    Connect Existing
                  </button>
                </div>
              </div>
              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-5 mb-2 w-25"
                  onClick={() => {
                    onClose();
                  }}
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PoModal;
