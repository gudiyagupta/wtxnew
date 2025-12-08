import { ArrowLeft, Bell, Globe2 } from 'lucide-react';
import styles from './PageStepWrapper.module.css';

interface PageStepWrapperProps {
  currentStep: number;
  totalSteps: number;
  completedCount?: number | undefined;
  onBack?: () => void;
  backgroundVariant?: 'default' | 'dashboard';
  welcomeName?: string;
  children: React.ReactNode;
}

const PageStepWrapper: React.FC<PageStepWrapperProps> = ({
  currentStep,
  totalSteps,
  children,
  completedCount,
  onBack,
  backgroundVariant = 'default',
  welcomeName,
}) => {
  const safeCompleted = completedCount ?? 0;
  const percentage = Math.round((safeCompleted / totalSteps) * 100);
  const displayName = welcomeName || 'Mical';

  const monthlyBars = [70, 50, 95, 110, 175, 70, 130, 75, 115, 165, 135, 155];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const donutSegments = [
    { label: 'On Hold', color: '#4c90c0', value: 18 },
    { label: 'Payment Initiated', color: '#5aa3d4', value: 14 },
    { label: 'Open', color: '#1b4d74', value: 20 },
    { label: 'Ready for Pickup Seller', color: '#0b3f63', value: 24 },
    { label: 'Delivered', color: '#1f82c3', value: 12 },
    { label: 'In Transit', color: '#7fb8df', value: 12 },
  ];
  const donutCircumference = 2 * Math.PI * 54;
  const donutTotal = donutSegments.reduce((sum, seg) => sum + seg.value, 0);
  let donutOffset = 0;

  return (
    <section
      className={`${styles.wrapper} ${
        backgroundVariant === 'dashboard' ? styles.dashboardWrapper : ''
      }`}
    >
      <div className={styles.ambient} aria-hidden="true">
        {backgroundVariant === 'dashboard' ? (
          <div className={styles.dashboardBg}>
            <div className={styles.dashboardSurface}>
              <header className={styles.dashboardHeader}>
                <h1 className={styles.dashboardTitle}>Welcome, {displayName}</h1>
                <div className={styles.dashboardHeaderRight}>
                  <Globe2 size={18} />
                  <span className={styles.dashboardLang}>ENG</span>
                  <Bell size={18} />
                </div>
              </header>

              <div className={styles.dashboardGrid}>
                <div className={`${styles.dashboardCard} ${styles.chartCard}`}>
                  <div className={styles.cardHeading}>Total Orders by Months</div>
                  <div className={styles.chartWrapper}>
                    <svg
                      viewBox="0 0 460 220"
                      role="presentation"
                      className={styles.barChart}
                    >
                      <line x1="40" y1="190" x2="430" y2="190" className={styles.axisLine} />
                      <line x1="40" y1="30" x2="40" y2="190" className={styles.axisLine} />
                      {[0, 5, 10, 15, 20, 25].map((tick) => (
                        <text
                          key={tick}
                          x="20"
                          y={190 - tick * 6}
                          className={styles.axisLabel}
                        >
                          {tick}
                        </text>
                      ))}
                      {monthlyBars.map((height, index) => (
                        <rect
                          key={months[index]}
                          x={index * 33 + 55}
                          y={190 - height}
                          width="18"
                          height={height}
                          rx="3"
                          className={styles.bar}
                        />
                      ))}
                      {months.map((month, index) => (
                        <text
                          key={month}
                          x={index * 33 + 64}
                          y="205"
                          className={styles.monthLabel}
                        >
                          {month}
                        </text>
                      ))}
                    </svg>
                  </div>
                </div>

                <div className={`${styles.dashboardCard} ${styles.donutCard}`}>
                  <div className={styles.cardHeading}>Total Orders By Status</div>
                  <div className={styles.donutContent}>
                    <svg
                      viewBox="0 0 180 180"
                      role="presentation"
                      className={styles.donutChart}
                    >
                      <circle
                        cx="90"
                        cy="90"
                        r="54"
                        className={styles.donutTrack}
                        transform="rotate(-90 90 90)"
                      />
                      {donutSegments.map((segment) => {
                        const dash = (segment.value / donutTotal) * donutCircumference;
                        const circle = (
                          <circle
                            key={segment.label}
                            cx="90"
                            cy="90"
                            r="54"
                            fill="transparent"
                            stroke={segment.color}
                            strokeWidth="20"
                            strokeDasharray={`${dash} ${donutCircumference}`}
                            strokeDashoffset={-donutOffset}
                            transform="rotate(-90 90 90)"
                          />
                        );
                        donutOffset += dash;
                        return circle;
                      })}
                      <circle cx="90" cy="90" r="32" className={styles.donutHole} />
                    </svg>

                    <div className={styles.legend}>
                      {donutSegments.map((segment) => (
                        <div key={segment.label} className={styles.legendRow}>
                          <span
                            className={styles.legendSwatch}
                            style={{ backgroundColor: segment.color }}
                          />
                          <span className={styles.legendLabel}>{segment.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.statsRow}>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>RFQ Requests</div>
                  <div className={styles.statValue}>34</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>PO Received</div>
                  <div className={styles.statValue}>12</div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statLabel}>Earnings</div>
                  <div className={styles.earningValue}>$59,000</div>
                </div>
              </div>

              <div className={styles.recentTitle}>Recent Orders</div>

              {[1, 2].map((item) => (
                <div key={item} className={styles.orderCard}>
                  <div className={styles.orderMeta}>PO ID: 4638394</div>
                  <div className={styles.orderTitle}>
                    Premium Long Grain Basmati Rice – Aromatic, Extra Long Variety India – 25kg
                  </div>
                  <div className={styles.badgeRow}>
                    <span className={`${styles.badge} ${styles.badgeActive}`}>Active</span>
                    <span className={styles.badge}>Mical Jordan</span>
                    <span className={styles.badge}>USA California</span>
                    <span className={styles.badge}>$12,000</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className={styles.overlayGradient} />
            <div className={styles.overlaySoft} />
          </>
        )}
      </div>

      <div className={`${styles.content} ${styles.contentPadded}`}>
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
