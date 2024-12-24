import CloseIcon from '../../assets/Close.png';
import { useState } from 'react';

interface Props {
  successHandler: (bidAmount: string) => void;
  handleClose?: () => void;
  currentBid: string;
  auctionEndDate: string;
  bidAmount?:any;
  setBidAmount?:any;

}

const PlaceBidModal = ({
  successHandler,
  handleClose,
  currentBid,
  auctionEndDate,
  bidAmount,
  setBidAmount
}: Props) => {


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

            {/* Modal Header */}
            <h2 className="text-center mb-4">Place Your Bid</h2>

            {/* Current Bid and Auction Date */}
            <div className="mx-auto">
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Current Highest Bid:</p>
                <p>${currentBid}</p>
              </div>
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Auction End Date:</p>
                <p>{auctionEndDate}</p>
              </div>

              {/* Bid Amount Input */}
              <div className="mb-4 d-flex justify-content-between">
                <label htmlFor="bidAmount" className="fw-bold mb-2">
                  Enter your Bid Amount:
                </label>
                <input
                  id="bidAmount"
                  type="number"
                  className="form-control w-50"
                  placeholder="$"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                />
              </div>

              {/* Cancel and Confirm Buttons */}
              <div className="d-flex justify-content-between">
                <button
                  className="btn btn-secondary px-4 py-2"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary px-4 py-2"
                  onClick={() => successHandler(bidAmount)}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlaceBidModal;
