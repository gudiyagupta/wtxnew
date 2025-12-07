import { ArrowLeft } from 'lucide-react';
import styles from './PageStepWrapper.module.css';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  completedCount?: number | undefined;
  onBack?: () => void;
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  children,
  completedCount,
  onBack,
}) => {
  const safeCompleted = completedCount ?? 0;
  const percentage = Math.round((safeCompleted / totalSteps) * 100);

  return (
    <section className={styles.wrapper}>
      <div className={styles.ambient} aria-hidden="true">
        <div className={styles.overlayGradient} />
        <div className={styles.overlaySoft} />
      </div>

      <div className={styles.content}>
        <div className={styles.card}>
          <div className={styles.headerRow}>
            {onBack && (
              <button
                type="button"
                className={styles.backButton}
                aria-label="Go back"
                onClick={onBack}
              >
                <ArrowLeft size={20} strokeWidth={2.5} />
              </button>
            )}
            <h4 className={styles.pageTitle}>PPD Onboarding</h4>
          </div>

          <div className={styles.headerDivider} />

          <div className={styles.metaRow}>
            <span className={styles.stepLabel}>
              Step {currentStep} of {totalSteps}
            </span>
            <span className={styles.progressLabel}>{percentage}% Complete</span>
          </div>

          <div className={styles.progressTrack} aria-hidden="true">
            <div
              className={styles.progressFill}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className={styles.divider} />
          <div className={styles.cardBody}>{children}</div>
        </div>
      </div>
    </section>
  );
};

export default PageStepWrapper;
