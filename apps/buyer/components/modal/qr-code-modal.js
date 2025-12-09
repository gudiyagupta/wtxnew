import CloseIcon from '../../assets/Close.png';
import React, { useRef, useState, useEffect } from 'react';
import QrScanner from 'react-qr-scanner';
import { QR_SCAN_CONFIRM_DELIVERY } from '../../graphql/mutation/index';
import toast from 'react-hot-toast';
import { useLazyQuery } from '@apollo/client';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1603791440384-56cd371ee9a7?auto=format&fit=crop&w=900&q=80';

const styles = {
  backdrop: {
    background: '#00000080',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1050,
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    border: 'none',
    borderRadius: 16,
    overflow: 'hidden',
    boxShadow: '0 16px 40px rgba(0,0,0,0.25)',
    background: '#fff',
    margin: '0 auto',
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    border: 'none',
    background: 'transparent',
    padding: 8,
    cursor: 'pointer',
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'background 0.2s',
  },
  scannerSection: {
    position: 'relative',
    width: '100%',
    height: 300,
    overflow: 'hidden',
    background: '#000',
  },
  scannerWindow: {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  scanningLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 4,
    background: 'rgba(59, 130, 246, 0.9)',
    boxShadow: '0 0 10px rgba(59, 130, 246, 0.6)',
    zIndex: 5,
  },
  scanText: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#fff',
    fontSize: 15,
    fontWeight: 500,
    zIndex: 6,
    background: 'rgba(0, 0, 0, 0.6)',
    padding: '10px 20px',
    borderRadius: 8,
    margin: '0 auto',
    width: 'fit-content',
  },
  body: {
    padding: '24px 20px',
    background: '#fff',
  },
  labelStack: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid #f3f4f6',
    fontSize: 14,
    gap: '12px',
  },
  label: {
    fontWeight: 500,
    color: '#6b7280',
    fontSize: 14,
    flexShrink: 0,
  },
  value: {
    fontWeight: 600,
    color: '#111827',
    textAlign: 'right',
    fontSize: 14,
    wordBreak: 'break-word',
    flex: 1,
    marginLeft: '12px',
  },
  linkValue: {
    color: '#2563eb',
    textDecoration: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: 14,
    textAlign: 'right',
    wordBreak: 'break-word',
    flex: 1,
    marginLeft: '12px',
  },
};

const QRCodeModal = (props) => {
  const {
    onClose,
    setshowNftReceivedCard,
    handleClick,
    setFlyDown,
    assignedDriver,
    contactNumber,
    vehicle,
    poId,
    pickupDate,
    deliveryDate,
    scanTitle = 'Scan QR from Driver App',
    heroImageSrc = HERO_IMAGE,
  } = props;

  const [scanned, setScanned] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const toastIdRef = useRef(null);
  const successToastIdRef = useRef(null);
  const [confirmDelivery] = useLazyQuery(QR_SCAN_CONFIRM_DELIVERY);
  const scannerRef = useRef(null);

  const dismissToast = (toastId) => {
    if (toastId) {
      toast.dismiss(toastId);
    }
  };

  const handleClose = () => {
    setScanned(false);
    dismissToast(toastIdRef.current);
    onClose?.();
  };

  const formatDateTime = (value) => {
    if (!value) return 'N/A';
    try {
      const date = new Date(value);
      const day = date.getDate();
      const month = date.toLocaleString('en-US', { month: 'short' });
      const year = date.getFullYear();
      const hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const displayHours = hours % 12 || 12;
      const displayMinutes = minutes.toString().padStart(2, '0');
      return `${day} ${month} ${year} ${displayHours}:${displayMinutes} ${ampm}`;
    } catch (err) {
      return value;
    }
  };

  const callQuery = async (senderId, poIdValue) => {
    try {
      const { data } = await confirmDelivery({
        variables: {
          poId: poIdValue,
          senderId: senderId,
        },
      });
      if (data?.confirmDelivery?.success) {
        dismissToast(toastIdRef.current);
        successToastIdRef.current = toast.loading(
          'NFT is being transferred...'
        );
        handleClose();
        setshowNftReceivedCard?.(true);
        setTimeout(() => {
          dismissToast(successToastIdRef.current);
        }, 1000);
        setFlyDown?.(true);
        setTimeout(() => {
          setFlyDown?.(false);
        }, 500);
      } else {
        toast.error(data?.confirmDelivery?.message);
        handleClose();
        dismissToast(toastIdRef.current);
        setshowNftReceivedCard?.(false);
      }
    } catch (err) {
      console.log(err);
      toast.error(err?.message || 'Failed to confirm delivery');
    }
  };

  const handleScan = (result) => {
    if (result && result.text && !scanned) {
      try {
        setScanned(true);
        toastIdRef.current = toast.loading('QR scanning..');
        
        // Parse the QR code text - it should be a URL with query parameters
        let urlObj;
        let qrText = result.text;
        
        // If it's not a full URL, try to parse it as a URL
        if (!qrText.startsWith('http://') && !qrText.startsWith('https://')) {
          // If it doesn't start with http/https, try adding https://
          qrText = `https://${qrText}`;
        }
        
        urlObj = new URL(qrText);
        const params = new URLSearchParams(urlObj.search);
        const senderId = params.get('senderId');
        const poIdValue = params.get('poId');
        
        if (!senderId || !poIdValue) {
          // Try parsing as direct parameters in the text
          const directMatch = qrText.match(/senderId=([^&]+).*poId=([^&\s]+)/);
          if (directMatch) {
            const extractedSenderId = directMatch[1];
            const extractedPoId = directMatch[2];
            callQuery(extractedSenderId, extractedPoId);
            return;
          }
          
          toast.error('Invalid QR code format. Missing senderId or poId.');
          setScanned(false);
          dismissToast(toastIdRef.current);
          return;
        }
        
        callQuery(senderId, poIdValue);
      } catch (err) {
        console.error('Error parsing QR code:', err);
        toast.error('Failed to parse QR code. Please try again.');
        setScanned(false);
        dismissToast(toastIdRef.current);
      }
    }
  };

  const handleError = (err) => {
    console.log('error', err);
    setCameraError(err?.message || 'Camera access error');
    if (err?.message?.includes('Permission denied') || err?.message?.includes('NotAllowedError')) {
      toast.error('Camera permission denied. Please allow camera access.');
    } else if (err?.message?.includes('NotFoundError') || err?.message?.includes('No camera')) {
      toast.error('No camera found. Please connect a camera device.');
    } else {
      toast.error(err?.message || 'Failed to access camera');
    }
    dismissToast(toastIdRef.current);
  };

  useEffect(() => {
    // Request camera permission on mount
    const requestCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        // Stop the stream immediately as QrScanner will handle it
        stream.getTracks().forEach(track => track.stop());
      } catch (err) {
        console.log('Camera permission request:', err);
      }
    };
    requestCamera();
  }, []);

  const formatContactNumber = (value) => {
    if (!value) return 'N/A';
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    if (digits.length === 0) return 'N/A';
    // Format as +XX XXXXX XXXXX (example: +01 39283 89323)
    if (digits.length >= 11) {
      // Format: +01 39283 89323 (country code + 5 digits + 5 digits)
      return `+${digits.substring(0, 2)} ${digits.substring(2, 7)} ${digits.substring(7, 12)}`;
    } else if (digits.length >= 7) {
      // Format: +XX XXXXX XXXX
      return `+${digits.substring(0, 2)} ${digits.substring(2, 7)} ${digits.substring(7)}`;
    } else if (digits.length >= 2) {
      return `+${digits.substring(0, 2)} ${digits.substring(2)}`;
    } else {
      return `+${digits}`;
    }
  };

  const renderRow = (label, value, isLink = false) => {
    // Handle label mapping for "Assigned Drive" vs "Assigned Driver"
    const displayLabel = label === 'Assigned Driver' ? 'Assigned Drive' : label === 'Contact Number' ? 'Connect Number' : label;
    const displayValue = label === 'Contact Number' 
      ? formatContactNumber(value)
      : value;
    
    return (
      <div style={styles.labelStack}>
        <span style={styles.label}>{displayLabel}:</span>
        <span style={isLink ? styles.linkValue : styles.value}>
          {displayValue || 'N/A'}
        </span>
      </div>
    );
  };

  return (
    <>
      <style>
        {`
          @keyframes scanLine {
            0% {
              top: 10%;
              opacity: 0.9;
            }
            50% {
              opacity: 1;
            }
            100% {
              top: 90%;
              opacity: 0.9;
            }
          }
          .scanning-line-animation {
            animation: scanLine 2s linear infinite;
          }
        `}
      </style>
      <div className="modal-wrapper">
        <div
          className="modal show d-block"
          style={styles.backdrop}
          id="qrScanModal"
          role="dialog"
          aria-labelledby="qrScanModalTitle"
          aria-hidden="true"
        >
          <div
            className="modal-dialog modal-dialog-centered modal-sm"
            role="document"
            style={{ maxWidth: '420px', margin: '0 auto' }}
          >
            <div className="modal-content position-relative" style={styles.card}>
              <button 
                style={styles.closeButton} 
                onClick={handleClose}
                onMouseEnter={(e) => e.target.style.background = 'rgba(0, 0, 0, 0.1)'}
                onMouseLeave={(e) => e.target.style.background = 'transparent'}
              >
                <img src={CloseIcon.src} alt="close" width="24" height="24" />
              </button>

              {/* Scanner Section */}
              <div style={styles.scannerSection}>
                <div style={styles.scannerWindow} ref={scannerRef}>
                  {!cameraError ? (
                    <>
                      <QrScanner
                        delay={300}
                        onError={handleError}
                        onScan={handleScan}
                        style={{ 
                          width: '100%', 
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        constraints={{ 
                          audio: false, 
                          video: { 
                            facingMode: 'environment',
                            width: { ideal: 1280 },
                            height: { ideal: 720 }
                          } 
                        }}
                      />
                      <div 
                        className="scanning-line-animation"
                        style={styles.scanningLine}
                      />
                    </>
                  ) : (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      color: '#fff',
                      textAlign: 'center',
                      padding: '20px'
                    }}>
                      <div>
                        <p style={{ marginBottom: '10px' }}>Camera Error</p>
                        <p style={{ fontSize: '12px', opacity: 0.8 }}>{cameraError}</p>
                      </div>
                    </div>
                  )}
                </div>
                <div style={styles.scanText}>{scanTitle}</div>
              </div>

              {/* Drive Details Section */}
              <div style={styles.body}>
                {renderRow('Assigned Driver', assignedDriver, true)}
                {renderRow('Contact Number', contactNumber)}
                {renderRow('Vehicle', vehicle)}
                {renderRow('PO ID', poId)}
                {renderRow('Pickup Date', formatDateTime(pickupDate))}
                {renderRow('Delivery Date', formatDateTime(deliveryDate))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default QRCodeModal;
