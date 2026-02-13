'use client';

import { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useMutation } from '@apollo/client';
import QRCode from 'react-qr-code';
import { Modal, ServicePublicView, ServicePublicViewProps } from '@wtx/shared/ui';
import manufacturingImage from 'apps/ppd/assets/manufacturing.jpg';
import globalImageOne from 'apps/ppd/assets/ppd_global-1.jpeg';
import globalImageTwo from 'apps/ppd/assets/ppd_global-2.jpeg';
import orderPlacementImage from 'apps/ppd/assets/order_placement.jpg';
import backgroundImage from 'apps/ppd/assets/background.jpeg';
import modalStyles from 'libs/shared/ui/src/lib/modal/service-modals.module.css';
import { DELETE_PPD_SERVICE } from 'apps/ppd/graphql/mutation/services';

const buildPublicServiceData = (
  serviceId: string,
  onShare: () => void,
  onDelete: () => void
): ServicePublicViewProps => {
  if (serviceId === 'srv-001') {
    return {
      actionItems: [
        { label: 'Manage Service', onClick: () => {}, disabled: true },
        { label: 'Share', onClick: onShare, icon: <i className="bi bi-share" /> },
        {
          label: 'Edit Service',
          onClick: () => {
            window.location.href = `/app/services/${serviceId}/edit`;
          },
          icon: <i className="bi bi-pencil-square" />,
        },
        { label: 'Disable', onClick: () => {}, icon: <i className="bi bi-slash-circle" /> },
        { label: 'Delete', onClick: onDelete, icon: <i className="bi bi-trash" />, danger: true },
      ],
      service: {
        category: 'Packers, Processors & Distributors',
        title: 'Export-Ready Juice Bottling & Labeling',
        summary:
          'Complete bottling solution for fruit juices including pasteurization and export-compliant labeling.',
        description:
          'Our facility offers end-to-end bottling services for fruit juices, nectars, and functional beverages. We handle everything from raw material intake to final packaging. Our line is equipped with flash pasteurization technology to ensure shelf stability without compromising flavor. We specialize in export compliance, offering multi-language labeling and nutritional analysis to meet FDA and EU standards. Capacity allows for runs from 1,000 to 50,000 units per shift.',
      },
      provider: {
        name: 'ATZ Packaging Pvt. Ltd',
        logoText: 'ATZ',
        note: 'Interested in this service? Contact PPD.',
        ctaLabel: 'Contact PPD',
      },
      useCases: [
        {
          id: 'usecase-public-1',
          title: 'Organic Orange Juice for EU Market',
          orderSize: 'Medium Scale',
          market: 'Europe',
          tags: ['Beverages', 'Fruits'],
          description:
            'Processing raw organic oranges into pasteurized juice, bottled in 500ml glass bottles with EU-compliant organic certification labeling.',
        },
        {
          id: 'usecase-public-2',
          title: 'Functional Energy Shots - Pilot Run',
          orderSize: 'Small Batch',
          market: 'USA',
          tags: ['Beverages'],
          description:
            'Pilot-scale run for energy shot blends, glass vial packaging, and export-ready cartons with serialized labels.',
        },
      ],
      gallery: [
        {
          id: 'gallery-1',
          imageUrl: manufacturingImage.src,
          title: 'Bottling Line',
        },
        {
          id: 'gallery-2',
          imageUrl: orderPlacementImage.src,
          title: 'Packaging Floor',
        },
      ],
      complianceDocs: [
        {
          id: 'doc-1',
          name: 'ISO 22000 Certificate.pdf',
          sizeLabel: 'PDF Document • 2.4 MB',
          statusLabel: 'Verified',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png',
        },
        {
          id: 'doc-2',
          name: 'Organic Handling Plan.pdf',
          sizeLabel: 'PDF Document • 2.4 MB',
          statusLabel: 'Verified',
          url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png',
        },
      ],
      relatedServices: [
        {
          id: 'srv-002',
          title: 'Dehydrated Fruit Snacks',
          description: 'Production of healthy dehydrated fruit snacks with no added sugar.',
          imageUrl: backgroundImage.src,
        },
        {
          id: 'srv-003',
          title: 'Cold Storage & Blast Freezing',
          description: 'Industrial scale blast freezing and cold storage for perishable goods.',
          imageUrl: orderPlacementImage.src,
        },
        {
          id: 'srv-004',
          title: 'Bulk Grain Processing & Packaging',
          description: 'Cleaning, sorting, and packaging of grains and pulses for wholesale distribution.',
          imageUrl: globalImageTwo.src,
        },
      ],
    };
  }

  return {
    actionItems: [
      { label: 'Manage Service', onClick: () => {}, disabled: true },
      { label: 'Share', onClick: onShare, icon: <i className="bi bi-share" /> },
      {
        label: 'Edit Service',
        onClick: () => {
          window.location.href = `/app/services/${serviceId}/edit`;
        },
        icon: <i className="bi bi-pencil-square" />,
      },
      { label: 'Disable', onClick: () => {}, icon: <i className="bi bi-slash-circle" /> },
      { label: 'Delete', onClick: onDelete, icon: <i className="bi bi-trash" />, danger: true },
    ],
    service: {
      category: 'Trade Compliance',
      title: 'Export Documentation & Compliance',
      summary: 'End-to-end documentation support, customs clearance guidance, and trade compliance checks.',
      description:
        'Support for trade documentation, customs clearance prep, and export compliance checks tailored to destination requirements.',
    },
    provider: {
      name: 'World TradeX PPD',
      logoText: 'PPD',
      note: 'Interested in this service? Contact PPD.',
      ctaLabel: 'Contact PPD',
    },
    useCases: [
      {
        id: 'usecase-public-3',
        title: 'Customs Clearance Prep',
        orderSize: 'Sample',
        market: 'Global',
        tags: ['Compliance', 'Documentation'],
        description: 'Document verification and HS code validation for multi-modal exports.',
      },
    ],
    gallery: [
      {
        id: 'gallery-3',
        imageUrl: globalImageOne.src,
        title: 'Documentation Support',
      },
    ],
    complianceDocs: [
      {
        id: 'doc-3',
        name: 'Trade Compliance Checklist.pdf',
        sizeLabel: 'PDF Document • 1.1 MB',
        statusLabel: 'Verified',
        url: 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png',
      },
    ],
    relatedServices: [
      {
        id: 'srv-005',
        title: 'Global Distribution Network',
        description: 'Access to distribution partners with cold-chain and last-mile capabilities.',
        imageUrl: globalImageTwo.src,
      },
    ],
  };
};

const PublicServicePage = () => {
  const params = useParams();
  const router = useRouter();
  const serviceId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteService] = useMutation(DELETE_PPD_SERVICE);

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
        // Redirect after successful deletion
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

  const data = useMemo(
    () =>
      buildPublicServiceData(
        serviceId ?? 'unknown',
        () => setIsShareOpen(true),
        () => setIsDeleteOpen(true)
      ),
    [serviceId]
  );

  return (
    <>
      <ServicePublicView {...data} />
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
        contentClassName={modalStyles.modalRoot}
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
    </>
  );
};

export default PublicServicePage;
