import { formatDate, getTrackerOrderStatus } from 'apps/seller/utils/functions';
import CloseIcon from '../../assets/Close.png';

const DetailsModal = (props: any) => {
  const { title, onClose, OrderData } = props;
  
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
                  onClick={onClose}
                />
              </div>

              <h5 className="text-center tracker-header mt-5">{title}</h5>
              <div
                className="modal-body mb-9 mt-6"
                style={{ marginTop: '', padding: '0px 30px' }}
              >
                {/* Parent PO ID */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Parent PO ID</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.sellerPoId
                      ? `#${OrderData?.sellerPoId}`
                      : 'N/A'}
                  </p>
                </div>

                {/* Tracker PO ID */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracker PO ID</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.sellerPoId
                      ? `#${OrderData?.sellerPoId}`
                      : 'N/A'}
                  </p>
                </div>

                {/* No. of Trackers */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">No. of Trackers</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.trackerData?.trackerRequired
                      ? OrderData?.trackerData?.trackerRequired
                      : 'N/A'}
                  </p>
                </div>

                {/* Amount ($) */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Amount ($)</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.trackerData?.trackerCost
                      ? OrderData?.trackerData?.trackerCost
                      : 'N/A'}
                  </p>
                </div>

                {/* Order Date */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Date</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.trackerData?.trackerOrderDate
                      ? formatDate(
                          OrderData?.trackerData?.trackerOrderDate,
                          'MM/DD/YYYY'
                        )
                      : 'N/A'}
                  </p>
                </div>

                {/* Order Status */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Status</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.trackerData?.trackerOrderStatus
                      ? getTrackerOrderStatus(OrderData?.trackerData?.trackerOrderStatus)
                      : 'N/A'}
                  </p>
                </div>

                {/* Tracking Link */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracking Link</p>
                  <p className="form-label-custom-1 ">
                    {OrderData?.trackerData?.trackingLink
                      ? OrderData?.trackerData?.trackingLink
                      : 'N/A'}
                  </p>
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
