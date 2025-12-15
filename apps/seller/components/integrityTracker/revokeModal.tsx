import React from 'react';
import { Modal, Button, Spinner } from 'react-bootstrap';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import { REVOKE_USER } from 'apps/seller/graphql/mutation/auth';
import styles from './revokeModal.module.css';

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
      dialogClassName={styles.dialog}
    >
      <Modal.Body className={styles.body}>
        <div className={styles.header}>
          <h5 className={styles.title}>{actionText} Data Sharing Consent</h5>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close consent modal"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <p className={styles.prompt}>
          Would you like to {actionTextLower} consent for data sharing across {'  '}
          <strong>World TradeX</strong> platforms?
        </p>

        <div className={styles.privacyCard}>
          {consentStatus === true ? (
            <>
              <p className={styles.cardTitle}>This will result in:</p>
              <ul>
                <li>Manual onboarding for new platforms</li>
                <li>Loss of cross-platform convenience features</li>
              </ul>
            </>
          ) : (
            <p>
              I authorize World TradeX to securely use this account across all
              its services to streamline login and onboarding, in accordance
              with the {'  '}
              <a
                href="/privacy-policy"
                target="_blank"
                rel="noreferrer"
                className={styles.link}
              >
                Privacy Policy
              </a>
              .
            </p>
          )}
        </div>

        <p className={styles.subtitle}>
          You can {futureActionText} consent at any time in the future.
        </p>

        <div className={styles.actionRow}>
          <Button
            variant="outline-secondary"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={loading}
            style={{ borderRadius: 3 }}
          >
            Cancel
          </Button>
          <Button
            className={styles.primaryButton}
            onClick={handleRevoke}
            disabled={loading}
            style={{ borderRadius: 3 }}
          >
            {loading ? (
              <Spinner animation="border" size="sm" />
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
