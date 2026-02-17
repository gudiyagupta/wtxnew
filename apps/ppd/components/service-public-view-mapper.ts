'use client';

import { ServicePublicViewProps } from '@wtx/shared/ui';

export type UseCase = {
  id: string;
  title: string;
  productTypes: string[];
  orderSizeRange: string;
  marketGeography: string[];
  description: string;
};

export type ServiceMedia = {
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

export type ComplianceDocument = {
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

export type ApiService = {
  id: string;
  ppdId?: string | null;
  title: string;
  shortDescription: string;
  detailedDescription: string;
  slug: string;
  publicUrl: string;
  status: string;
  useCases: UseCase[];
  serviceMedia: ServiceMedia[];
  complianceDocuments: ComplianceDocument[];
  ppdInfo?: {
    id: string;
    name: string;
    logoUrl?: string;
  };
  isOwner?: boolean;
  isAvailable?: boolean;
  unavailableReason?: string;
  viewMode?: string;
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

export const mapServiceToPublicViewBase = (service: ApiService): ServicePublicViewProps => {
  return {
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

export const isServiceActive = (status?: string | null) => {
  return (status ?? '').toLowerCase() === 'active';
};
