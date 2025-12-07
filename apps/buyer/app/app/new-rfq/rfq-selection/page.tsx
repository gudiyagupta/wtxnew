'use client';
import Link from 'next/link';
import Image from 'next/image';
import clsx from 'clsx';
import styles from './rfq-selection.module.css';
import sellerIcon from '../../../../assets/rfq/seller.png';
import ppdIcon from '../../../../assets/rfq/ppd.png';
import goxIcon from '../../../../assets/rfq/gox.png';

const rfqSections = [
  {
    id: 'ppd-section',
    title: 'Product, Packers, Processors & Distributors',
    options: [
      {
        id: 'seller',
        title: 'Looking for Sellers & Farmers',
        description:
          'Choose this option to connect with verified sellers or farmers who can supply the raw materials or products you need.',
        href: '/app/new-rfq/create-rfq?sourcing=sellers',
        icon: sellerIcon,
        selected: true,
      },
      {
        id: 'ppd',
        title: 'Need Packers, Processors & Distributors',
        description:
          'Choose this option to reach agencies or businesses that handle product packing, processing, or distribution from farm to market.',
        href: '/app/new-rfq/create-rfq?sourcing=ppd',
        icon: ppdIcon,
        selected: false,
      },
    ],
  },
  {
    id: 'logistics-section',
    title: 'Transport & Logistics',
    options: [
      {
        id: 'logistics',
        title: 'GOX Solutions',
        description:
          'Select this option to connect with GoX logistics partners for reliable and timely transportation of your goods.',
        href: '/app/new-rfq/create-gox-rfq',
        icon: goxIcon,
        selected: false,
      },
    ],
  },
];

const RfqSelectionPage = () => {
  return (
    <div className={styles.pageBackground}>
      <div className={clsx('container-xl', styles.pageWrapper)}>
        {/* <h1 className={styles.sectionTitle}>Create Request for Quotation</h1> */}

        <div className={styles.sectionsContainer}>
          {rfqSections.map((section) => (
            <div key={section.id} className={styles.section}>
              <h2 className={styles.sectionHeader}>{section.title}</h2>
              <div className={styles.groupedCardContainer}>
                {section.options.map((option, index) => (
                  <div key={option.id} className={styles.rfqCard}>
                    <div className={styles.rfqIcon}>
                      <Image
                        src={option.icon}
                        alt={option.title}
                        className={styles.iconImage}
                        width={57}
                        height={57}
                      />
                    </div>
                    <div className={styles.rfqContent}>
                      <h3 className={styles.rfqTitle}>{option.title}</h3>
                      <p className={styles.rfqDescription}>{option.description}</p>
                    </div>
                    <div className={styles.rfqAction}>
                      <Link
                        href={option.href}
                        className={clsx(
                          'btn px-4 text-nowrap',
                          styles.actionButton,
                          option.selected && styles.actionButtonSelected
                        )}
                      >
                        Select
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RfqSelectionPage;
