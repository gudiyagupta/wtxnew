import styles from './PatternSection.module.css';

export default function PatternSection() {
  return (
    <section className={styles.section} aria-labelledby="pattern-heading">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Left Column */}
          <article className={styles.column}>
            <h2 id="pattern-heading" className={styles.heading}>
              The pattern is consistent.{' '}
              <span className={styles.highlight}>Every time.</span>
            </h2>
            <p className={styles.text}>
              When Amazon opened to third-party sellers in 2002, and Alibaba to
              global suppliers in 2003, the sellers who joined first built the
              histories, rankings, and buyer relationships that newcomers spent
              the next twenty years fighting against. The pattern never changes:
              early sellers capture an outsized share of demand, because buyers
              learn their names first.
            </p>
            <p className={styles.text}>
              World TradeX is the marketplace doing this for global food trade,
              and right now, buyers are arriving faster than verified sellers.
            </p>
          </article>

          {/* Right Column */}
          <article className={styles.column}>
            <h2 className={styles.heading}>
              What being first on World TradeX actually means.
            </h2>
            <p className={styles.text}>
              When a buyer searches for a product, region, or certification, the
              matching engine surfaces verified sellers by relevance and
              accumulated history, so the earliest sellers become the default
              match for their crop and origin, win direct buyer relationships,
              and own their niche before competitors arrive. The producers who
              join in Year 2 will be competing against the reputations the early
              sellers already built. That&apos;s not a guess, it&apos;s the
              pattern of every producer marketplace that has ever existed.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
