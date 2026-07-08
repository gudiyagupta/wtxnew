import React from 'react';

interface ProductLimitModalProps {
  message: string;
  onClose: () => void;
}

const ProductLimitModal: React.FC<ProductLimitModalProps> = ({ message, onClose }) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        zIndex: 1060,
      }}
      role="dialog"
      aria-labelledby="limitModalTitle"
      aria-modal="true"
    >
      <div
        style={{
          background: '#ffffff',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
          maxWidth: '480px',
          width: '100%',
          padding: '32px',
          textAlign: 'center',
        }}
      >
        <h3
          id="limitModalTitle"
          style={{
            fontSize: '20px',
            fontWeight: 700,
            color: '#1e293b',
            margin: '0 0 16px',
          }}
        >
          Product Listing Limit Reached
        </h3>
        <p
          style={{
            fontSize: '15px',
            color: '#475569',
            lineHeight: '1.6',
            margin: '0 0 24px',
          }}
        >
          {message}
        </p>
        <button
          type="button"
          onClick={onClose}
          style={{
            padding: '10px 36px',
            border: 'none',
            borderRadius: '8px',
            background: '#183b59',
            color: '#ffffff',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          OK
        </button>
      </div>
    </div>
  );
};

export default ProductLimitModal;
