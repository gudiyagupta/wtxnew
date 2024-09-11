import React from 'react';
import CloseIcon from '../../assets/Close.png';

const IntegrityTracker = (props: any) => {
  const { setFieldValue,onClose,setOpenTracker } = props;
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
              Are you sure about integrity
              <br />
              tracker requirement ?
            </h5>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div>
                <p className="form-label-custom me-2">
                  The Integrity Tracker is a feature that ensures the security
                  and accuracy of your shipment data. By opting in, you can:
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Monitor Changes</b>: Keep track of any modifications to
                  your shipment details in real-time.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Ensure Accuracy</b>: Verify that your data remains
                  consistent and unaltered from origin to destination.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Receive Alerts</b>: Get immediate notifications if any
                  unexpected changes occur, helping to prevent potential issues.
                </p>
                <p className="form-label-custom me-2 m-0">
                  <b>Maintain Records</b>: Access detailed logs for auditing and
                  compliance purposes.
                </p>
                <p className="form-label-custom me-2 mb-2 mt-2">
                  Opting in enhances the reliability of your shipment
                  information, providing peace of mind and safeguarding your
                  goods.
                </p>
                <p className="form-label-custom me-2">
                  <b>Note: </b> Opting for integrity tracker may result in
                  higher quotation amount
                </p>
              </div>
              <p
                className="text-center form-label-custom me-2 "
                style={{
                  fontSize: '16px',
                }}
              >
                {' '}
                <b>Do you want to add Integrity Tracker in your order?</b>
              </p>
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
                    setFieldValue('integrity_tracker', 'Yes');
                    setOpenTracker(false)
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
