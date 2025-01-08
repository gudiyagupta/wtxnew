import { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { NFTCard } from '../nft-card/NftCard';

interface Props {
  formik: any;
  handleClose?: () => void;
  onSubmit?: () => void;
  unit?: any;
  quantity?: any;
  id?: any;
}

const AuctionModal = ({
  formik,
  handleClose,
  onSubmit,
  unit,
  quantity,
  id,
}: Props) => {
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [startingBid, setStartingBidPrice] = useState<number | ''>('');
  const [error, setError] = useState('');

  const handleEndTimeChange = (value: string) => {
    // Convert local time to UTC
    // const utcTime = new Date(value).toISOString();
    setEndTime(value);
    if (new Date(value) <= new Date(startTime)) {
      setError('End time cannot be earlier or equal than start time.');
    } else {
      setError('');
    }
  };

  const handleSave = () => {
    setError('');

    // Validate the inputs before proceeding
    if (!startTime || !endTime) {
      setError('All fields are required.');
      return;
    }

    if (new Date(endTime) < new Date(startTime)) {
      setError('End time cannot be earlier than start time.');
      return;
    }
    if (Number(startingBid) <= 0) {
      setError('Auction start price must be greater than 0.');
      return;
    }

    // If no validation errors, set the auction details
    formik.setFieldValue('auctionDetails', {
      startTime,
      endTime,
      startingBid: Number(startingBid),
    });

    formik.submitForm();
  };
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
                <NFTCard
                  size="small"
                  id={id}
                  name={formik.values.productName}
                  unit={unit}
                  quantity={quantity}
                />
                <div className="mt-10">
                  <p className="mb-1">
                    Product Name: <strong>{formik.values.productName}</strong>
                  </p>
                  <p>
                    Quantity:{' '}
                    <strong>
                      {quantity} {unit}
                    </strong>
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
                    value={
                      startTime
                      // ? new Date(startTime).toISOString().slice(0, 16)
                      // : ''
                    }
                    min={new Date().toISOString().slice(0, 16)}
                    onChange={(e) => {
                      const localTime = e.target.value;
                      // Convert local time to UTC
                      // const utcTime = new Date(localTime).toISOString();
                      setStartTime(localTime);
                    }}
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
                    value={
                      endTime
                      // ? new Date(endTime).toISOString().slice(0, 16)
                      // : ''
                    }
                    min={startTime}
                    onChange={(e) => handleEndTimeChange(e.target.value)}
                  />
                </div>
              </div>

              <div className="d-flex justify-content-between mb-4">
                <label className="fw-semibold">Auction Start Price:</label>
                <input
                  type="number"
                  className="form-control"
                  placeholder="$0.00"
                  value={startingBid}
                  onChange={(e) =>
                    setStartingBidPrice(
                      e.target.value ? Number(e.target.value) : ''
                    )
                  }
                />
              </div>
              {error && <p className="text-danger text-center">{error}</p>}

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
                  type="button"
                  onClick={handleSave}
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
