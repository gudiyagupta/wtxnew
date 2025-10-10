// custom
import { ModalHeader, NoDataFound } from 'apps/seller/components';
import { formatDate } from 'apps/seller/utils';

// type for tracker-list data
type trackerData = {
  battery?: string | null;
  humidity?: string | null;
  lastUpdatedAt?: string | null;
  name?: string | null;
  temperature?: string | null;
  trackerId?: string | null;
};

// modal props
interface Props {
  handleClose: () => void;
  trackerList: trackerData[];
  orderId: string;
  order: any;
}

const AssignedTrackerModal: React.FC<Props> = ({
  handleClose,
  trackerList,
  orderId = '',
  order,
}) => {
  const isDisabled =
    order?.orderStatus === 'OPEN' ||
    order?.orderStatus === 'READY_FOR_PICKUP_SELLER' ||
    order?.orderStatus === 'PAYMENT_INITIATED' ||
    order?.orderStatus === 'PAYMENT_FAILED' ||
    order?.orderStatus === 'ON_HOLD' ||
    order?.orderStatus === 'PROCESS';
  return (
    <>
      <div
        className="modal show d-block"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative ">
            {/* title */}
            <ModalHeader
              title="Assigned Tracker Details"
              handleClose={handleClose}
            />

            {/* Track Live Location */}
           {!isDisabled && <div className="d-flex justify-content-end mt-5 px-8">
              <button
                className="btn btn-outline-dark sub_button pb-2 mb-2 "
                onClick={() => {
                  handleClose();
                  window.location.href = `/app/order/track-order/${orderId}`;
                }}
              >
                Track Live Location
              </button>
            </div>}

            {/* Tracker List */}
            <div className="modal-body custom-scrollbar overflow-auto px-8">
              {trackerList && trackerList?.length > 0 ? (
                trackerList?.map((tracker: trackerData, index: number) => (
                  <div
                    key={index}
                    className="border rounded p-3 mb-6 mb-6"
                    style={{ background: '#f9f9f9' }}
                  >
                    <p>
                      <strong>Name:</strong> {tracker?.name || 'N/A'}
                    </p>
                    <p>
                      <strong>Tracker ID:</strong> {tracker?.trackerId || 'N/A'}
                    </p>
                    <p>
                      <strong>Last Updated:</strong>{' '}
                      {tracker?.lastUpdatedAt
                        ? formatDate(tracker?.lastUpdatedAt)
                        : 'N/A'}
                    </p>
                    <p>
                      <strong>Temperature:</strong>{' '}
                      {tracker?.temperature || 'N/A'}
                    </p>
                    <p>
                      <strong>Humidity:</strong> {tracker?.humidity || 'N/A'}
                    </p>
                    <p>
                      <strong>Battery:</strong> {tracker?.battery || 'N/A'}
                    </p>
                  </div>
                ))
              ) : (
                <NoDataFound text="Tracker Data" />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssignedTrackerModal;
