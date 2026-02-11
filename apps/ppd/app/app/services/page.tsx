'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import { Modal, ServiceCard } from '@wtx/shared/ui';
import styles from './services.module.css';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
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
  const router = useRouter();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const shareUrl = useMemo(() => {
    if (!activeService) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/services/${activeService.id}`;
  }, [activeService]);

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
                onCardClick={() => {
                  router.push(`/services/${service.id}`);
                }}
                menuItems={[
                  {
                    label: 'View Public Page',
                    icon: <i className="bi bi-eye" />,
                    onClick: () => {
                      router.push(`/services/${service.id}`);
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
                      setActiveService(service);
                      setIsShareOpen(true);
                    },
                  },
                  {
                    label: 'Delete',
                    icon: <i className="bi bi-trash" />,
                    danger: true,
                    onClick: () => {
                      setActiveService(service);
                      setIsDeleteOpen(true);
                    },
                  },
                ]}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={isShareOpen}
        setIsOpen={setIsShareOpen}
        contentStyle={{ width: 'auto', maxWidth: '560px' }}
      >
        <div className={modalStyles.modalBody}>
          <div className={modalStyles.modalHeader}>
            <div>
              <h3 className={modalStyles.modalTitle}>Share Service Site</h3>
              <p className={modalStyles.modalSubtitle}>
                Share your service link with customers to start selling.
              </p>
            </div>
            <button type="button" className={modalStyles.modalClose} onClick={() => setIsShareOpen(false)}>
              ×
            </button>
          </div>
          <div className={modalStyles.qrCard}>
            <QRCode value={shareUrl || 'https://worldtradex.com/services'} size={180} />
          </div>
          <div className={modalStyles.modalActions}>
            <button type="button" className={modalStyles.primaryButton}>
              <i className="bi bi-download" />
              Download QR Code
            </button>
            <button
              type="button"
              className={modalStyles.secondaryButton}
              onClick={() => {
                if (shareUrl && navigator?.clipboard) {
                  navigator.clipboard.writeText(shareUrl);
                }
              }}
            >
              <i className="bi bi-files" />
              Copy Link
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
        contentStyle={{ width: 'auto', maxWidth: '560px' }}
      >
        <div className={modalStyles.deleteBody}>
          <div className={modalStyles.modalHeader}>
            <h3 className={modalStyles.modalTitle}>Are you absolutely sure?</h3>
            <button type="button" className={modalStyles.modalClose} onClick={() => setIsDeleteOpen(false)}>
              ×
            </button>
          </div>
          <p className={modalStyles.deleteText}>
            This action cannot be undone. This will permanently delete the service and remove it from our servers.
          </p>
          <div className={modalStyles.deleteActions}>
            <button type="button" className={modalStyles.deleteCancel} onClick={() => setIsDeleteOpen(false)}>
              Cancel
            </button>
            <button type="button" className={modalStyles.deleteConfirm}>
              Delete Service
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default ServicesPage;
