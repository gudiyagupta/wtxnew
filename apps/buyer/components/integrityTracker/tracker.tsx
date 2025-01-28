import React from 'react';
import CloseIcon from '../../assets/Close.png';

const IntegrityTracker = (props: any) => {
  const { setFieldValue, onClose, setOpenTracker } = props;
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
              height: '616px',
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
              {' '}
              Are you sure you want to continue
              <br />
              without an Integrity Tracker ?
            </h5>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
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
                  <b>Comprehensive Logs</b>:: Access detailed logs for auditing
                  and compliance.
                </p>
                <p className="form-label-custom me-2 mb-2 mt-2">
                  Opting in strengthens the protection of your shipment, giving
                  you full visibility into its journey.
                </p>
                <p className="form-label-custom me-2">
                  <b>Note: </b> Enabling the Integrity Tracker may increase your
                  quoted cost.
                </p>
              </div>
              {/* <p
                className="text-center form-label-custom me-2 "
                style={{
                  fontSize: '16px',
                }}
              >
                {' '}
                <b>Do you want to add Integrity Tracker in your order?</b>
              </p> */}
              <div
                className="w-100 d-flex gap-4 mt-4"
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
                    setFieldValue('integrity_tracker', 'Yes');
                    setOpenTracker(false);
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

export default IntegrityTracker;
