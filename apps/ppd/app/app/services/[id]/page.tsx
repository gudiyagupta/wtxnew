'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { Modal, ServicePublicView, ShareLinkModal } from '@wtx/shared/ui';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import { DELETE_PPD_SERVICE, GET_MORE_PPD_SERVICES, GET_PPD_SERVICE_BY_ID, TOGGLE_PPD_SERVICE_STATUS } from '../service-queries';
import {
  isServiceActive,
  mapServiceToPublicViewBase,
} from 'apps/ppd/components/service-public-view-mapper';
import type { ApiService } from 'apps/ppd/types/ppd-services';
import { ServiceDetailSkeleton } from 'apps/ppd/components/skeletons/service-detail-skeleton';

const ServiceDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const serviceId = rawId?.includes('-') ? rawId.split('-').slice(-1)[0] : rawId;
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteService] = useMutation(DELETE_PPD_SERVICE);
  const [toggleServiceStatus] = useMutation(TOGGLE_PPD_SERVICE_STATUS);
  const { data, loading, error, refetch } = useQuery(GET_PPD_SERVICE_BY_ID, {
    variables: {
      getPpdServiceByIdId: serviceId,
    },
    skip: !serviceId,
    fetchPolicy: 'cache-and-network',
  });

  const service = data?.getPpdServiceById?.item as ApiService | undefined;
  const { data: moreServicesData } = useQuery(GET_MORE_PPD_SERVICES, {
    variables: {
      ppdId: service?.ppdId ?? '',
      excludeServiceId: service?.id ?? null,
      limit: 50,
    },
    skip: !service?.ppdId,
    fetchPolicy: 'cache-and-network',
  });
  const handleDeleteService = async () => {
    if (!serviceId) return;

    setIsDeleting(true);
    try {
      const response = await deleteService({
        variables: {
          deletePpdServiceId: serviceId,
        },
      });

      if (response.data?.deletePpdService?.success) {
        toast.success(response.data.deletePpdService.message || 'Service deleted successfully');
        setIsDeleteOpen(false);
        setTimeout(() => {
          router.push('/app/services');
        }, 1000);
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

  const handleToggleStatus = async () => {
    if (!service) return;
    const nextStatus = isServiceActive(service.status) ? 'inactive' : 'active';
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
    }
  };

  const shareUrl = useMemo(() => {
    return service?.slug || '';
  }, [service?.slug]);

  const viewData = useMemo(() => {
    if (!service) return null;
    const relatedItems = moreServicesData?.getMorePpdServices?.items ?? [];
    const baseView = mapServiceToPublicViewBase(service);

    return {
      ...baseView,
      provider: {
        ...baseView.provider,
        name: service.ppdInfo?.name || baseView.provider.name,
        logoUrl: service.ppdInfo?.logoUrl || undefined,
      },
      showPreviewBar: true,
      backHref: '/app/services',
      backLabel: 'Back to Services',
      actionLabel: 'Actions',
      showProviderCta: true,
      providerCtaDisabled: true,
      actionItems: [
        { label: 'Manage Service', onClick: () => {}, disabled: true },
        { label: 'Share', onClick: () => setIsShareOpen(true), icon: <i className="bi bi-share" /> },
        {
          label: 'Edit Service',
          onClick: () => {
            const backTo = encodeURIComponent(`/app/services/${service.id}`);
            window.location.href = `/app/services/${service.id}/edit?backTo=${backTo}`;
          },
          icon: <i className="bi bi-pencil-square" />,
        },
        {
          label: isServiceActive(service.status) ? 'Disable' : 'Enable',
          onClick: handleToggleStatus,
          icon: isServiceActive(service.status) ? (
            <i className="bi bi-slash-circle" />
          ) : (
            <i className="bi bi-check-circle" />
          ),
        },
        { label: 'Delete', onClick: () => setIsDeleteOpen(true), icon: <i className="bi bi-trash" />, danger: true },
      ],
      relatedServices: relatedItems.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.shortDescription,
        imageUrl: item.thumbnailUrl,
        href: `/app/services/${item.id}`,
      })),
    };
  }, [service, moreServicesData]);

  if (!serviceId) {
    return <div className="error-message">Service ID not found</div>;
  }

  if (loading) {
    return <ServiceDetailSkeleton />;
  }

  if (error || !service) {
    return (
      <div className="error-message">
        {error ? `Error loading service: ${error.message}` : 'Failed to load service'}
      </div>
    );
  }

  return (
    <>
      {viewData && <ServicePublicView {...viewData} />}
      <ShareLinkModal
        open={isShareOpen}
        setIsOpen={setIsShareOpen}
        contentClassName={modalStyles.modalRoot}
        title="Share Service Site"
        subtitle="Share your service link with customers to start selling."
        shareUrl={shareUrl}
        downloadFileName={service ? `service-qr-${service.id}.png` : 'service-qr.png'}
        copyToastMessage="Service link copied. You can share this with customers."
      />

      <Modal
        open={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
        contentClassName={modalStyles.modalRoot}
        contentStyle={{ width: 'auto', maxWidth: '560px' }}
      >
        <div className={modalStyles.deleteBody}>
          <div className={modalStyles.modalHeader}>
            <h3 className={modalStyles.modalTitle}>Are you absolutely sure?</h3>
            <button type="button" className={modalStyles.modalClose} onClick={() => setIsDeleteOpen(false)}>
              x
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
    </>
  );
};

export default ServiceDetailPage;
