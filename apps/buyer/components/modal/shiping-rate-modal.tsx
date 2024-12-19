import CloseIcon from '../../assets/Close.png';

interface Props {
  handleClose?: () => void;
}

const ShippingRatesModal = ({ handleClose }: Props) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative p-4">
            {handleClose && (
              <div
                className="position-absolute"
                style={{ right: '10px', top: '10px' }}
              >
                <img
                  src={CloseIcon.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={handleClose}
                />
              </div>
            )}

            <h2 className="text-center mb-4">View Shipment Rates</h2>

            <div className="mx-auto">
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Insurance Cost</p>
                <p>20 $</p>
              </div>

              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Shipping Cost</p>
                <p>10 $</p>
              </div>
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Other Cost</p>
                <p>15 $</p>
              </div>
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Total Cost</p>
                <p>45 $</p>
              </div>

              {/* <div className="d-flex justify-content-center">
                <button
                  className="btn btn-secondary px-4 py-2"
                  onClick={handleClose}
                >
                  Cancel
                </button>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingRatesModal;
