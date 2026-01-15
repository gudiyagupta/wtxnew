'use client';

import { ArrowLeft } from 'lucide-react';
import MockDashboardBackground from './MockDashboardBackground';
import styles from './PageStepWrapper.module.css';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  completedCount?: number | undefined;
  onBack?: () => void;
  sellerName?: string;
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  children,
  completedCount,
  onBack,
  sellerName,
}) => {
  // progressbar percent
  const safeCompleted = completedCount ?? 0;
  const percentage = Math.round((safeCompleted / totalSteps) * 100);

  return (
    <section className={styles.wrapper}>
      <MockDashboardBackground sellerName={sellerName} />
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
            <h4 className={styles.pageTitle}>Seller Onboarding</h4>
          </div>
       
          <div className={styles.progressTrack} aria-hidden="true" style={{marginBottom:"8px"}}>
            <div
              className={styles.progressFill}
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className={styles.metaRow}>
            <span className={styles.stepLabel}>
              Step <span className={styles.currentStep}>{currentStep}</span> of {totalSteps}
            </span>
            <span className={styles.progressLabel}>{percentage}% Complete</span>
          </div>

          {/* <div className={styles.divider} /> */}
          <div className={styles.cardBody}>{children}</div>
        </div>
      </div>
    </section>
  );
};

export default PageStepWrapper;
