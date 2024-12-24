import CloseIcon from '../../assets/Close.png';
import { useState } from 'react';

interface Props {
  formik: any; // Formik object from the parent component
  handleClose?: () => void;
  onSubmit?: () => void; // Trigger formik submission
  unit?: any;
  quantity?: any;
}

const ListDetaiModal = ({
  formik,
  handleClose,
  onSubmit,
  unit,
  quantity,
}: Props) => {
  const [price, setPrice] = useState(formik.values.price || '');

  const handleSave = () => {
    // Update price in formik values
    formik.setFieldValue('fixedPriceDetails', { price: Number(price) });

    // Submit the form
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
            <h2 className="text-center mb-4">Enter Listing Details</h2>

            {/* Product Details */}
            <div className="mx-auto">
              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Product Name</p>
                <p>{formik.values.productName || 'N/A'}</p>
              </div>

              <div className="d-flex justify-content-between">
                <p className="fw-bold mb-1">Qty</p>
                <p>
                  {quantity} {unit}
                </p>
              </div>

              {/* Price Input */}
              <div className="mb-4 d-flex justify-content-between">
                <label htmlFor="price" className="fw-bold mb-2">
                  Enter Price:
                </label>
                <input
                  id="price"
                  type="number"
                  className="form-control w-50"
                  placeholder="$"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              {/* Footer Buttons */}
              <div className="d-flex justify-content-between">
                <button
                  className="btn btn-secondary px-4 py-2"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary px-4 py-2"
                  type="submit"
                  onClick={handleSave} // Save price and submit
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

export default ListDetaiModal;
