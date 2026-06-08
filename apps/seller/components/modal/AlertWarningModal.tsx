import Image from 'next/image';
import kycIllustration from '../../assets/auth/kycstart.png';
import OnboardingImage from '../../assets/auth/onboarding-image.png';
import styles from './AlertWarningModal.module.css';

interface AlertModalProps {
  textLine1: string;
  textLine2?: string;
  handleAlert: () => void;
  handleClose: () => void;
  variant?: 'default' | 'kyc';
  showOnboardingImage?: boolean;
  title?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
}

const AlertWarningModal: React.FC<AlertModalProps> = ({
  textLine1,
  textLine2,
  handleAlert,
  handleClose,
  variant = 'default',
  showOnboardingImage = true,
  title,
  primaryCtaLabel,
  secondaryCtaLabel,
}) => {
  if (variant === 'kyc') {
    const description =
      textLine1 || textLine2
        ? `${textLine1 || ''} ${textLine2 || ''}`.trim()
        : 'Please complete your onboarding to continue.';
    const headingText =
      typeof title === 'string' && title.trim().length > 0
        ? title
        : 'Complete onboarding';
    const illustrationAsset = showOnboardingImage
      ? OnboardingImage
      : kycIllustration;

    return (
      <div className={styles.backdrop} role="dialog" aria-modal="true">
        <div className={styles.card}>
          <div className={styles.headerBar}>
            <h3 className={styles.title}>{headingText}</h3>
            <button
              type="button"
              className={styles.closeButton}
              onClick={handleClose}
              aria-label="Close onboarding alert"
            >
              X
            </button>
          </div>
          <div className={styles.content}>
            <div className={styles.illustration}>
              <div className={styles.illustrationCircle}>
                <Image
                  src={illustrationAsset}
                  alt={showOnboardingImage ? 'Onboarding' : 'KYC verification'}
                  width={140}
                  height={140}
                  className={styles.illustrationImage}
                />
              </div>
            </div>
            {description && <p className={styles.subtitle}>{description}</p>}
            <div className={styles.actionRow}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={handleClose}
              >
                {secondaryCtaLabel || 'No'}
              </button>
              <button
                type="button"
                className={`${styles.primaryButton} ${styles.onboardingPrimaryButton}`}
                onClick={handleAlert}
              >
                {primaryCtaLabel || 'Yes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const showTitle = Boolean(title?.trim());
  const showLine1 = Boolean(textLine1?.trim());
  const showLine2 = Boolean(textLine2?.trim());

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.defaultCard}>
        <div className={styles.defaultContent}>
          {showTitle && <h3 className={styles.defaultTitle}>{title}</h3>}
          {showLine1 && <p className={styles.defaultText}>{textLine1}</p>}
          {showLine2 && <p className={styles.defaultText}>{textLine2}</p>}
        </div>
        <div className={styles.defaultFooter}>
          <button
            type="button"
            className={styles.defaultNoButton}
            onClick={handleClose}
          >
            {secondaryCtaLabel || 'No'}
          </button>
          <button
            type="button"
            className={styles.defaultProceedButton}
            onClick={handleAlert}
          >
            {primaryCtaLabel || 'Yes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlertWarningModal;
