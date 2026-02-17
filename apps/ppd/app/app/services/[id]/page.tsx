'use client';

import { useMemo, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import QRCode from 'react-qr-code';
import { Modal, ServicePublicView } from '@wtx/shared/ui';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import { DELETE_PPD_SERVICE, TOGGLE_PPD_SERVICE_STATUS } from 'apps/ppd/graphql/mutation/services';
import { GET_MORE_PPD_SERVICES, GET_PPD_SERVICE_BY_ID } from 'apps/ppd/graphql/queries';
import {
  ApiService,
  isServiceActive,
  mapServiceToPublicViewBase,
} from 'apps/ppd/components/service-public-view-mapper';
import { buildServicePublicUrl } from 'apps/ppd/utils/serviceSlug';

const ServiceDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const serviceId = rawId?.includes('-') ? rawId.split('-').slice(-1)[0] : rawId;
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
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
      limit: 5,
    },
    skip: !service?.ppdId,
    fetchPolicy: 'cache-and-network',
  });

  const shareUrl = useMemo(() => {
    if (!serviceId) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return buildServicePublicUrl(
      { id: serviceId, title: service?.title, slug: service?.slug },
      origin
    );
  }, [serviceId, service?.slug, service?.title]);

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

  const handleDownloadQr = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg || !service) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `service-qr-${service.id}.svg`;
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

  const viewData = useMemo(() => {
    if (!service) return null;
    const relatedItems = moreServicesData?.getMorePpdServices?.items ?? [];
    return {
      ...mapServiceToPublicViewBase(service),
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
            window.location.href = `/app/services/${service.id}/edit`;
          },
          icon: <i className="bi bi-pencil-square" />,
        },
        {
          label: isServiceActive(service.status) ? 'Disable' : 'Enable',
          onClick: handleToggleStatus,
          icon: <i className="bi bi-slash-circle" />,
        },
        { label: 'Delete', onClick: () => setIsDeleteOpen(true), icon: <i className="bi bi-trash" />, danger: true },
      ],
      relatedServices: relatedItems.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.shortDescription,
        imageUrl: item.thumbnailUrl,
      })),
    };
  }, [service, moreServicesData]);

  if (!serviceId) {
    return <div className="error-message">Service ID not found</div>;
  }

  if (loading) {
    return <div className="error-message">Loading service...</div>;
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
      <Modal
        open={isShareOpen}
        setIsOpen={setIsShareOpen}
        contentClassName={modalStyles.modalRoot}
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
              x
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
