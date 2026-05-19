import styles from './AitPaymentRequiredCards.module.css';

type CardTone = 'default' | 'urgent';

type AitCardItem = {
  id: string;
  tone: CardTone;
  tag: string;
  tagNote: string;
  title: string;
  time: string;
  reroute: string;
  freight: string;
  adjustment: string;
  warning?: string;
};

 const cards: AitCardItem[] = [
  {
    id: 'angus',
    tone: 'default',
    tag: 'ACTION REQUIRED',
    tagNote: 'Payment Window Remaining',
    title: 'Angus Cattle - 75 Head',
    time: '00:22:10',
    reroute: '85 miles',
    freight: '$1,800 - $2,100',
    adjustment: '$1,950',
  },
  {
    id: 'holstein',
    tone: 'urgent',
    tag: 'URGENT ACTION',
    tagNote: 'Expiring Soon',
    title: 'Holstein Cattle - 110 Head',
    time: '00:03:45',
    reroute: '150 miles',
    freight: '$2,900 - $3,200',
    adjustment: '$3,400',
    warning:
      'This quote exceeds the expected range. You may decline the reroute and receive a refund of your intent fee.',
  },
  {
    id: 'merino',
    tone: 'default',
    tag: 'ACTION REQUIRED',
    tagNote: 'Payment Window Remaining',
    title: 'Merino Sheep - 140 Head',
    time: '00:18:05',
    reroute: '50 miles',
    freight: '$850 - $1,150',
    adjustment: '$980',
  },
];

export default function AitPaymentRequiredCards() {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h3 className={styles.title}>AIT Payment Required</h3>
        <span className={styles.pendingPill}>2 Pending</span>
      </div>

      <div className={styles.grid}>
        {cards.map((card) => {
          const isUrgent = card.tone === 'urgent';

          return (
            <article
              key={card.id}
              className={`${styles.card} ${isUrgent ? styles.cardUrgent : styles.cardDefault}`}
            >
              <div className={styles.cardHead}>
                <span className={`${styles.tag} ${isUrgent ? styles.tagUrgent : styles.tagDefault}`}>
                  {card.tag}
                </span>
                <span className={styles.tagNote}>{card.tagNote}</span>
              </div>

              <h4 className={styles.cardTitle}>{card.title}</h4>

              <div className={`${styles.timer} ${isUrgent ? styles.timerUrgent : ''}`}>
                <span className={styles.timerIcon} aria-hidden="true" />
                <span>{card.time}</span>
              </div>

              <div className={styles.stats}>
                <div>
                  <p className={styles.statLabel}>Reroute Deviation</p>
                  <p className={styles.statValue}>{card.reroute}</p>
                </div>
                <div>
                  <p className={styles.statLabel}>System Estimated Freight</p>
                  <p className={styles.statValue}>{card.freight}</p>
                </div>
              </div>

              <div className={`${styles.adjustmentRow} ${isUrgent ? styles.adjustmentUrgent : ''}`}>
                <span className={styles.adjustmentLabel}>GoX Requested Adjustment</span>
                <strong className={styles.adjustmentValue}>{card.adjustment}</strong>
              </div>

              {card.warning && <p className={styles.warning}>{card.warning}</p>}

              <div className={styles.actions}>
                {isUrgent ? (
                  <>
                    <button type="button" className={`${styles.btn} ${styles.btnPrimary}`}>
                      Accept Price
                    </button>
                    <button type="button" className={`${styles.btn} ${styles.btnDanger}`}>
                      Decline Reroute
                    </button>
                  </>
                ) : (
                  <button type="button" className={`${styles.btn} ${styles.btnPrimary}`}>
                    View Details
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
