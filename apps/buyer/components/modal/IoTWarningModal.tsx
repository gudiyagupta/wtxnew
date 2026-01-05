'use client';
import React from 'react';
import CloseIcon from '../../assets/Close.png';
import { Settings, X, Check, Info } from 'lucide-react';

type IoTWarningModalProps = {
  onClose: () => void;
  onProceed: () => void;
};

const IoTWarningModal: React.FC<IoTWarningModalProps> = ({
  onClose,
  onProceed,
}) => {
  return (
    <div className="modal show d-block" style={{ background: '#00000080' }}>
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content position-relative p-4 text-center">
          <div
            className="position-absolute"
            style={{ right: '8px', top: '10px' }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={onClose}
              style={{ cursor: 'pointer' }}
            />
          </div>

          <div className="d-flex flex-column gap-4 mt-4">
            <h4 className="modal-title mb-3">IoT Device Tracking Warning</h4>

            <div className="text-start px-3">
              {/* Information about the IoT device */}
              <div
                style={{
                  background: '#F5F5F5',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <Settings size={20} color="#404040" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: '#404040', marginBottom: '8px' }}>
                    This box contains an IoT tracking device
                  </p>
                  <p style={{ margin: 0, color: '#404040', fontSize: '14px', lineHeight: '1.5' }}>
                    The IoT device monitors temperature, humidity, and other environmental conditions during transit.
                  </p>
                </div>
              </div>

              {/* What you should know section */}
              <p style={{ fontWeight: 600, color: '#404040', marginBottom: '12px', fontSize: '16px' }}>
                What you should know about 3rd party transport:
              </p>

              {/* Warning about live tracking */}
              <div
                style={{
                  background: '#FEF2F2',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <X size={20} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: '#404040', marginBottom: '8px' }}>
                    Live tracking will NOT work
                  </p>
                  <p style={{ margin: 0, color: '#404040', fontSize: '14px', lineHeight: '1.5' }}>
                    GoX drivers have an app that connects to the IoT device for real-time monitoring. 3rd party drivers (FedEx, DHL, UPS) don't have this app, so you won't be able to track live conditions during transit.
                  </p>
                </div>
              </div>

              {/* Information about data recording */}
              <div
                style={{
                  background: '#F0FDF4',
                  padding: '16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <Check size={20} color="#16A34A" style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <p style={{ margin: 0, fontWeight: 600, color: '#404040', marginBottom: '8px' }}>
                    Data will still be recorded
                  </p>
                  <p style={{ margin: 0, color: '#404040', fontSize: '14px', lineHeight: '1.5' }}>
                    The IoT device will continue to store all environmental data (temperature, humidity, etc.) locally. Once you receive the box, you can access the complete history of conditions throughout the journey.
                  </p>
                </div>
              </div>

              {/* Recommendation */}
              <div
                style={{
                  background: '#EFF6FF',
                  padding: '16px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                }}
              >
                <Info size={20} color="#2563EB" style={{ flexShrink: 0, marginTop: '2px' }} />
                <p style={{ margin: 0, color: '#404040', fontSize: '14px', lineHeight: '1.5' }}>
                  <strong>Recommendation:</strong> For real-time live tracking of IoT-enabled boxes, consider using GoX delivery partner instead.
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex gap-3 justify-content-center mt-3">
              <button
                className="btn"
                onClick={onClose}
                style={{
                  padding: '10px 24px',
                  borderRadius: '8px',
                  border: '1px solid #D7D7D7',
                  background: '#ffffff',
                  color: '#404040',
                  fontFamily: 'DM Sans',
                  fontWeight: 400,
                  fontSize: '16px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                className="btn"
                onClick={onProceed}
                style={{
                  padding: '10px 24px',
                  borderRadius: '8px',
                  border: '1px solid #404040',
                  background: '#404040',
                  color: '#ffffff',
                  fontFamily: 'DM Sans',
                  fontWeight: 400,
                  fontSize: '16px',
                  cursor: 'pointer',
                }}
              >
                Proceed Anyway
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IoTWarningModal;

