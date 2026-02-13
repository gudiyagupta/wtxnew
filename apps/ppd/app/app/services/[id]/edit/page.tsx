'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@apollo/client';
import ServiceForm, { ServiceFormData } from '../../create/service-form';
import { GET_PPD_SERVICE_BY_ID } from 'apps/ppd/graphql/queries';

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

const EditServicePage = () => {
  const params = useParams();
  const serviceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const { data, loading, error } = useQuery(GET_PPD_SERVICE_BY_ID, {
    variables: {
      getPpdServiceByIdId: serviceId,
    },
    skip: !serviceId,
    fetchPolicy: 'cache-and-network',
  });

  const initialData = useMemo(() => {
    if (data?.getPpdServiceById?.success && data.getPpdServiceById.item) {
      return mapServiceToFormData(data.getPpdServiceById.item);
    }
    return null;
  }, [data]);

  if (!serviceId) {
    return <div className="error-message">Service ID not found</div>;
  }

  if (loading) {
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
