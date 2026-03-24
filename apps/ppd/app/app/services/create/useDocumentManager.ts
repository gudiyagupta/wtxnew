import { useState, useRef, useEffect } from 'react';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import { DocumentItem } from '@wtx/shared/ui';
import {
  MAX_IMAGES,
  MAX_VIDEOS,
  MAX_IMAGE_SIZE,
  MAX_VIDEO_SIZE,
  MAX_COMPLIANCE_IMAGES,
  MAX_COMPLIANCE_PDFS,
  MAX_PDF_SIZE,
} from './constants';

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const makeDoc = (prefix: string, file: File): DocumentItem => ({
  id: makeId(prefix),
  file,
  name: file.name,
  url: URL.createObjectURL(file),
  type: file.type,
});

type FileKind = 'image' | 'video' | 'pdf' | 'other';

const getMediaType = (mimeType?: string) => {
  const type = mimeType ?? '';
  switch (true) {
    case type.startsWith('image/'):
      return 'image';
    case type.startsWith('video/'):
      return 'video';
    case type === 'application/pdf':
      return 'pdf';
    default:
      return 'image';
  }
};

const getFileKind = (mimeType?: string): FileKind => {
  const type = mimeType ?? '';
  switch (true) {
    case type.startsWith('image/'):
      return 'image';
    case type.startsWith('video/'):
      return 'video';
    case type === 'application/pdf':
      return 'pdf';
    default:
      return 'other';
  }
};

export const useDocumentManager = (
  initialDocs: DocumentItem[] = [],
  type: 'media' | 'compliance' = 'media'
) => {
  const [documents, setDocuments] = useState<DocumentItem[]>(initialDocs);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const docsRef = useRef<DocumentItem[]>(documents);

  useEffect(() => {
    docsRef.current = documents;
  }, [documents]);

  useEffect(() => {
    return () => {
      docsRef.current.forEach((doc) => doc.url && URL.revokeObjectURL(doc.url));
    };
  }, []);

  const uploadDocs = async (docs: DocumentItem[], label: string) => {
    const toastId = toast.loading(`Uploading ${label}...`);
    try {
      setIsUploading(true);
      const uploaded = await Promise.all(
        docs.map(async (doc) => {
          if (!doc.file) return doc;
          const ext = doc.file.name.split('.').pop() || 'bin';
          const key = `WTX-${Math.random().toString(36).substring(2, 15)}.${ext}`;
          const stored: any = await Storage.put(key, doc.file, { contentType: doc.file.type });
          const url = await Storage.get(stored.key, { level: 'public' });
          const cleanUrl = typeof url === 'string' ? url.split('?')[0] : doc.url;
          if (doc.url) URL.revokeObjectURL(doc.url);
          return {
            ...doc,
            id: stored.key,
            name: stored.key,
            type: getMediaType(doc.file.type),
            url: cleanUrl,
          };
        })
      );
      toast.success(`${label} uploaded`);
      return uploaded;
    } catch (err) {
      console.error(err);
      docs.forEach((doc) => doc.url && doc.url.startsWith('blob:') && URL.revokeObjectURL(doc.url));
      toast.error(`Failed to upload ${label}.`);
      return [];
    } finally {
      setIsUploading(false);
      toast.dismiss(toastId);
    }
  };

  const validateAndAddFiles = async (files: FileList | null) => {
    if (!files) return;
    setError('');
    const incoming = Array.from(files);
    const validDocs: DocumentItem[] = [];

    const counts = {
      image: documents.filter((doc) => doc.type?.startsWith('image')).length,
      video: documents.filter((doc) => doc.type?.startsWith('video')).length,
      pdf: documents.filter((doc) => doc.type === 'application/pdf').length,
    };

    const validateMedia = (file: File): string | null => {
      if (file.size === 0) return 'One or more files are empty (0 KB). Please upload valid files.';
      const kind = getFileKind(file.type);
      switch (kind) {
        case 'image':
          if (!['image/jpeg', 'image/png'].includes(file.type)) {
            return 'Only JPG or PNG images are supported.';
          }
          if (file.size > MAX_IMAGE_SIZE) return 'Images must be 5MB or smaller.';
          if (counts.image + 1 > MAX_IMAGES) return 'You can upload up to 10 images.';
          counts.image += 1;
          return null;
        case 'video':
          if (file.type !== 'video/mp4') return 'Only MP4 videos are supported.';
          if (file.size > MAX_VIDEO_SIZE) return 'Videos must be 50MB or smaller.';
          if (counts.video + 1 > MAX_VIDEOS) return 'You can upload up to 3 videos.';
          counts.video += 1;
          return null;
        default:
          return 'Only images (JPG/PNG) and videos (MP4) are supported.';
      }
    };

    const validateCompliance = (file: File): string | null => {
      if (file.size === 0) return 'One or more files are empty (0 KB). Please upload valid files.';
      const kind = getFileKind(file.type);
      switch (kind) {
        case 'pdf':
          if (file.size > MAX_PDF_SIZE) return 'PDF files must be 10MB or smaller.';
          if (counts.pdf + 1 > MAX_COMPLIANCE_PDFS) return 'You can upload up to 5 PDFs.';
          counts.pdf += 1;
          return null;
        case 'image':
          if (!['image/jpeg', 'image/png'].includes(file.type)) {
            return 'Only JPG or PNG images are supported.';
          }
          if (file.size > MAX_IMAGE_SIZE) return 'Images must be 5MB or smaller.';
          if (counts.image + 1 > MAX_COMPLIANCE_IMAGES) return 'You can upload up to 5 images.';
          counts.image += 1;
          return null;
        default:
          return 'Only PDF and image files are supported.';
      }
    };

    const validator = type === 'media' ? validateMedia : validateCompliance;

    for (const file of incoming) {
      const message = validator(file);
      if (message) {
        setError(message);
        return;
      }
      validDocs.push(makeDoc(type, file));
    }

    const uploaded = await uploadDocs(validDocs, type === 'media' ? 'service media' : 'compliance documents');
    if (uploaded.length) setDocuments((prev) => [...prev, ...uploaded]);
  };

  const removeDocument = (id: string) => {
    const target = documents.find((doc) => doc.id === id);
    if (target?.url) {
      URL.revokeObjectURL(target.url);
    }
    setDocuments(documents.filter((doc) => doc.id !== id));
  };

  return {
    documents,
    setDocuments,
    error,
    isUploading,
    inputRef,
    validateAndAddFiles,
    removeDocument,
  };
};
