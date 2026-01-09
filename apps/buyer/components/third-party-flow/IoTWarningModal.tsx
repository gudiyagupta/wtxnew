'use client';
import React from 'react';
import CloseIcon from '../../assets/Close.png';
import SettingIcon from '../../assets/third-party/setting.png';
import CrossIcon from '../../assets/third-party/cross.png';
import TickIcon from '../../assets/third-party/tick.png';
import styles from './IoTWarningModal.module.css';

type IoTWarningModalProps = {
  onClose: () => void;
  onProceed: () => void;
};

const IoTWarningModal: React.FC<IoTWarningModalProps> = ({
  onClose,
  onProceed,
}) => {
  return (
    <div className={`modal show d-block ${styles.modalOverlay}`}>
      <div className={`modal-dialog modal-dialog-centered ${styles.modalDialog}`} role="document">
        <div className={`modal-content position-relative ${styles.modalContent}`}>
          <button
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Close"
          >
            <img
              src={CloseIcon.src}
              alt="close"
            />
          </button>

          <div className={styles.modalContainer}>
            <h4 className={styles.modalTitle}>IoT Device Tracking Warning</h4>

            <div className={styles.contentWrapper}>
              {/* Information about the IoT device */}
              <div className={styles.infoBox}>
                <div className={styles.iconContainer}>
                  <img src={SettingIcon.src} alt="settings" />
                </div>
                <div className={styles.textContent}>
                  <p>This box contains an IoT tracking device</p>
                  <p>
                    The IoT device monitors temperature, humidity, and other environmental conditions during transit.
                  </p>
                </div>
              </div>

              {/* What you should know section */}
              <p className={styles.sectionTitle}>
                What you should know about 3rd party transport:
              </p>

              {/* Warning about live tracking */}
              <div className={styles.warningBox}>
                <div className={styles.iconContainer}>
                  <img src={CrossIcon.src} alt="warning" />
                </div>
                <div className={styles.textContent}>
                  <p>Live tracking will NOT work</p>
                  <p>
                    GoX drivers have an app that connects to the IoT device for real-time monitoring. 3rd party drivers (FedEx, DHL, UPS) don't have this app, so you won't be able to track live conditions during transit.
                  </p>
                </div>
              </div>

              {/* Information about data recording */}
              <div className={styles.successBox}>
                <div className={styles.iconContainer}>
                  <img src={TickIcon.src} alt="success" />
                </div>
                <div className={styles.textContent}>
                  <p>Data will still be recorded</p>
                  <p>
                    The IoT device will continue to store all environmental data (temperature, humidity, etc.) locally. Once you receive the box, you can access the complete history of conditions throughout the journey.
                  </p>
                </div>
              </div>

              {/* Recommendation */}
              <div className={styles.recommendationBox}>
                <div className={styles.iconContainer}>
                  <img src={SettingIcon.src} alt="info" />
                </div>
                <div className={styles.textContent}>
                  <p>
                    <strong>Recommendation:</strong> For real-time live tracking of IoT-enabled boxes, consider using GoX delivery partner instead.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionButtons}>
              <button
                className={styles.cancelButton}
                onClick={onClose}
                type="button"
              >
                Cancel
              </button>
              <button
                className={styles.proceedButton}
                onClick={onProceed}
                type="button"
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

