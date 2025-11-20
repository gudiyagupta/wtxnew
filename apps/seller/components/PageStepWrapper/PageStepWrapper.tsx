import { SELLER_ONBOARDING_BG } from 'apps/seller/assets';
import styles from './PageStepWrapper.module.css';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  completedCount?: number | undefined; 
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  children,
  completedCount
}) => {
  // progressbar percent
  const percentage = Math.round(((completedCount ?? 0) / totalSteps) * 100);

  return (
    <section className={styles.wrapper}>
      <div className={styles.ambient} aria-hidden="true">
        <div className={styles.imagePane}>
          {SELLER_ONBOARDING_BG?.src && (
            <img
              src={SELLER_ONBOARDING_BG.src}
              alt=""
              className={styles.heroImage}
              aria-hidden="true"
            />
          )}
          <div className={styles.imageOverlay} />
        </div>
        <div className={styles.neutralPane} />
      </div>

      <div className={styles.content}>
        <div className={styles.card}>
          <h3 className={styles.title}>Seller Onboarding</h3>
          <div className={styles.metaRow}>
            <span className={styles.stepLabel}>
              Step {currentStep} of {totalSteps}
            </span>
            <span className={styles.progressLabel}>{percentage}% Complete</span>
          </div>
          <div className={styles.divider} />
          <div className={styles.cardBody}>{children}</div>
        </div>
      </div>
    </section>
  );
};

export default PageStepWrapper;
