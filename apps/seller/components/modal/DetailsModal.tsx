import CloseIcon from '../../assets/Close.png';

const DetailsModal = (props: any) => {
  return (
    <>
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
                height: '390px',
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

              <h5 className="text-center tracker-header mt-5">
                {props?.title}
              </h5>
              <div
                className="modal-body mb-9 mt-6"
                style={{ marginTop: '', padding: '0px 30px' }}
              >
                {/* Parent PO ID */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Parent PO ID</p>
                  <p className="form-label-custom-1 ">#xxx</p>
                </div>

                {/* Tracker PO ID */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracker PO ID</p>
                  <p className="form-label-custom-1 ">#xxx</p>
                </div>

                {/* No. of Trackers */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">No. of Trackers</p>
                  <p className="form-label-custom-1 ">5</p>
                </div>

                {/* Amount ($) */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Amount ($)</p>
                  <p className="form-label-custom-1 ">100.00</p>
                </div>

                {/* Order Date */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Date</p>
                  <p className="form-label-custom-1 ">09/03/2024</p>
                </div>

                {/* Order Status */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Status</p>
                  <p className="form-label-custom-1 ">Pending</p>
                </div>

                {/* Tracking Link */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracking Link</p>
                  <p className="form-label-custom-1 ">N/A</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DetailsModal;
