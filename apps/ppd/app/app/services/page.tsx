'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Modal,
  ServiceCard,
  ShareLinkModal,
  SkeletonBone,
  EmptyState,
  EMPTY_STATE_MESSAGES,
} from '@wtx/shared/ui';
import { ServiceCardSkeletonGrid } from 'apps/ppd/components/skeletons/service-card-skeleton';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import globalImageOne from 'apps/ppd/assets/ppd_global-1.jpeg';
import type { ServiceItem } from 'apps/ppd/types/ppd-services';
import {
  pageEnterVariants,
  pageChildVariants,
  listSoftenVariants,
  contentRevealVariants,
  cardExitVariants,
  zeroResultsVariants,
} from 'apps/ppd/utils/motionVariants';
import styles from './services.module.css';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import { DELETE_PPD_SERVICE, GET_PPD_SERVICES, TOGGLE_PPD_SERVICE_STATUS } from './service-queries';

const ServicesPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'inactive'>('');
  const [hasFetched, setHasFetched] = useState(false);
  const router = useRouter();
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [togglingServiceId, setTogglingServiceId] = useState<string | null>(null);
  const statusVariable = statusFilter || undefined;
  const { data, loading, refetch } = useQuery(GET_PPD_SERVICES, {
    variables: { page: 1, limit: 10, status: statusVariable },
    fetchPolicy: 'network-only',
    onCompleted: () => setHasFetched(true),
  });
  const [deleteService] = useMutation(DELETE_PPD_SERVICE);
  const [toggleServiceStatus] = useMutation(TOGGLE_PPD_SERVICE_STATUS);

  const shareUrl = useMemo(() => {
    if (!activeService) return '';
    return activeService.slug || '';
  }, [activeService]);

  const isServiceActive = (status?: string | null) => {
    return (status ?? '').toLowerCase() === 'active';
  };

  const services = useMemo<ServiceItem[]>(() => {
    return data?.getPpdServices?.items ?? [];
  }, [data]);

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

  const isSoftening = loading && filteredServices.length > 0;
  const noResults = !loading && hasFetched && filteredServices.length === 0;
  const isInitialLoading = loading && !hasFetched;
  const isFiltered = searchTerm.trim().length > 0 || statusFilter !== '';

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
  };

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

  return (
    <motion.section
      className={styles.container}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <div className={styles.inner}>
        <motion.header className={styles.header} variants={pageChildVariants}>
          <h2 className={styles.pageTitle}>Services</h2>
          <p className={styles.pageSubtitle}>
            Manage your service offerings and capabilities.
          </p>
        </motion.header>

        <motion.div className={styles.toolbar} variants={pageChildVariants}>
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
          <div className={styles.filterControl}>
            <select
              className={styles.filterSelect}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as '' | 'active' | 'inactive')}
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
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
        </motion.div>

        <motion.div className={styles.resultsRow} variants={pageChildVariants}>
          <div className={styles.resultsCount}>
            {isInitialLoading ? (
              <>
                <SkeletonBone
                  width={28}
                  height={18}
                  radius={6}
                  style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: 6 }}
                />
                Records Found
              </>
            ) : (
              `${filteredServices.length} Records Found`
            )}
          </div>
        </motion.div>

        <motion.div variants={pageChildVariants}>
        <motion.div
          variants={listSoftenVariants}
          animate={isSoftening ? 'transitioning' : 'idle'}
          style={{ willChange: 'opacity' }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {loading && !hasFetched ? (
              <motion.div
                key="services-loading"
                variants={contentRevealVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, y: -4, filter: 'blur(1px)', transition: { duration: 0.2 } }}
              >
                <ServiceCardSkeletonGrid className={styles.cardGrid} />
              </motion.div>
            ) : noResults ? (
              <motion.div
                key="services-empty"
                variants={zeroResultsVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <EmptyState
                  message={isFiltered ? 'No matching services' : 'No services yet'}
                  description={
                    isFiltered
                      ? EMPTY_STATE_MESSAGES.noSearchResults.description
                      : EMPTY_STATE_MESSAGES.services.description
                  }
                  cta={
                    isFiltered ? (
                      <button
                        type="button"
                        className={styles.clearButton}
                        onClick={clearFilters}
                      >
                        Clear search
                      </button>
                    ) : undefined
                  }
                />
              </motion.div>
            ) : (
              <motion.div key="services-grid">
              <div className={styles.cardGrid}>
            {filteredServices.map((service, index) => (
              <motion.div
                key={service.id}
                custom={index}
                variants={cardExitVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                layout
                layoutId={service.id}
                style={{ willChange: 'transform, opacity' }}
              >
              <ServiceCard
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
                      router.push(`${service.slug}?view=owner`);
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
                    icon: isServiceActive(service.status) ? (
                      <i className="bi bi-slash-circle" />
                    ) : (
                      <i className="bi bi-check-circle" />
                    ),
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
              </motion.div>
            ))}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        </motion.div>
      </div>

      <ShareLinkModal
        open={isShareOpen}
        setIsOpen={setIsShareOpen}
        title="Share Service Site"
        subtitle="Share your service link with customers to start selling."
        shareUrl={shareUrl}
        downloadFileName={activeService ? `service-qr-${activeService.id}.png` : 'service-qr.png'}
        copyToastMessage="Service link copied. You can share this with customers."
      />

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
    </motion.section>
  );
};

export default ServicesPage;
