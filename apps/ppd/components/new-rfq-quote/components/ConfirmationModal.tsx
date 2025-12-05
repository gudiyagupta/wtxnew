import React from 'react';

interface ConfirmationModalProps {
  title: string;
  subtitle: string;
  onConfirm: () => void;
  onClose: () => void;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
  title, 
  subtitle, 
  onConfirm, 
  onClose 
}) => (
  <div 
    className="modal show d-block" 
    style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}
  >
    <div className="modal-dialog modal-dialog-centered">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">{title}</h5>
          <button 
            type="button" 
            className="btn-close" 
            onClick={onClose}
            aria-label="Close"
          ></button>
        </div>
        <div className="modal-body">
          <p>{subtitle}</p>
        </div>
        <div className="modal-footer">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onClose}
          >
            Cancel
          </button>
          <button 
            type="button" 
            className="btn btn-danger" 
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default ConfirmationModal;
