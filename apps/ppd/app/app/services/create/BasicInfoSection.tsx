import styles from './create-service.module.css';
import { SERVICE_TITLE_MAX, SHORT_DESCRIPTION_MAX, DETAIL_DESCRIPTION_MIN, DETAIL_DESCRIPTION_MAX } from './constants';

type BasicInfoSectionProps = {
  title: string;
  shortDescription: string;
  detailDescription: string;
  onTitleChange: (value: string) => void;
  onShortDescChange: (value: string) => void;
  onDetailDescChange: (value: string) => void;
};

export const BasicInfoSection = ({
  title,
  shortDescription,
  detailDescription,
  onTitleChange,
  onShortDescChange,
  onDetailDescChange,
}: BasicInfoSectionProps) => {
  return (
    <div className={styles.formGrid}>
      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>
          Service Title <span className={styles.required}>*</span>
        </div>
        <input
          className={styles.input}
          placeholder="e.g. Export-Ready"
          maxLength={SERVICE_TITLE_MAX}
          value={title}
          onChange={(e) => onTitleChange(e.target.value.slice(0, SERVICE_TITLE_MAX))}
        />
        <p className={styles.helpText}>
          {title.length}/{SERVICE_TITLE_MAX}
        </p>
      </div>

      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>
          Short Description <span className={styles.required}>*</span>
        </div>
        <textarea
          className={styles.textarea}
          placeholder="Brief overview for listing cards..."
          maxLength={SHORT_DESCRIPTION_MAX}
          value={shortDescription}
          onChange={(e) => onShortDescChange(e.target.value.slice(0, SHORT_DESCRIPTION_MAX))}
        />
        <p className={styles.helpText}>
          {shortDescription.length}/{SHORT_DESCRIPTION_MAX}
        </p>
      </div>

      <div className={styles.fieldGroup}>
        <div className={styles.labelRow}>Detailed Description</div>
        <textarea
          className={styles.textarea}
          placeholder="Full explanation of the capability..."
          maxLength={DETAIL_DESCRIPTION_MAX}
          value={detailDescription}
          onChange={(e) => onDetailDescChange(e.target.value.slice(0, DETAIL_DESCRIPTION_MAX))}
        />
        {detailDescription.length > 0 && detailDescription.length < DETAIL_DESCRIPTION_MIN && (
          <p className={styles.errorText}>
            Minimum {DETAIL_DESCRIPTION_MIN} characters required ({DETAIL_DESCRIPTION_MIN - detailDescription.length} more needed)
          </p>
        )}
        <p className={styles.helpText}>
          {detailDescription.length}/{DETAIL_DESCRIPTION_MAX}
        </p>
      </div>
    </div>
  );
};
