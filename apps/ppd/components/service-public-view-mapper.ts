'use client';

import { ServicePublicViewProps } from '@wtx/shared/ui';
import type { ApiService } from 'apps/ppd/types/ppd-services';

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

/**
 * Short format badge from the mime type, falling back to the file extension:
 * 'image/png' -> 'PNG', 'application/pdf' -> 'PDF'.
 */
const getFormatLabel = (name?: string, mimeType?: string) => {
  const mime = (mimeType || '').toLowerCase();
  if (mime.includes('pdf')) return 'PDF';
  if (mime.startsWith('image/')) {
    const subtype = mime.split('/')[1] || '';
    return (subtype === 'jpeg' ? 'jpg' : subtype).slice(0, 4).toUpperCase();
  }
  const extension = (name || '').split('.').pop() || '';
  return extension && extension !== name ? extension.slice(0, 4).toUpperCase() : 'DOC';
};

/** Human-readable file kind for the subtext line. */
const getTypeLabel = (mimeType?: string) => {
  const mime = (mimeType || '').toLowerCase();
  if (mime.includes('pdf')) return 'PDF Document';
  if (mime.startsWith('image/')) return 'Image';
  return 'Document';
};

/** Initials for the logo fallback: 'Kai Soto' -> 'KS'. */
const getInitials = (name: string) => {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('');
  return (initials || name.slice(0, 2)).toUpperCase();
};

/** First name for the CTA so the button stays short: 'Kai Soto' -> 'Kai'. */
const getFirstName = (name: string) => name.trim().split(/\s+/)[0] || name;

export const mapServiceToPublicViewBase = (service: ApiService): ServicePublicViewProps => {
  // The card shows the PPD who owns the service, not the platform.
  const providerName = service.ppdInfo?.name?.trim() || 'World TradeX PPD';

  return {
    service: {
      title: service.title,
      summary: service.shortDescription,
      description: service.detailedDescription,
    },
    provider: {
      name: providerName,
      logoText: getInitials(providerName),
      logoUrl: service.ppdInfo?.logoUrl || undefined,
      note: `Interested in this service? Contact ${providerName}.`,
      ctaLabel: `Contact ${getFirstName(providerName)}`,
    },
    useCases: service.useCases.map((useCase) => ({
      id: useCase.id,
      title: useCase.title,
      description: useCase.description,
      orderSize: useCase.orderSizeRange,
      market: useCase.marketGeography?.join(', '),
      tags: useCase.productTypes,
    })),
    // No `title`: media.name is the raw S3 filename ('WTX-biuqlfdgvjd.jpg'), which
    // is noise to a buyer. Omitting it drops the caption under each tile.
    gallery: service.serviceMedia.map((media) => ({
      id: media.id,
      imageUrl: media.url,
    })),
    complianceDocs: service.complianceDocuments.map((doc, index) => {
      const sizeLabel = formatBytes(doc.size);
      const typeLabel = getTypeLabel(doc.mimeType);
      return {
        id: doc.id,
        // S3 filenames ('WTX-9son7x7do5a.png') mean nothing to a buyer, so label
        // the certificates by position instead.
        name: `Certificate-${index + 1}`,
        url: doc.url,
        formatLabel: getFormatLabel(doc.name, doc.mimeType),
        sizeLabel: sizeLabel ? `${typeLabel} - ${sizeLabel}` : typeLabel,
        statusLabel: 'Verified',
      };
    }),
  };
};

export const isServiceActive = (status?: string | null) => {
  return (status ?? '').toLowerCase() === 'active';
};
