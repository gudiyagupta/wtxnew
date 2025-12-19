import Image from 'next/image';
import blankRfqIllustration from '../../../assets/rfq/blank-rfq.png';
import { ActionButton } from './rfq-ui';
import styles from './empty.module.css';
import { getKycStatus } from 'apps/buyer/utils/functions';

export const EmptyState = ({
  onCreate,
  onBrowse,
  buyerData
}: {
  buyerData?: any;
  onCreate: () => void;
  onBrowse: () => void;
  }) => {
    return (
  <div className={styles.emptyState}>
    <div className={styles.emptyContent}>
      <div className={styles.emptyIllustration}>
        <Image
          src={blankRfqIllustration}
          alt="No active RFQs illustration"
          width={250}
          height={131}
          priority
        />
      </div>
      <div className={styles.emptyTextContainer}>
        <h2 className={styles.emptyTitle}>There are no active RFQs found</h2>
        <p className={styles.emptyDescription}>
          Post your requirement to get offers from <br /> sellers, PPDs, and GoX
          partners.
        </p>
      </div>
    </div>

    <div className={styles.emptyActions}>
      
          {getKycStatus(buyerData?.kyc) === false && (
      
      <button className={styles.emptyActionsButton} onClick={onCreate}>
        Post Requirement
      </button>
          )}

      <ActionButton
        label="Browse Products"
        onClick={onBrowse}
        variant="secondary"
        styles={styles}
      />
    </div>
  </div>
)
}
