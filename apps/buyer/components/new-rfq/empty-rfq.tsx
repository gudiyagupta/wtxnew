
import Image from 'next/image';
import blankRfqIllustration from '../../assets/rfq/blank-rfq.png';
import { ActionButton } from './ui component/rfq-ui';

export const EmptyState = ({
    onCreate,
    onBrowse,
    styles,
  }: {
    onCreate: () => void;
    onBrowse: () => void;
    styles: Record<string, string>;
  }) => (
    <div className={styles.emptyState}>
      <div className={styles.emptyIllustration}>
        <Image
          src={blankRfqIllustration}
          alt="No active RFQs illustration"
          width={230}
          height={140}
          priority
        />
      </div>
      <h2 className={styles.emptyTitle}>There are no active RFQs found</h2>
      <p className={styles.emptyDescription}>
        Post your requirement to get offers from <br/>verified sellers, PPDs, and GoX partners.
      </p>
      <div className={styles.emptyActions}>
        <ActionButton label="Post Requirement" onClick={onCreate} variant="primary" styles={styles} manualclass="default-active-button" />
        <ActionButton label="Browse Products" onClick={onBrowse} variant="secondary" styles={styles} />
      </div>
    </div>
  );