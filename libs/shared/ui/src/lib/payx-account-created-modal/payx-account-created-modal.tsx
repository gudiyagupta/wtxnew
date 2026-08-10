'use client';

import React, { useEffect, useId, useRef } from 'react';
import { Check } from 'lucide-react';
import { FaAndroid, FaApple } from 'react-icons/fa';

import styles from './payx-account-created-modal.module.css';

export interface PayxAccountCreatedModalProps {
  open: boolean;
  /** Fires on Continue, backdrop click and Escape. Persist the "seen" flag here. */
  onClose: () => void;
  /** Play Store URL for the PayX app. Button is hidden when omitted. */
  androidUrl?: string;
  /** App Store URL for the PayX app. Button is hidden when omitted. */
  iosUrl?: string;
}

const USES = [
  'Receive payouts from completed orders',
  'Add and manage your bank accounts',
  'Set a primary account for payouts',
  'View your transaction history',
];

export const PayxAccountCreatedModal: React.FC<PayxAccountCreatedModalProps> = ({
  open,
  onClose,
  androidUrl,
  iosUrl,
}) => {
  const titleId = useId();
  const bodyId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Move focus into the dialog so keyboard and screen-reader users land here.
  useEffect(() => {
    if (open) dialogRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onClose} role="presentation">
      <div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        // Clicks inside must not reach the overlay's dismiss handler.
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.iconRing}>
          <span className={styles.iconCircle}>
            <Check size={22} strokeWidth={3} aria-hidden="true" />
          </span>
        </div>

        <h3 id={titleId} className={styles.title}>
          PayX Account Created
        </h3>
        <p id={bodyId} className={styles.body}>
          Your PayX account has been created and linked to your WorldTradeX
          profile.
        </p>

        <div className={styles.infoBox}>
          <p className={styles.infoHeading}>What is PayX used for?</p>
          <p className={styles.infoIntro}>
            PayX is WorldTradeX&apos;s secure payment system. Use it to:
          </p>
          <ul className={styles.infoList}>
            {USES.map((use) => (
              <li key={use}>{use}</li>
            ))}
          </ul>
        </div>

        {(androidUrl || iosUrl) && (
          <div className={styles.downloads}>
            {androidUrl && (
              <a
                className={styles.downloadButton}
                href={androidUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                <FaAndroid size={18} aria-hidden="true" />
                Download for Android
              </a>
            )}
            {iosUrl && (
              <a
                className={styles.downloadButton}
                href={iosUrl}
                target="_blank"
                rel="noreferrer noopener"
              >
                <FaApple size={18} aria-hidden="true" />
                Download for iOS
              </a>
            )}
          </div>
        )}

        <button type="button" className={styles.continueButton} onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  );
};

export default PayxAccountCreatedModal;
