import { DocumentItem } from '@wtx/shared/ui';

export const getMediaType = (mimeType?: string) => {
  if (!mimeType) return 'image';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/pdf') return 'pdf';
  return 'image';
};

export const mapDocumentsToMediaInput = (docs: DocumentItem[]) =>
  docs.map((doc, index) => ({
    id: doc.id,
    url: doc.url,
    type: getMediaType(doc.file?.type ?? doc.type),
    name: doc.name ?? doc.file?.name,
    mimeType: doc.file?.type ?? doc.type,
    size: doc.file?.size,
    durationSeconds: undefined,
    displayOrder: index,
    thumbnailUrl: undefined,
  }));
