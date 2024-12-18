import CloseIcon from '../../assets/Close.png';
import { NFTCard } from '../nft-card/NftCard';

interface Props {
  successHandler: () => void;
  handleClose?: () => void;
}

const AuctionModal = ({ successHandler, handleClose }: Props) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        role="dialog"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content p-4 position-relative">
            {/* Close Button */}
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
            {/* Header */}
            <h2 className="text-center fw-bold mb-3">Enter Auction Details</h2>

            {/* Product Image & Info */}
            <div className="px-5">
              <div className="d-flex justify-content-between mb-4">
                <NFTCard size="small" />
                <div className="mt-10">
                  <p className="mb-1">
                    Product Name: <strong>Chocolate Chips</strong>
                  </p>
                  <p>
                    Quantity: <strong>5 Kgs</strong>
                  </p>
                </div>
              </div>

              {/* Form Inputs */}
              <div className="d-flex justify-content-between mb-3">
                <label className="fw-semibold">Bid Starts At:</label>
                <div className="input-group">
                  <input
                    type="datetime-local"
                    className="form-control w-25"
                    placeholder="MM/DD/YYYY hh:mm:ss"
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <label className="fw-semibold">Bid Ends At:</label>
                <div className="input-group">
                  <input
                    type="datetime-local"
                    className="form-control"
                    placeholder="MM/DD/YYYY hh:mm:ss"
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between mb-4">
                <label className="fw-semibold">Auction Start Price:</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="$0.00"
                />
              </div>

              {/* Footer Buttons */}
              <div className="d-flex justify-content-center gap-3">
                <button
                  className="btn btn-secondary px-4"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary px-4"
                  onClick={successHandler}
                >
                  List Order
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionModal;
