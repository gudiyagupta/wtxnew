'use client';

import { useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { ServicePublicView } from '@wtx/shared/ui';
import { BUYER_URL } from 'apps/ppd/constants/env';
import { GET_MORE_PPD_SERVICES, GET_PUBLIC_PPD_SERVICE } from 'apps/ppd/graphql/queries';
import { ServiceUnavailable as PpdServiceUnavailablePage } from 'apps/ppd/components/service-unavailable';
import {
  isServiceActive,
  mapServiceToPublicViewBase,
} from 'apps/ppd/components/service-public-view-mapper';
import type { ApiService } from 'apps/ppd/types/ppd-services';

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
      limit: 50,
    },
    skip: !service?.ppdId,
    context: { clientName: 'public' },
    fetchPolicy: 'cache-and-network',
  });

  const getPublicHref = (rawHref?: string | null) => {
    if (!rawHref) return undefined;
    if (!isOwnerView) return rawHref;
    const joiner = rawHref.includes('?') ? '&' : '?';
    return `${rawHref}${joiner}view=owner`;
  };

  const canContact = !isOwnerView;

  const handleContactPpd = () => {
    if (!service) return;
    const ppdId = service.ppdId ?? service.ppdInfo?.id ?? '';
    const name = service.ppdInfo?.name || 'PPD';
    const image = service.ppdInfo?.logoUrl || '';

    const params = new URLSearchParams();
    if (ppdId) params.set('ppdId', ppdId);
    if (name) params.set('name', name);
    if (image) params.set('image', image);
    const query = params.toString();

    const messagePath = `/app/message${query ? `?${query}` : ''}`;
    const baseUrl = (BUYER_URL || '').replace(/\/+$/, '');
    const loginUrl = baseUrl
      ? `${baseUrl}/login?redirect=${encodeURIComponent(messagePath)}`
      : `/login?redirect=${encodeURIComponent(messagePath)}`;
    window.location.href = loginUrl;
  };
  const viewData = useMemo(() => {
    if (!service) return null;
    const relatedItems = moreServicesData?.getMorePpdServices?.items ?? [];
    const baseView = mapServiceToPublicViewBase(service);
    return {
      ...baseView,
      provider: {
        ...baseView.provider,
        onCtaClick: canContact ? handleContactPpd : undefined,
      },
      showProviderCta: true,
      providerCtaDisabled: !canContact,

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
        href: getPublicHref(item.publicUrl ?? item.slug) ?? `/app/services/${item.id}`,
      })),
    };
  }, [service, moreServicesData, isOwnerView, canContact]);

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









