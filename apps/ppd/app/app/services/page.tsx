'use client';

import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import { Modal, ServiceCard } from '@wtx/shared/ui';
import { useQuery, useMutation } from '@apollo/client';
import styles from './services.module.css';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import globalImageOne from 'apps/ppd/assets/ppd_global-1.jpeg';
import { GET_PPD_SERVICES } from 'apps/ppd/graphql/queries';
import { DELETE_PPD_SERVICE, TOGGLE_PPD_SERVICE_STATUS } from 'apps/ppd/graphql/mutation/services';
import { buildServicePublicPath, buildServicePublicUrl } from 'apps/ppd/utils/serviceSlug';

type ServiceItem = {
  id: string;
  title: string;
  shortDescription: string;
  slug: string;
  thumbnailUrl?: string | null;
  status: string;
  useCaseCount: number;
  attachedRfqCount?: number;
  publicUrl?: string | null;
};

const ServicesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const router = useRouter();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [togglingServiceId, setTogglingServiceId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const { data, loading, refetch } = useQuery(GET_PPD_SERVICES, {
    variables: { page: 1, limit: 10 },
    fetchPolicy: 'network-only',
  });
  const [deleteService] = useMutation(DELETE_PPD_SERVICE);
  const [toggleServiceStatus] = useMutation(TOGGLE_PPD_SERVICE_STATUS);

  const shareUrl = useMemo(() => {
    if (!activeService) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return buildServicePublicUrl(
      { id: activeService.id, title: activeService.title, slug: activeService.slug },
      origin
    );
  }, [activeService]);

  const services = useMemo<ServiceItem[]>(() => {
    return data?.getPpdServices?.items ?? [];
  }, [data]);

  const isServiceActive = (status?: string | null) => {
    return (status ?? '').toLowerCase() === 'active';
  };

  const filteredServices = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return services;
    return services.filter((service) => {
      return (
        service.title.toLowerCase().includes(term) ||
        service.shortDescription.toLowerCase().includes(term) ||
        service.slug.toLowerCase().includes(term) ||
        service.id.toLowerCase().includes(term)
      );
    });
  }, [searchTerm, services]);

  const handleDeleteService = async () => {
    if (!activeService) return;
    
    setIsDeleting(true);
    try {
      const response = await deleteService({
        variables: {
          deletePpdServiceId: activeService.id,
        },
      });

      if (response.data?.deletePpdService?.success) {
        toast.success(response.data.deletePpdService.message || 'Service deleted successfully');
        setIsDeleteOpen(false);
        setActiveService(null);
        // Refetch the services list to update the UI
        await refetch();
      } else {
        const errorMessage = response.data?.deletePpdService?.message || 'Failed to delete service';
        toast.error(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'An error occurred while deleting the service';
      toast.error(errorMessage);
      console.error('Delete service error:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleStatus = async (service: ServiceItem) => {
    const isActive = isServiceActive(service.status);
    const nextStatus = isActive ? 'inactive' : 'active';
    setTogglingServiceId(service.id);
    try {
      const response = await toggleServiceStatus({
        variables: {
          togglePpdServiceStatusId: service.id,
          status: nextStatus,
        },
      });

      if (response.data?.togglePpdServiceStatus?.success) {
        toast.success(response.data.togglePpdServiceStatus.message || 'Service status updated');
        await refetch();
      } else {
        const errorMessage =
          response.data?.togglePpdServiceStatus?.message || 'Failed to update service status';
        toast.error(errorMessage);
      }
    } catch (error: any) {
      const errorMessage = error?.message || 'An error occurred while updating the service status';
      toast.error(errorMessage);
      console.error('Toggle service status error:', error);
    } finally {
      setTogglingServiceId(null);
    }
  };

  const handleDownloadQr = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg || !activeService) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `service-qr-${activeService.id}.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = async () => {
    if (!shareUrl || !navigator?.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (error) {
      console.error('Copy link failed', error);
    }
  };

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

        {loading ? (
          <div className={styles.emptyState}>Loading services...</div>
        ) : filteredServices.length === 0 ? (
          <div className={styles.emptyState}>
            No services match your search.
          </div>
        ) : (
          <div className={styles.cardGrid}>
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                title={service.title}
                description={service.shortDescription}
                imageUrl={service.thumbnailUrl || globalImageOne.src}
                status={service.status}
                useCases={service.useCaseCount}
                serviceId={service.id}
                onCardClick={() => {
                  router.push(`/app/services/${service.id}`);
                }}
                menuItems={[
                  {
                    label: 'View Public Page',
                    icon: <i className="bi bi-eye" />,
                    onClick: () => {
                      router.push(
                       buildServicePublicPath({ id: service.id, title: service.title, slug: service.slug }) + '?view=owner'
                      );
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
                    label: isServiceActive(service.status) ? 'Disable' : 'Enable',
                    icon: <i className="bi bi-slash-circle" />,
                    onClick: () => handleToggleStatus(service),
                    disabled: togglingServiceId === service.id,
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
          <div className={modalStyles.qrCard} ref={qrContainerRef}>
            <QRCode value={shareUrl || 'https://worldtradex.com/services'} size={180} />
          </div>
          <div className={modalStyles.modalActions}>
            <button type="button" className={modalStyles.primaryButton} onClick={handleDownloadQr}>
              <i className="bi bi-download" />
              Download QR Code
            </button>
            <button
              type="button"
              className={modalStyles.secondaryButton}
              onClick={handleCopyLink}
            >
              <i className="bi bi-files" />
              {copied ? 'Copied' : 'Copy Link'}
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
            <button 
              type="button" 
              className={modalStyles.deleteConfirm}
              onClick={handleDeleteService}
              disabled={isDeleting}
            >
              {isDeleting ? 'Deleting...' : 'Delete Service'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default ServicesPage;
