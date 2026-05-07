'use client';
import Image from 'next/image';
import clsx from 'clsx';
import { useState } from 'react';
import styles from './rfq-selection.module.css';
import sellerIcon from '../../../../assets/rfq/seller.png';
import ppdIcon from '../../../../assets/rfq/ppd.png';
import goxIcon from '../../../../assets/rfq/gox.png';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import {
  ShipmentTypeSelectModal,
  type ShipmentTypeOption,
} from 'apps/buyer/components/new-rfq/common/shipment-type-select-modal';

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
  const [isShipmentTypeModalOpen, setIsShipmentTypeModalOpen] = useState(false);
  const [goxRedirectBase, setGoxRedirectBase] = useState('/app/new-rfq/create-gox-rfq');

  const buildShipmentTypeRedirectUrl = (baseHref: string, shipmentTypeId: string) => {
    const [pathname, queryString = ''] = baseHref.split('?');
    const searchParams = new URLSearchParams(queryString);
    searchParams.set('shipmentType', shipmentTypeId);
    return `${pathname}?${searchParams.toString()}`;
  };

  const handleRfqSelect = (optionId: string, href: string) => {
    if (optionId === 'logistics') {
      setGoxRedirectBase(href);
      setIsShipmentTypeModalOpen(true);
      return;
    }
    window.location.href = href;
  };

  const handleShipmentTypeSelect = (shipmentType: ShipmentTypeOption) => {
    setIsShipmentTypeModalOpen(false);
    window.location.href = buildShipmentTypeRedirectUrl(
      goxRedirectBase,
      shipmentType.id
    );
  };

  return (
    <div className={styles.pageBackground}>
      <div className={styles.pageWrapper}>
        <TopHeader title="Create Request for Quotation"
          backoption={true}
        />

        <div className={clsx('container-xl', styles.sectionsContainer)}>
          {rfqSections.map((section) => (
            <div key={section.id} className={styles.section}>
              <h2 className={styles.sectionHeader}>{section.title}</h2>
              <div className={styles.groupedCardContainer}>
                {section.options.map((option) => (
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
                      <p className={styles.rfqDescription}>
                        {option.description}
                      </p>
                    </div>
                    <div className={styles.rfqAction}>
                      <button
                        className={styles.actionButton}
                        onClick={() => handleRfqSelect(option.id, option.href)}
                      >
                        Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <ShipmentTypeSelectModal
          isOpen={isShipmentTypeModalOpen}
          onClose={() => setIsShipmentTypeModalOpen(false)}
          onSelect={handleShipmentTypeSelect}
        />
      </div>
    </div>
  );
};

export default RfqSelectionPage;
