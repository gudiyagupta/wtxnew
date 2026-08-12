'use client';

import React, { useEffect, useId, useRef } from 'react';
import { ClipboardList, Clock, ExternalLink, Landmark } from 'lucide-react';

import styles from './payx-bank-account-required-modal.module.css';

export interface PayxBankAccountRequiredModalProps {
  open: boolean;
  /** Fires on Maybe Later / the single CTA, backdrop click and Escape. */
  onClose: () => void;
  /**
   * Panel the user came from, used in the final step ("Return to <panel> and
   * retry your payment"). Required so each surface names itself rather than
   * inheriting a wrong default. Follow the repo's role labels: Buyer, Seller,
   * PPD, GoX.
   */
  panelName: string;
  /**
   * Where "Open PayX" should send the user — the PayX web app or a store link.
   * When omitted the modal falls back to a single acknowledge CTA, since there
   * is nothing to open.
   */
  payxUrl?: string;
  /** Label for the fallback CTA used when `payxUrl` is not supplied. */
  acknowledgeLabel?: string;
}

const buildSteps = (panelName: string) => [
  'Open the PayX app and sign in using your PayX credentials.',
  'Tap More from the bottom navigation bar.',
  'Select Manage Banks.',
  'Tap Add Bank Account.',
  'Enter the required bank account details and save the information.',
  `Return to ${panelName} and retry your payment.`,
];

/**
 * Shown when a payment cannot proceed because the user has no bank account
 * linked to their PayX profile, with the steps to add one.
 */
export const PayxBankAccountRequiredModal: React.FC<
  PayxBankAccountRequiredModalProps
> = ({
  open,
  onClose,
  panelName,
  payxUrl,
  acknowledgeLabel = 'I Understood',
}) => {
  const titleId = useId();
  const bodyId = useId();
  const stepsId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const steps = buildSteps(panelName);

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
        {/* Header and actions stay put; only .body scrolls when the steps do not
            fit, so the card itself never grows a full-length scrollbar. */}
        <div className={styles.header}>
          <div className={styles.iconRing}>
            <Landmark
              size={26}
              strokeWidth={2}
              className={styles.bankIcon}
              aria-hidden="true"
            />
          </div>

          <h3 id={titleId} className={styles.title}>
            Bank Account Required
          </h3>
          <span className={styles.titleRule} aria-hidden="true" />

          <p id={bodyId} className={styles.description}>
            To complete your payment using PayX, you need to add a bank account
            to your PayX profile first.
          </p>

          <div className={styles.divider} aria-hidden="true" />
        </div>

        <div className={styles.body}>
          <div className={styles.stepsHeader}>
            <ClipboardList size={20} strokeWidth={2} aria-hidden="true" />
            <h4 id={stepsId} className={styles.stepsTitle}>
              How to Add a Bank Account
            </h4>
          </div>

          {/* Ordered list carries the sequence semantically; the numbered discs
              are decorative so screen readers do not read each number twice. */}
          <ol className={styles.steps} aria-labelledby={stepsId}>
            {steps.map((step, index) => (
              <li key={step} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <span className={styles.stepText}>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {payxUrl ? (
          <div className={styles.actions}>
            <a
              className={styles.primaryButton}
              href={payxUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              <ExternalLink size={18} aria-hidden="true" />
              Open PayX
            </a>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onClose}
            >
              <Clock size={18} aria-hidden="true" />
              Maybe Later
            </button>
          </div>
        ) : (
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={onClose}
            >
              {acknowledgeLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PayxBankAccountRequiredModal;
