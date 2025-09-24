import React from 'react';
import CloseIcon from '../../assets/Close.png';

const IntegrityTracker = (props: any) => {
  const { onClose, handleAddIntegrity } = props;
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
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
            className="modal-content position-relative w-100"
            style={{ maxWidth: '480px' }} // limit width on desktop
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

            <h5 className="text-center tracker-header mt-4">
              Are you sure you want to continue
              <br />
              without an Integrity Tracker ?
            </h5>

            <div className="modal-body mb-4 mt-3 px-3">
              <div>
                <p className="form-label-custom me-2">
                  The Integrity Tracker is a World TradeX temperature and
                  location sensor that provides real-time data on your shipment.
                  By enabling this feature, you can:
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Real-Time Monitoring</b>: Track temperature and location
                  changes instantly.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Data Accuracy</b>: Ensure your shipment data stays
                  consistent from origin to destination.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Instant Alerts</b>: Receive notifications for any
                  unexpected changes to prevent potential issues.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Comprehensive Logs</b>: Access detailed logs for auditing
                  and compliance.
                </p>
                <p className="form-label-custom me-2 mb-2 mt-2">
                  Opting in strengthens the protection of your shipment, giving
                  you full visibility into its journey.
                </p>
              </div>

              {/* Buttons - responsive */}
              <div className="d-flex justify-content-center gap-3 flex-column flex-sm-row mt-3">
                <button
                  className="btn-internal-4 mb-2 w-100 w-sm-25"
                  onClick={onClose}
                >
                  Yes
                </button>
                <button
                  className="btn-internal-5 mb-2 w-100 w-sm-25"
                  onClick={() => {
                    handleAddIntegrity();
                    onClose();
                  }}
                >
                  No
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrityTracker;
