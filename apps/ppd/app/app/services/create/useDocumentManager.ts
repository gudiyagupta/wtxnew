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

const getMediaType = (mimeType?: string) => {
  if (!mimeType) return 'image';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType === 'application/pdf') return 'pdf';
  return 'image';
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

    if (type === 'media') {
      let imageCount = documents.filter((doc) => doc.type?.startsWith('image')).length;
      let videoCount = documents.filter((doc) => doc.type?.startsWith('video')).length;

      for (const file of incoming) {
        if (file.size === 0) {
          setError('One or more files are empty (0 KB). Please upload valid files.');
          return;
        }
        if (file.type.startsWith('image/')) {
          if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Only JPG or PNG images are supported.');
            return;
          }
          if (file.size > MAX_IMAGE_SIZE) {
            setError('Images must be 5MB or smaller.');
            return;
          }
          if (imageCount + 1 > MAX_IMAGES) {
            setError('You can upload up to 10 images.');
            return;
          }
          imageCount += 1;
        } else if (file.type.startsWith('video/')) {
          if (file.type !== 'video/mp4') {
            setError('Only MP4 videos are supported.');
            return;
          }
          if (file.size > MAX_VIDEO_SIZE) {
            setError('Videos must be 50MB or smaller.');
            return;
          }
          if (videoCount + 1 > MAX_VIDEOS) {
            setError('You can upload up to 3 videos.');
            return;
          }
          videoCount += 1;
        } else {
          setError('Only images (JPG/PNG) and videos (MP4) are supported.');
          return;
        }
        validDocs.push(makeDoc('media', file));
      }
    } else if (type === 'compliance') {
      let imageCount = documents.filter((doc) => doc.type?.startsWith('image')).length;
      let pdfCount = documents.filter((doc) => doc.type === 'application/pdf').length;

      for (const file of incoming) {
        if (file.size === 0) {
          setError('One or more files are empty (0 KB). Please upload valid files.');
          return;
        }
        if (file.type === 'application/pdf') {
          if (file.size > MAX_PDF_SIZE) {
            setError('PDF files must be 10MB or smaller.');
            return;
          }
          if (pdfCount + 1 > MAX_COMPLIANCE_PDFS) {
            setError('You can upload up to 5 PDFs.');
            return;
          }
          pdfCount += 1;
        } else if (file.type.startsWith('image/')) {
          if (!['image/jpeg', 'image/png'].includes(file.type)) {
            setError('Only JPG or PNG images are supported.');
            return;
          }
          if (file.size > MAX_IMAGE_SIZE) {
            setError('Images must be 5MB or smaller.');
            return;
          }
          if (imageCount + 1 > MAX_COMPLIANCE_IMAGES) {
            setError('You can upload up to 5 images.');
            return;
          }
          imageCount += 1;
        } else {
          setError('Only PDF and image files are supported.');
          return;
        }
        validDocs.push(makeDoc('compliance', file));
      }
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
