import { formatDate } from 'apps/seller/utils/functions';
import CloseIcon from '../../assets/Close.png';

const DetailsModal = (props: any) => {
  const { title, onClose, rfqDetails } = props;
  // console.log("🎈RfqDetails",rfqDetails)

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
                    {rfqDetails?.sellerPoId
                      ? `#${rfqDetails?.sellerPoId}`
                      : 'N/A'}
                  </p>
                </div>

                {/* Tracker PO ID */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracker PO ID</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.sellerPoId
                      ? `#${rfqDetails?.sellerPoId}`
                      : 'N/A'}
                  </p>
                </div>

                {/* No. of Trackers */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">No. of Trackers</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.trackerData?.trackerRequired
                      ? rfqDetails?.trackerData?.trackerRequired
                      : 'N/A'}
                  </p>
                </div>

                {/* Amount ($) */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Amount ($)</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.trackerData?.trackerCost
                      ? rfqDetails?.trackerData?.trackerCost
                      : 'N/A'}
                  </p>
                </div>

                {/* Order Date */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Date</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.trackerData?.trackerOrderDate
                      ? formatDate(
                          rfqDetails?.trackerData?.trackerOrderDate,
                          'MM/DD/YYYY'
                        )
                      : 'N/A'}
                  </p>
                </div>

                {/* Order Status */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Order Status</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.trackerData?.trackerOrderStatus
                      ? rfqDetails?.trackerData?.trackerOrderStatus
                      : 'N/A'}
                  </p>
                </div>

                {/* Tracking Link */}
                <div className="d-flex justify-content-between align-items-center mt-4">
                  <p className="form-label-custom-1 ">Tracking Link</p>
                  <p className="form-label-custom-1 ">
                    {rfqDetails?.trackerData?.trackingLink
                      ? rfqDetails?.trackerData?.trackingLink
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
