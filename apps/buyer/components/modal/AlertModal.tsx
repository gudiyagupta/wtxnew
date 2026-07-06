import { useState } from 'react';
import { X } from 'lucide-react';

interface Props {
  successHandler: () => void;
  title: any;
  subtitle?: any;
  note?: any;
  btnName: any;
  handleClose?: () => void;
  image?: string;
}

const AlertModal = ({
  successHandler,
  title = '',
  subtitle = '',
  btnName = '',
  note = '',
  handleClose,
  image,
}: Props) => {
  const [isVisible, setIsVisible] = useState(true);

  const handleCloseModal = () => {
    setIsVisible(false);
    handleClose?.();
  };

  if (!isVisible) return null;

  // Compact modal (no image) — matches the "Add Bank Account" UI design
  if (!image) {
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999999,
        }}
      >
        <div
          style={{
            width: '420px',
            borderRadius: '12px',
            backgroundColor: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 4px 24px rgba(0, 0, 0, 0.15)',
            padding: '32px 28px 28px',
            position: 'relative',
          }}
        >
          {/* X close button */}
          <button
            onClick={handleCloseModal}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#333',
            }}
            aria-label="Close"
          >
            <X size={20} />
          </button>

          {/* Title */}
          <h2
            style={{
              margin: '0 0 12px',
              fontWeight: '700',
              fontSize: '20px',
              color: '#1a1a1a',
              textAlign: 'center',
              lineHeight: '1.3',
            }}
          >
            {title}
          </h2>

          {/* Subtitle */}
          {subtitle && (
            <p
              style={{
                margin: '0 0 28px',
                fontSize: '14px',
                fontWeight: '400',
                color: '#555',
                textAlign: 'center',
                lineHeight: '1.5',
              }}
            >
              {subtitle}
            </p>
          )}

          {note && (
            <p
              style={{
                margin: '0 0 28px',
                fontSize: '14px',
                color: '#555',
                textAlign: 'center',
              }}
            >
              {note}
            </p>
          )}

          {/* Action button */}
          {btnName && (
            <button
              type="submit"
              onClick={successHandler}
              style={{
                width: '100%',
                padding: '14px 24px',
                backgroundColor: '#1C2B4A',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
              }}
            >
              {btnName}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Full-size modal with image (e.g. KYC)
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999999,
      }}
    >
      <div
        style={{
          width: '583px',
          height: '600px',
          borderRadius: '20px',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        {handleClose ? (
          <div
            style={{
              width: '100%',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              borderBottom: '1px solid #E0E0E0',
              position: 'relative',
            }}
          >
            <p
              style={{
                margin: 0,
                fontWeight: '600',
                fontSize: '18px',
                color: '#333',
                textAlign: 'center',
                width: '100%',
                position: 'absolute',
                left: 0,
              }}
            >
              {title}
            </p>
            <button
              onClick={handleCloseModal}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                color: '#333',
              }}
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>
        ) : (
          <div
            style={{
              width: '100%',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              borderBottom: '1px solid #E0E0E0',
            }}
          >
            <p
              style={{
                margin: 0,
                fontWeight: '600',
                fontSize: '18px',
                color: '#333',
                textAlign: 'center',
                width: '100%',
              }}
            >
              {title}
            </p>
          </div>
        )}

        <div
          style={{
            width: '280px',
            height: '280px',
            borderRadius: '50%',
            border: '2px solid #E8F4F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '40px 0',
            backgroundColor: '#F0F0F0',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <img
            src={image}
            alt="modal-illustration"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </div>

        {subtitle && (
          <div
            style={{
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '400',
              color: '#888',
              marginBottom: '60px',
              fontFamily: 'sans-serif',
            }}
          >
            {subtitle}
          </div>
        )}

        {note && (
          <div
            style={{
              textAlign: 'center',
              fontSize: '16px',
              fontWeight: '400',
              color: '#888',
              marginBottom: '60px',
              fontFamily: 'sans-serif',
            }}
          >
            {note}
          </div>
        )}

        {btnName && (
          <div style={{ width: '100%', padding: '20px' }}>
            <button
              type="submit"
              onClick={successHandler}
              style={{
                width: '100%',
                padding: '14px 24px',
                backgroundColor: '#1FC16B',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                fontFamily: 'sans-serif',
              }}
            >
              {btnName}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertModal;
