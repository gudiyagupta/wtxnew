'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { ServicePublicView } from '@wtx/shared/ui';
import { GET_MORE_PPD_SERVICES, GET_PPD_SERVICE_BY_ID } from 'apps/ppd/graphql/queries';
import PpdServiceUnavailablePage from 'apps/ppd/components/service-unavailable';
import {
  ApiService,
  isServiceActive,
  mapServiceToPublicViewBase,
} from 'apps/ppd/components/service-public-view-mapper';

const PublicServicePage = () => {
  const params = useParams();
  const rawId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const serviceId = rawId?.includes('-') ? rawId.split('-').slice(-1)[0] : rawId;
  const { data, loading, error } = useQuery(GET_PPD_SERVICE_BY_ID, {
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

  const viewData = useMemo(() => {
    if (!service) return null;
    const relatedItems = moreServicesData?.getMorePpdServices?.items ?? [];
    return {
      ...mapServiceToPublicViewBase(service),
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

  if (!isServiceActive(service.status)) {
    return <PpdServiceUnavailablePage />;
  }

  return (
    <>
      {viewData && <ServicePublicView {...viewData} showPreviewBar={false} />}
    </>
  );
};

export default PublicServicePage;
