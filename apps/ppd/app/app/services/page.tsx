'use client';

import { useMemo, useState } from 'react';
import { ServiceCard } from '@wtx/shared/ui';
import styles from './services.module.css';
import manufacturingImage from 'apps/ppd/assets/manufacturing.jpg';
import globalImageOne from 'apps/ppd/assets/ppd_global-1.jpeg';
import globalImageTwo from 'apps/ppd/assets/ppd_global-2.jpeg';
import orderPlacementImage from 'apps/ppd/assets/order_placement.jpg';
import backgroundImage from 'apps/ppd/assets/background.jpeg';
import kycImage from 'apps/ppd/assets/kyc-symbol.jpg';

type ServiceItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  status: string;
  useCases: number;
};

const services: ServiceItem[] = [
  {
    id: 'srv-1770712306247',
    title: 'Export Documentation & Compliance',
    description:
      'End-to-end documentation support, customs clearance guidance, and trade compliance checks.',
    imageUrl: globalImageOne.src,
    status: 'Active',
    useCases: 1,
  },
  {
    id: 'srv-001',
    title: 'Export-Ready Juice Bottling & Labeling',
    description:
      'Complete bottling solution for fruit juices including pasteurization and export-compliant labeling.',
    imageUrl: manufacturingImage.src,
    status: 'Active',
    useCases: 2,
  },
  {
    id: 'srv-002',
    title: 'Bulk Grain Processing & Packaging',
    description:
      'Cleaning, sorting, and packaging of grains and pulses for wholesale distribution.',
    imageUrl: backgroundImage.src,
    status: 'Active',
    useCases: 1,
  },
  {
    id: 'srv-003',
    title: 'Order Placement & Fulfillment',
    description:
      'Streamlined purchase order handling and fulfillment workflows across multiple suppliers.',
    imageUrl: orderPlacementImage.src,
    status: 'Active',
    useCases: 3,
  },
  {
    id: 'srv-004',
    title: 'Global Distribution Network',
    description:
      'Access to distribution partners with cold-chain and last-mile capabilities.',
    imageUrl: globalImageTwo.src,
    status: 'Active',
    useCases: 2,
  },
  {
    id: 'srv-005',
    title: 'KYC & Compliance Verification',
    description:
      'Supplier verification, document validation, and periodic compliance reporting.',
    imageUrl: kycImage.src,
    status: 'Active',
    useCases: 1,
  },
];

const ServicesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredServices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) => {
      return (
        service.title.toLowerCase().includes(term) ||
        service.description.toLowerCase().includes(term) ||
        service.id.toLowerCase().includes(term)
      );
    });
  }, [searchTerm]);

  return (
    <section className={styles.container}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <h2 className={styles.pageTitle}>Services</h2>
          <p className={styles.pageSubtitle}>
            Manage your service offerings and capabilities.
          </p>
        </header>

        <div className={styles.toolbar}>
          <div className={styles.searchField}>
            <span className={styles.searchIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="7" strokeWidth="2" />
                <path d="M20 20l-4-4" strokeWidth="2" />
              </svg>
            </span>
            <input
              className={styles.searchInput}
              placeholder="Search by service name"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <button
            type="button"
            className={styles.createButton}
            onClick={() => {
              window.location.href = '/app/services/create';
            }}
          >
            <span>+</span>
            Create Service
          </button>
        </div>

        <div className={styles.resultsRow}>
          <div className={styles.resultsCount}>
            {filteredServices.length} Records Found
          </div>
        </div>

        {filteredServices.length === 0 ? (
          <div className={styles.emptyState}>
            No services match your search.
          </div>
        ) : (
          <div className={styles.cardGrid}>
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.description}
                imageUrl={service.imageUrl}
                status={service.status}
                useCases={service.useCases}
                serviceId={service.id}
                menuItems={[
                  {
                    label: 'View Public Page',
                    icon: <i className="bi bi-eye" />,
                    onClick: () => {
                      // TODO: navigate to public view page
                    },
                  },
                  {
                    label: 'Edit Service',
                    icon: <i className="bi bi-pencil-square" />,
                    onClick: () => {
                      window.location.href = `/app/services/${service.id}/edit`;
                    },
                  },
                  {
                    label: 'Share Service',
                    icon: <i className="bi bi-share" />,
                    onClick: () => {
                      // TODO: open share modal
                    },
                  },
                  {
                    label: 'Delete',
                    icon: <i className="bi bi-trash" />,
                    danger: true,
                    onClick: () => {
                      // TODO: open delete confirmation
                    },
                  },
                ]}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesPage;
