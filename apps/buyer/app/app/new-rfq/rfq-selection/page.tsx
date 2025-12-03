'use client';
import Link from 'next/link';
import clsx from 'clsx';
import styles from './rfq-selection.module.css';

const rfqOptions = [
  {
    id: 'seller',
    title: 'Looking for Sellers & Farmers',
    description:
      'Choose this option to connect with verified sellers or farmers who can supply the raw materials or products you need.',
    href: '/app/new-rfq/create-rfq?sourcing=sellers',
  
  },
  {
    id: 'ppd',
    title: 'Need Packers, Processors & Distributors',
    description:
      'Choose this option to reach agencies or businesses that handle product packing, processing, or distribution from farm to market.',
    href: '/app/rfq/raise-open-rfq?sourcing=processors',
 
  },
  {
    id: 'logistics',
    title: 'Need Transport & Logistics',
    description:
      'Select this option to connect with GoX logistics partners for reliable and timely transportation of your goods.',
    href: '/app/rfq/raise-open-rfq?sourcing=logistics',
    
  },
];

const RfqSelectionPage = () => {
  return (
    <div className={styles.pageBackground}>
      <div className={clsx('container-xl', styles.pageWrapper)}>
        <h1 className={styles.sectionTitle}>Create Request for Quotation</h1>

        <div className={styles.cardList}>
          {rfqOptions.map((option) => (
            <div key={option.id} className={styles.rfqCard}>
              <div className={styles.rfqContent}>
                <h2 className={styles.rfqTitle}>{option.title}</h2>
                <p className={styles.rfqDescription}>{option.description}</p>
              </div>
              <div className={styles.rfqAction}>
                <Link
                  href={option.href}
                  className={clsx(
                    'btn px-4 text-nowrap',
                    styles.actionButton
                  )}
                >
                  Select
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RfqSelectionPage;
