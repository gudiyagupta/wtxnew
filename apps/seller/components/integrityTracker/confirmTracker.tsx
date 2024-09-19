import React from 'react';
import CloseIcon from '../../assets/Close.png';

const ConfirmTracker = (props: any) => {
  const {onClose,productInfo, rfqDetails, handleConfirmPay} = props;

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

            <h5 className="text-center tracker-header mt-5"> Confirm Order</h5>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">PO ID {productInfo ? productInfo?.sellerPoId: "N/A"}</p>
                <p className="form-label-custom-1 ">
                  Total Number of Boxes:{' '}
                   {productInfo ? productInfo?.packageDimensions[0]?.boxCount : 'N/A'}
                </p>
              </div>

              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Number of Trackers</p>
                <p className="form-label-custom-1 ">{productInfo ? productInfo?.trackerData?.pallets : 'N/A'}</p>
              </div>
              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Amount ($)</p>
                <p className="form-label-custom-1 "> {productInfo ? productInfo?.trackerData?.trackerCost: "N/A"}</p>
              </div>

              <div className="d-flex justify-content-between align-items-center mt-4">
                <p className="form-label-custom-1 ">Delivery Address</p>

                <p className="form-label-custom-1 text-end">
                  {rfqDetails && rfqDetails?.farmLocation ? (
                      <>
                        {rfqDetails?.farmLocation?.addressLine1 &&
                          rfqDetails?.farmLocation?.addressLine1}
                        {rfqDetails?.farmLocation?.addressLine2 &&
                          `, ${rfqDetails?.farmLocation?.addressLine2}`}
                        {rfqDetails?.farmLocation?.city &&
                          `, ${rfqDetails?.farmLocation?.city}`}
                        {rfqDetails?.farmLocation?.state &&
                          `, ${rfqDetails?.farmLocation?.state}`}
                        {rfqDetails?.farmLocation?.country &&
                          `, ${rfqDetails?.farmLocation?.country}`}
                        {rfqDetails?.farmLocation?.zipCode &&
                          ` - ${rfqDetails?.farmLocation?.zipCode}`}
                      </>) : 'N/A'}
                </p>
              </div>

              <div
                className="w-100 d-flex gap-4 mt-6"
                style={{ justifyContent: 'center' }}
              >
                <button
                  className="btn-internal-5 mb-2 w-50"
                    onClick={() => {
                      handleConfirmPay();
                      onClose()
                    }}
                  disabled={!productInfo?.trackerData?.trackerCost}
                >
                  Confirm and Pay
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmTracker;
