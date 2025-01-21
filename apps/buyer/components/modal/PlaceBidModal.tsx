import { formatDate } from 'apps/buyer/utils/functions';
import { useState } from 'react';
import { bidValidationSchema } from 'apps/buyer/validations/bidValidation';
import * as Yup from 'yup';

interface Props {
  successHandler: (bidAmount: string) => void;
  handleClose?: () => void;
  currentBid: string;
  auctionEndDate: string;
  bidAmount?: any;
  setBidAmount?: any;
}

const PlaceBidModal = ({
  successHandler,
  handleClose,
  currentBid,
  auctionEndDate,
  bidAmount,
  setBidAmount,
}: Props) => {
  const [error, setError] = useState('');

  const handleBidChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length > 6) {
      setError('Please enter up to 6 digits only');
      return;
    }
    setBidAmount?.(value);
    setError(''); // Clear error on input change
  };

  const handleConfirmClick = async () => {
    try {
      // Validate bidAmount using Yup
      await bidValidationSchema(currentBid).validate(bidAmount);
      setError(''); // Clear error if validation passes
      successHandler(bidAmount!); // Proceed with successHandler
    } catch (err) {
      if (err instanceof Yup.ValidationError) {
        setError(err.message); // Set validation error message
      }
    }
  };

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
            <h2 className="text-center mb-4">Place Your Bid</h2>

            {/* Current Bid and Auction Date */}
            <div className="mx-auto">
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Current Highest Bid:</p>
                <p>${currentBid}</p>
              </div>
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Auction End Date:</p>
                <p>{formatDate(auctionEndDate)}</p>
              </div>

              {/* Bid Amount Input */}
              <div className="mb-4 d-flex justify-content-between">
                <label htmlFor="bidAmount" className="fw-bold ">
                  <span className="text-danger ">*</span>
                  Enter your Bid Amount:
                </label>
                <div className="flex flex-column w-50">
                  <input
                    id="bidAmount"
                    type="number"
                    className="form-control "
                    placeholder="$"
                    value={bidAmount}
                    onChange={handleBidChange}
                  />
                  {error && <p className="text-danger mt-2">{error}</p>}
                </div>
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
                  onClick={handleConfirmClick}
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
