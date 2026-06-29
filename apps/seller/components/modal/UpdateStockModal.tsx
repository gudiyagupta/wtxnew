import { X } from 'lucide-react';
import { formatUnit } from '@wtx/helper';
import CloseIcon from '../../assets/Close.png';
import styles from './UpdateStockModal.module.css';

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
    <div
      className="modal show d-block"
      style={{ background: '#00000080' }}
      id="updateStockModal"
      role="dialog"
      aria-labelledby="updateStockModalTitle"
      aria-hidden="true"
    >
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
          <div
            className="modal-content position-relative p-4"
            style={{
              borderRadius: '10px',
              minWidth: '405px',
              maxWidth:"fit-content",
              minHeight: '259px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
            }}
          >
              <div className='d-flex items-center gap-3 justify-between' style={{justifyContent:"space-between", width:"100%",  height:"fit-content"}}>
                <h4
                  id="updateStockModalTitle"
                  className="text-center fw-semibold"
                  style={{ color: '#3b3b3b', textAlign:"center" }}
                >
                  Update Stock - {product?.productName || "cabbage"}
                </h4>
                <X onClick={onClose} style={{cursor:"pointer"}}/>
              </div>

              <div className="d-flex justify-content-between align-items-center px-1">
                <span className="fw-medium" style={{ color: '#4a4a4a' }}>
                  Current Stock
                </span>
                <span className="fw-semibold" style={{ color: '#2f2f2f' }}>
                  {product?.availableStock } {formatUnit(product?.unitType)}
                </span>
              </div>

              <div className="position-relative">
                <input
                  type="number"
                  className="form-control py-2"
                  value={newStockQuantity || ''}
                  onChange={(e) =>
                    onStockQuantityChange(parseInt(e.target.value, 10) || 0)
                  }
                  min="0"
                  disabled={isLoading}
                  placeholder="Enter new stock quantity"
                  style={{
                    borderColor: '#e2e2e2',
                    borderRadius: '12px',
                    paddingRight: '70px',
                  }}
                />
                <span
                  className="position-absolute top-50 translate-middle-y"
                  style={{ right: '16px', color: '#9a9a9a' }}
                >
                  {formatUnit(product?.unitType)}
                </span>
              </div>

              <div className="d-flex justify-content-center gap-3 mt-2">
                <button
                  type="button"
                  className={`btn px-4 ${styles.modalButton}`}
                  onClick={onClose}
                  disabled={isLoading}
                  style={{
                    borderColor: '#d7d7d7',
                    color: '#3b3b3b',
                    backgroundColor: '#ffffff',
                    minWidth: '140px',
                    borderRadius: 8,
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn px-4 ${styles.modalButton}`}
                  onClick={onUpdate}
                  disabled={isLoading}
                  style={{
                    backgroundColor: '#163a59',
                    borderColor: '#163a59',
                    color: '#ffffff',
                    minWidth: '160px',
                    borderRadius: 8,
                  }}
                >
                  {isLoading ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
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
  );
};

export default UpdateStockModal;
