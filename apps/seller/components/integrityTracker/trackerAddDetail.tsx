import React from 'react';
import CloseIcon from '../../assets/Close.png';

const AddIntegrityTracker = (props: any) => {
  const { onClose, setOpenTracker } = props;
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
              height: '600px',
              width: '480px',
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

            <h5 className="text-center tracker-header mt-5"> Add details</h5>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">PO ID #xxx</p>
                <p className="form-label-custom-1 ">
                  Total Number of Boxes: 10
                </p>
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Number of Pallets</p>
                <input type="number" className="input-tracker-box" />
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Boxes/Pallets</p>
                <input type="number" className="input-tracker-box" />
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Tracker/Pallets</p>
                <input type="number" className="input-tracker-box" />
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Trackers Required</p>
                <input type="number" className="input-tracker-box" />
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Price per Pallet ($)</p>
                <p className="form-label-custom-1 ">20.00</p>
              </div>
              <hr />
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Total Amount ($)</p>
                <p className="form-label-custom-1 ">100.00</p>
              </div>

              <div
                className="w-100 d-flex gap-4 mt-3"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-5 mb-2 w-50"
                  onClick={() => {
                    setOpenTracker(true);
                    onClose();
                  }}
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddIntegrityTracker;
