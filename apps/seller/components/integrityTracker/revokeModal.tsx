import React from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { AlertTriangle } from 'lucide-react';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { REVOKE_USER } from 'apps/seller/graphql/mutation/auth';

interface RevokeConsentModalProps {
  show: boolean;
  sellerDetails: {
    ssoConsent: boolean | null;
  };
  onClose: () => void;
}

const RevokeConsentModal: React.FC<RevokeConsentModalProps> = ({
  show,
  onClose,
  sellerDetails,
}) => {
  const consentStatus = sellerDetails?.ssoConsent;

  // Main action text used in heading, paragraph, and button
  const actionText =
    consentStatus === true
      ? 'Revoke'
      : consentStatus === false
      ? 'Re-Grant'
      : consentStatus === null
      ? 'Grant'
      : '';

  const actionTextLower = actionText.toLowerCase(); // revoke / re-grant / grant

  // Text for the "You can ... later" sentence (opposite of current action)
  const futureActionText =
    consentStatus === true ? 're-grant' : 'revoke';

  const [RevokeSSOConsent, { loading }] = useMutation(REVOKE_USER, {
    onCompleted: (data) => {
      if (data?.revokeSSOConsent?.success) {
        toast.success(data?.revokeSSOConsent?.message);
        onClose();
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        toast.error(data?.revokeSSOConsent?.message);
        onClose();
      }
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update consent.');
    },
  });

  const handleRevoke = () => {
    RevokeSSOConsent({
      variables: {
        // toggle consent: true -> false, false/null -> true
        consent: consentStatus === true ? false : true,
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
          <h5 className="mb-0 fw-bold">
            {actionText} Data Sharing Consent
          </h5>
        </div>

        {/* Message */}
        <p className="mb-3">
          Are you sure you want to {actionTextLower} your consent for data
          sharing across
          <strong> World TradeX</strong> platforms?
        </p>

        {/* Warning Box */}
        <div className="bg-light p-5 mb-3">
          {consentStatus === true ? (
            <>
              <p className="text-dark mb-2">This will result in:</p>
              <ul className="mb-0 ps-3">
                <li>Manual onboarding for new platforms</li>
                <li>Loss of cross-platform convenience features</li>
              </ul>
            </>
          ) : (
            <>
              <p className="mb-0">
                I authorize World TradeX to securely use this account across
                all its services to streamline login and onboarding, in
                accordance with the{' '}
                <span className="checkbox-label">
                  <a
                    href="/privacy-policy"
                    target="_blank"
                    rel="noreferrer"
                    className="checkbox-label"
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </p>
            </>
          )}
        </div>

        <p className="text-muted mb-4">
          You can {futureActionText} consent at any time in the future.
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
              `${actionText} Consent`
            )}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default RevokeConsentModal;
