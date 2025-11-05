import React from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { AlertTriangle } from 'lucide-react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { REVOKE_USER } from 'apps/ppd/graphql/mutation/auth';

interface RevokeConsentModalProps {
  show: boolean;
  sellerDetails: {
    ssoConsent: boolean | null;
  }
  onClose: () => void;
}

const RevokeConsentModal: React.FC<RevokeConsentModalProps> = ({
  show,
  onClose,
  sellerDetails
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
        consent: sellerDetails?.ssoConsent === true ? false : true,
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
            className="text-dark me-2"
            size={22}
            strokeWidth={2.2}
          />
          <h5 className="mb-0 fw-bold">{sellerDetails?.ssoConsent === true ? 'Revoke' : sellerDetails?.ssoConsent === false ? 'Re-Grant' : sellerDetails?.ssoConsent === null ? 'Grant' : ''} Data Sharing Consent</h5>
        </div>

        {/* Message */}
        <p className="mb-3">
          Are you sure you want to {sellerDetails?.ssoConsent === true ? 'revoke' : sellerDetails?.ssoConsent === false ? 're-grant' : sellerDetails?.ssoConsent === null ? 'grant' : ''} your consent for data sharing across
          <strong> World TradeX</strong> platforms?
        </p>

        {/* Warning Box */}
        <div className="bg-light p-5 mb-3">
          {sellerDetails?.ssoConsent === true ? (
            <>
              <p className="text-dark mb-2">This will result in:</p>
              <ul className="mb-0 ps-3">
                <li>Manual onboarding for new platforms</li>
                <li>Loss of cross-platform convenience features</li>
              </ul>
            </>
          ) : (
            <>
              <p>I authorize World TradeX to securely use this account across all its services to streamline login and onboarding, in accordance with the <span className="checkbox-label">
                <a href="/privacy-policy" target="_blank" className="checkbox-label ">
                  Privacy Policy .
                </a>{' '}
              </span></p>
            </>
          )}
        </div>

        <p className="text-muted mb-4">
          You can {sellerDetails?.ssoConsent === true ? 're-grant' : sellerDetails?.ssoConsent === false ? 'revoke' : sellerDetails?.ssoConsent === null ? 'revoke' : ''} consent at any time in the future.
        </p>

        {/* Buttons */}
        <div className="d-flex justify-content-end gap-2">
          <Button
            variant="outline-secondary"
            className="btn-wide"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            className="btn btn-dark"
            onClick={handleRevoke}
            disabled={loading}
          >
            {loading ? (
              <Spinner size="sm" animation="border" />
            ) : (
              sellerDetails?.ssoConsent === true ? 'Revoke Consent' : sellerDetails?.ssoConsent === false ? 'Re-Grant Consent' : sellerDetails?.ssoConsent === null ? 'Grant Consent' : ''
            )}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default RevokeConsentModal;
