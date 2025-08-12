import React from 'react';
import { Modal, Button } from 'react-bootstrap';
import { AlertTriangle } from 'lucide-react';

interface RevokeConsentModalProps {
  show: boolean;
  onClose: () => void;
  onRevoke?: () => void;
}

const RevokeConsentModal: React.FC<RevokeConsentModalProps> = ({
  show,
  onClose,
  onRevoke,
}) => {
  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      dialogClassName="revoke-consent-modal"
    >
      <Modal.Body className="p-4">
        {/* Header */}
        <div className="d-flex align-items-center mb-3">
          <AlertTriangle
            className="icon-warning me-2"
            size={22}
            strokeWidth={2.2}
          />
          <h5 className="mb-0 fw-bold">Revoke Data Sharing Consent</h5>
        </div>

        {/* Message */}
        <p className="mb-3">
          Are you sure you want to revoke your consent for data sharing across
          <strong> WorldTradeX</strong> platforms?
        </p>

        {/* Warning Box */}
        <div className="warning-box mb-3">
          <p className="warning-title mb-2">This will result in:</p>
          <ul className="mb-0 ps-3">
            <li>Disabled auto-login across platforms</li>
            <li>Manual onboarding for new platforms</li>
            <li>Separate account management required</li>
            <li>Loss of cross-platform convenience features</li>
          </ul>
        </div>

        <p className="text-muted mb-4">
          You can re-grant consent at any time in the future.
        </p>

        {/* Buttons */}
        <div className="d-flex justify-content-end gap-2">
          <Button
            variant="outline-secondary"
            className="btn-wide"
            onClick={onClose}
          >
            Keep Current Settings
          </Button>
          <Button className="btn-warning-custom btn-wide" onClick={onClose}>
            Revoke Consent
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default RevokeConsentModal;
