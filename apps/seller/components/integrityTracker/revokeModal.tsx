import React from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { AlertTriangle } from 'lucide-react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { REVOKE_USER } from 'apps/seller/graphql/mutation/auth';

interface RevokeConsentModalProps {
  show: boolean;
  onClose: () => void;
}

const RevokeConsentModal: React.FC<RevokeConsentModalProps> = ({
  show,
  onClose,
}) => {
  const [RevokeSSOConsent, { loading }] = useMutation(REVOKE_USER, {
    onCompleted: (data) => {
      if (data?.revokeSSOConsent?.success) {
        toast.success(data?.revokeSSOConsent?.message);
        onClose();
         setTimeout(() => {
          window.location.reload()
        }, 1000);
      } else {
        toast.error(data?.revokeSSOConsent?.message);
        onClose();
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to revoke consent.');
    },
  });

  const handleRevoke = () => {
    RevokeSSOConsent({
    variables: {
      consent: true,
    },
  });
  };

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
          <strong> World TradeX</strong> platforms?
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
            disabled={loading}
          >
            Keep Current Settings
          </Button>
          <Button
            className="btn-warning-custom btn-wide"
            onClick={handleRevoke}
            disabled={loading}
          >
            {loading ? (
              <Spinner size="sm" animation="border" />
            ) : (
              'Revoke Consent'
            )}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default RevokeConsentModal;
