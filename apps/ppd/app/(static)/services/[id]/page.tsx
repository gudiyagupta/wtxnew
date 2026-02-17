'use client';

import { useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { ServicePublicView } from '@wtx/shared/ui';
import { GET_MORE_PPD_SERVICES, GET_PUBLIC_PPD_SERVICE } from 'apps/ppd/graphql/queries';
import PpdServiceUnavailablePage from 'apps/ppd/components/service-unavailable';
import {
  ApiService,
  isServiceActive,
  mapServiceToPublicViewBase,
} from 'apps/ppd/components/service-public-view-mapper';

const PublicServicePage = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const viewMode = searchParams?.get('view');
  const isOwnerView = viewMode === 'owner';
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const serviceId = rawId?.includes('-') ? rawId.split('-').slice(-1)[0] : rawId;
  const { data, loading, error } = useQuery(GET_PUBLIC_PPD_SERVICE, {
    variables: {
      serviceId: serviceId,
    },
    skip: !serviceId,
    context: { clientName: 'public' },
    fetchPolicy: 'cache-and-network',
  });

  const service = data?.getPublicPpdService?.item as ApiService | undefined;
  const { data: moreServicesData } = useQuery(GET_MORE_PPD_SERVICES, {
    variables: {
      ppdId: service?.ppdId ?? '',
      excludeServiceId: service?.id ?? null,
      limit: 5,
    },
    skip: !service?.ppdId,
    context: { clientName: 'public' },
    fetchPolicy: 'cache-and-network',
  });

  const viewData = useMemo(() => {
    if (!service) return null;
    const relatedItems = moreServicesData?.getMorePpdServices?.items ?? [];
    return {
      ...mapServiceToPublicViewBase(service),
      showPreviewBar: isOwnerView,
      showPreviewBack: isOwnerView,
      previewLabel: 'Preview Mode',
      backHref: '/app/services',
      backLabel: 'Back to Services',
      actionLabel: 'Actions',
      actionItems: isOwnerView
        ? [
            { label: 'Manage Service', onClick: () => {}, disabled: true },
            { label: 'Share', onClick: () => {}, disabled: true },
            { label: 'Edit Service', onClick: () => {}, disabled: true },
            { label: 'Disable', onClick: () => {}, disabled: true },
            { label: 'Delete', onClick: () => {}, disabled: true, danger: true },
          ]
        : undefined,
      relatedServices: relatedItems.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.shortDescription,
        imageUrl: item.thumbnailUrl,
      })),
    };
  }, [service, moreServicesData, isOwnerView]);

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
    return (
      <PpdServiceUnavailablePage
        showButton={isOwnerView}
        buttonText="Back to Services"
        buttonHref="/app/services"
      />
    );
  }

  return (
    <>
      {viewData && <ServicePublicView {...viewData} />}
    </>
  );
};

export default PublicServicePage;
