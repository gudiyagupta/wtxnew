'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import ServiceForm, { ServiceFormData } from '../../create/service-form';
import { GET_PPD_SERVICE_BY_ID } from 'apps/ppd/graphql/queries';
import { useServiceDropdowns } from 'apps/ppd/hooks/useServiceDropdowns';

interface UseCase {
  id: string;
  serviceId: string;
  ppdId: string;
  title: string;
  productTypes: string[];
  orderSizeRange: string;
  marketGeography: string[];
  description: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface ServiceMedia {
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
}

interface ComplianceDocument {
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
}

interface ApiService {
  id: string;
  ppdId: string;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  slug: string;
  publicUrl: string;
  status: string;
  isDeleted: boolean;
  deletedAt?: string;
  useCases: UseCase[];
  serviceMedia: ServiceMedia[];
  complianceDocuments: ComplianceDocument[];
  createdAt: string;
  updatedAt: string;
}

const mapServiceToFormData = (service: ApiService): ServiceFormData => {
  return {
    title: service.title,
    shortDescription: service.shortDescription,
    detailDescription: service.detailedDescription,
    useCases: service.useCases.map((useCase) => ({
      id: useCase.id,
      title: useCase.title,
      orderSize: useCase.orderSizeRange,
      productTypes: useCase.productTypes,
      markets: useCase.marketGeography,
      description: useCase.description,
    })),
    serviceMedia: service.serviceMedia.map((media) => ({
      id: media.id,
      name: media.name,
      url: media.url,
      type: media.type,
      size: media.size,
      mimeType: media.mimeType,
    })),
    complianceDocs: service.complianceDocuments.map((doc) => ({
      id: doc.id,
      name: doc.name,
      url: doc.url,
      type: doc.type,
      size: doc.size,
      mimeType: doc.mimeType,
    })),
  };
};

const normalizeUseCaseIds = (
  useCase: UseCase,
  orderSizes: Array<{ id: string; name: string }>,
  productTypes: Array<{ id: string; name: string }>,
  marketGeographies: Array<{ id: string; name: string }>
) => {
  const orderSizeId = orderSizes.find((item) => item.id === useCase.orderSizeRange)?.id
    ?? orderSizes.find((item) => item.name === useCase.orderSizeRange)?.id
    ?? useCase.orderSizeRange;

  const normalizeList = (
    values: string[],
    options: Array<{ id: string; name: string }>
  ) => {
    return values.map((value) => {
      const byId = options.find((item) => item.id === value)?.id;
      if (byId) return byId;
      const byName = options.find((item) => item.name === value)?.id;
      return byName ?? value;
    });
  };

  return {
    ...useCase,
    orderSizeRange: orderSizeId,
    productTypes: normalizeList(useCase.productTypes, productTypes),
    marketGeography: normalizeList(useCase.marketGeography, marketGeographies),
  };
};

const EditServicePage = () => {
  const params = useParams();
  const serviceId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const { orderSizes, productTypes, marketGeographies, loading: dropdownsLoading } = useServiceDropdowns();

  const { data, loading, error } = useQuery(GET_PPD_SERVICE_BY_ID, {
    variables: {
      getPpdServiceByIdId: serviceId,
    },
    skip: !serviceId,
    fetchPolicy: 'cache-and-network',
  });

  const initialData = useMemo(() => {
    if (data?.getPpdServiceById?.success && data.getPpdServiceById.item) {
      const service = data.getPpdServiceById.item as ApiService;
      const normalizedService: ApiService = {
        ...service,
        useCases: service.useCases.map((useCase) =>
          normalizeUseCaseIds(useCase, orderSizes, productTypes, marketGeographies)
        ),
      };
      return mapServiceToFormData(normalizedService);
    }
    return null;
  }, [data, orderSizes, productTypes, marketGeographies]);

  if (!serviceId) {
    return <div className="error-message">Service ID not found</div>;
  }

  if (loading || dropdownsLoading) {
    return (
      <div className="error-message">
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <div style={{ fontSize: '16px', color: '#666' }}>Loading service details...</div>
        </div>
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="error-message">
        {error ? `Error loading service: ${error.message}` : 'Failed to load service'}
      </div>
    );
  }

  return <ServiceForm mode="edit" serviceId={serviceId} initialData={initialData} />;
};

export default EditServicePage;
