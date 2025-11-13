'use client';
import Image from 'next/image';
import blankRfqIllustration from '../../../assets/rfq/blank-rfq.png';
import styles from './active-rfq.module.css';

const ActiveRfq = () => {
  return (
    <section className={styles.container}>
      <div className={styles.content}>
        <div className={styles.illustrationWrapper}>
          <Image
            src={blankRfqIllustration}
            alt="Empty RFQ illustration"
            width={180}
            height={110}
            priority
          />
        </div>

        <div className={styles.textGroup}>
          <h1 className={styles.title}>There are no active RFQs found</h1>
          <p className={styles.description}>
            Post your requirement to get offers from <br /> verified
            sellers,PPDs, and GoX partners.
          </p>
        </div>

        <div className={styles.buttonGroup}>
          <button
            type="button"
            className={styles.primaryButton}

            onClick={()=>{
              window.location.href = '/app/new-rfq/rfq-selection'
            }}
          
          >
            Post Requirement
          </button>
          <button type="button" className={styles.secondaryButton}>
            Browse Products
          </button>
        </div>
      </div>
    </section>
  );
};

export default ActiveRfq;
