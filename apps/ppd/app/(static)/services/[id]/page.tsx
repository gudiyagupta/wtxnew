'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation, useQuery } from '@apollo/client';
import QRCode from 'react-qr-code';
import { Modal, ServicePublicView, ServicePublicViewProps } from '@wtx/shared/ui';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import { DELETE_PPD_SERVICE, TOGGLE_PPD_SERVICE_STATUS } from 'apps/ppd/graphql/mutation/services';
import { GET_PPD_SERVICE_BY_ID } from 'apps/ppd/graphql/queries';
import PpdServiceUnavailablePage from 'apps/ppd/components/service-unavailable';

type UseCase = {
  id: string;
  title: string;
  productTypes: string[];
  orderSizeRange: string;
  marketGeography: string[];
  description: string;
};

type ServiceMedia = {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
  mimeType: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  displayOrder: number;
  uploadedAt: string;
};

type ComplianceDocument = {
  id: string;
  url: string;
  name: string;
  type: string;
  size: number;
  mimeType: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  displayOrder: number;
  uploadedAt: string;
};

type ApiService = {
  id: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  slug: string;
  publicUrl: string;
  status: string;
  useCases: UseCase[];
  serviceMedia: ServiceMedia[];
  complianceDocuments: ComplianceDocument[];
};

const formatBytes = (bytes?: number) => {
  if (!bytes || bytes <= 0) return undefined;
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`;
};

const isServiceActive = (status?: string | null) => {
  return (status ?? '').toLowerCase() === 'active';
};

const mapServiceToPublicView = (
  service: ApiService,
  onShare: () => void,
  onDelete: () => void,
  onToggleStatus: () => void
): ServicePublicViewProps => {
  return {
    actionItems: [
      { label: 'Manage Service', onClick: () => {}, disabled: true },
      { label: 'Share', onClick: onShare, icon: <i className="bi bi-share" /> },
      {
        label: 'Edit Service',
        onClick: () => {
          window.location.href = `/app/services/${service.id}/edit`;
        },
        icon: <i className="bi bi-pencil-square" />,
      },
      {
        label: isServiceActive(service.status) ? 'Disable' : 'Enable',
        onClick: onToggleStatus,
        icon: <i className="bi bi-slash-circle" />,
      },
      { label: 'Delete', onClick: onDelete, icon: <i className="bi bi-trash" />, danger: true },
    ],
    service: {
      title: service.title,
      summary: service.shortDescription,
      description: service.detailedDescription,
    },
    provider: {
      name: 'World TradeX PPD',
      logoText: 'PPD',
      note: 'Interested in this service? Contact PPD.',
      ctaLabel: 'Contact PPD',
    },
    useCases: service.useCases.map((useCase) => ({
      id: useCase.id,
      title: useCase.title,
      description: useCase.description,
      orderSize: useCase.orderSizeRange,
      market: useCase.marketGeography?.join(', '),
      tags: useCase.productTypes,
    })),
    gallery: service.serviceMedia.map((media) => ({
      id: media.id,
      imageUrl: media.url,
      title: media.name,
    })),
    complianceDocs: service.complianceDocuments.map((doc) => {
      const sizeLabel = formatBytes(doc.size);
      const typeLabel = doc.mimeType?.includes('pdf') ? 'PDF Document' : 'Document';
      return {
        id: doc.id,
        name: doc.name,
        url: doc.url,
        sizeLabel: sizeLabel ? `${typeLabel} - ${sizeLabel}` : typeLabel,
        statusLabel: 'Verified',
      };
    }),
  };
};

const PublicServicePage = () => {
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

  const shareUrl = useMemo(() => {
    if (!serviceId) return '';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/services/${serviceId}`;
  }, [serviceId]);

  const service = data?.getPpdServiceById?.item as ApiService | undefined;

  const handleToggleStatus = async () => {
    if (!service) return;
    const nextStatus = isServiceActive(service.status) ? 'InActive' : 'Active';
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
    return mapServiceToPublicView(
      service,
      () => setIsShareOpen(true),
      () => setIsDeleteOpen(true),
      handleToggleStatus
    );
  }, [service]);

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

  if (!isServiceActive(service.status)) {
    return <PpdServiceUnavailablePage />;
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

export default PublicServicePage;
