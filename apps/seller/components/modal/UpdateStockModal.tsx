import CloseIcon from '../../assets/Close.png';

interface Product {
  id?: number;
  productName: string;
  categoryName?: string;
  availableStock: number;
  minOrderQuantity?: number;
  price?: number;
  alertType?: string;
  unitType: string;
}

interface Props {
  show: boolean;
  product: Product | null;
  newStockQuantity: number;
  onStockQuantityChange: (quantity: number) => void;
  onUpdate: () => void;
  onClose: () => void;
  isLoading?: boolean;
}

const UpdateStockModal = ({
  show,
  product,
  newStockQuantity,
  onStockQuantityChange,
  onUpdate,
  onClose,
  isLoading = false,
}: Props) => {
  if (!show || !product) return null;

  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="updateStockModal"
        role="dialog"
        aria-labelledby="updateStockModalTitle"
        aria-hidden="true"
      >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div className="modal-content position-relative p-4">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>
            <div className="gap-2">
              <h2 className="text-center header-main-success-1">
                Update Stock - {product.productName}
              </h2>
              <h4 className="text-center header-main-success-2 mt-3 fw-semibold">
                Current stock: {product.availableStock} {product.unitType}
              </h4>
              <div className="mt-4">
                <label className="form-label">New Stock Quantity</label>
                <div className="d-flex align-items-center">
                  <input
                    type="number"
                    className="form-control"
                    value={newStockQuantity || ''}
                    onChange={(e) => onStockQuantityChange(parseInt(e.target.value) || 0)}
                    min="0"
                    disabled={isLoading}
                    placeholder="Enter new stock quantity"
                    style={{ borderColor: '#28a745', borderWidth: '2px' }}
                  />
                  <span className="ms-2">{product.unitType}</span>
                </div>
              </div>
              <div className="d-grid gap-2 mt-4">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-secondary flex-fill"
                    onClick={onClose}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-success flex-fill"
                    onClick={onUpdate}
                    disabled={isLoading}
                    style={{ backgroundColor: '#28a745', borderColor: '#28a745' }}
                  >
                    {isLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Updating...
                      </>
                    ) : (
                      'Update Stock'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateStockModal;
