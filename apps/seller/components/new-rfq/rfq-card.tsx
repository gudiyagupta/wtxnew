import { RfqItem, RfqStatus } from './types';
import { ActionButton } from './ui component/rfq-ui';

type ToneKey = 'Success' | 'Warning' | 'Info' | 'Neutral' | 'Danger';

const statusMeta: Record<
  RfqStatus,
  {
    label: string;
    tone: ToneKey;
  }
> = {
  // active: { label: 'Active', tone: 'Success' },
  Open: { label: 'Open', tone: 'Success' },
  Invited: { label: 'Invited', tone: 'Warning' },
  draft: { label: 'Draft', tone: 'Neutral' },
  pending: { label: 'Pending', tone: 'Warning' },
  awarded: { label: 'Awarded', tone: 'Info' },
  expired: { label: 'Expired', tone: 'Danger' },
};

const formatExpiryLabel = (expiresOn?: string) => {
  if (!expiresOn) {
    return 'No expiry date';
  }

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  if (Number.isNaN(diffInDays)) {
    return 'No expiry date';
  }

  if (diffInDays > 1) {
    return `Expiring in ${diffInDays} days`;
  }

  if (diffInDays === 1) {
    return 'Expiring tomorrow';
  }

  if (diffInDays === 0) {
    return 'Expiring today';
  }

  const absDays = Math.abs(diffInDays);
  if (absDays === 1) {
    return 'Expired 1 day ago';
  }

  return `Expired ${absDays} days ago`;
};

const getExpiryTone = (expiresOn?: string): ToneKey => {
  if (!expiresOn) {
    return 'Neutral';
  }

  const now = new Date();
  const expiry = new Date(expiresOn);
  const diffInMs = expiry.getTime() - now.getTime();
  const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays < 0) {
    return 'Danger';
  }

  if (diffInDays <= 2) {
    return 'Warning';
  }

  return 'Success';
};

export const RfqCard = ({
  rfq,
  styles,
}: {
  rfq: RfqItem;
  styles: Record<string, string>;
}) => {
  const { label, tone } = statusMeta[rfq.status];
  const expiryTone = getExpiryTone(rfq.expiresOn);

  const handleSubmitQuotation = () => {
    if (rfq.id) {
      window.location.href = `/app/open-rfq-quote-form/${rfq.id}`;
    }
  };

  return (
    <article className={styles.rfqCard}>
      <header className={styles.rfqCardHeader}>
        <div>
          <h2 className={styles.rfqTitle}>{rfq.title}</h2>
          <p className={styles.rfqSubtitle}>For {rfq.buyer}</p>
        </div>
        <ActionButton
          label='Submit Quotation'
          variant='primary'
          onClick={handleSubmitQuotation}
          styles={styles}
        />
      
      </header>

      <p className={styles.rfqDescription}>{rfq.description}</p>
<div className='d-flex justify-content-between align-items-center'>
<div className={styles.rfqMeta}>
        <span className={`${styles.badge} ${styles[`tone${tone}`]}`}>{label}</span>
        <span className={styles.badge}>
          {rfq.metrics.views.toString().padStart(2, '0')}  Viewed
        </span>
        <span className={styles.badge}>
          USA California
        </span>
       
      </div>
  <div className={`${styles.expiryBadge} mt-3`}>
          {formatExpiryLabel(rfq.expiresOn)}
        </div>
</div>
     
    </article>
  );
};