'use client';

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';

import { DOC_ICON, PDF_ICON } from '../../assets';

import './attachment-viewer.css';

interface AttachmentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  attachments: MediaItem[];
  initialIndex?: number;
}

interface MediaItem {
  id?: string;
  url: string;
  type: string;
  name?: string;
}

interface FileTypeInfo {
  category: 'image' | 'video' | 'document' | 'pdf' | 'other';
  extension: string;
  mimeType: string;
}

const FILE_TYPES = {
  image: [
    'jpg',
    'jpeg',
    'png',
    'gif',
    'webp',
    'svg',
    'bmp',
    'ico',
    'tiff',
    'tif',
    'heic',
    'heif',
    'avif',
  ],
  video: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'],
  document: ['doc', 'docx'],
  pdf: ['pdf'],
};

const getFileTypeInfo = (
  url: string,
  type?: string
): FileTypeInfo => {
  const extension = url.split('.').pop()?.toLowerCase() || '';

  if (FILE_TYPES.image.includes(extension)) {
    return {
      category: 'image',
      extension,
      mimeType:
        type || `image/${extension === 'jpg' ? 'jpeg' : extension}`,
    };
  }

  if (FILE_TYPES.video.includes(extension)) {
    return {
      category: 'video',
      extension,
      mimeType: type || `video/${extension}`,
    };
  }

  if (FILE_TYPES.document.includes(extension)) {
    return {
      category: 'document',
      extension,
      mimeType: type || 'application/msword',
    };
  }

  if (FILE_TYPES.pdf.includes(extension)) {
    return {
      category: 'pdf',
      extension,
      mimeType: type || 'application/pdf',
    };
  }

  return {
    category: 'other',
    extension,
    mimeType: type || 'application/octet-stream',
  };
};

const wait = (ms = 100) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const AttachmentViewer: React.FC<AttachmentViewerProps> = ({
  isOpen,
  onClose,
  attachments,
  initialIndex = 0,
}) => {
  const [currentIndex, setCurrentIndex] =
    useState(initialIndex);

  const [error, setError] = useState<string | null>(null);

  const safeCurrentIndex = useMemo(
    () =>
      Math.max(
        0,
        Math.min(currentIndex, attachments.length - 1)
      ),
    [currentIndex, attachments.length]
  );

  const currentAttachment = useMemo(
    () => attachments[safeCurrentIndex],
    [attachments, safeCurrentIndex]
  );
// handleDownload function to download file
 const handleDownload = async (url: string, name?: string) => {
  const imageUrl = url || 'https://example.com/image.jpg'; // Replace with your image URL
  try {
    const response = await fetch(imageUrl, { mode: 'cors' }); // or 'no-cors' if necessary
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = name || 'my-image.jpg'; // Desired file name
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Cleanup
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error('Failed to download image:', error);
  }
};
  const fileInfo = useMemo(() => {
    if (!currentAttachment) return null;

    return getFileTypeInfo(
      currentAttachment.url,
      currentAttachment.type
    );
  }, [currentAttachment]);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handlePrevious = useCallback(() => {
    setError(null);

    setCurrentIndex((prev) =>
      prev > 0 ? prev - 1 : attachments.length - 1
    );
  }, [attachments.length]);

  const handleNext = useCallback(() => {
    setError(null);

    setCurrentIndex((prev) =>
      prev < attachments.length - 1 ? prev + 1 : 0
    );
  }, [attachments.length]);

  const handleAttachmentDownload = useCallback(async () => {
    if (!currentAttachment) return;

    await wait();

    handleDownload(
      currentAttachment.url,
      currentAttachment.name ||
        `attachment_${safeCurrentIndex + 1}`
    );
  }, [currentAttachment, safeCurrentIndex]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;

        case 'ArrowLeft':
          handlePrevious();
          break;

        case 'ArrowRight':
          handleNext();
          break;

        case 'd':
        case 'D':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            handleAttachmentDownload();
          }
          break;
      }
    },
    [
      isOpen,
      onClose,
      handlePrevious,
      handleNext,
      handleAttachmentDownload,
    ]
  );

  useEffect(() => {
    document.addEventListener(
      'keydown',
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        'keydown',
        handleKeyDown
      );
    };
  }, [handleKeyDown]);

  if (!isOpen || !attachments.length || !currentAttachment) {
    return null;
  }

  const renderImageViewer = () => (
    <div className="attachment-viewer-media">
      <img
        src={currentAttachment.url}
        alt={currentAttachment.name || 'Image'}
        className="attachment-viewer-image"
        onLoad={() => setError(null)}
        onError={() =>
          setError('Failed to load image')
        }
      />
    </div>
  );

  const renderVideoViewer = () => (
    <div className="d-flex flex-column justify-content-center align-items-center h-100">
      <div className="video-player-container attachment-viewer-video">
        <video
          controls
          preload="metadata"
          onError={() =>
            setError(
              'Video failed to load. Please try again.'
            )
          }
          onLoadStart={() => setError(null)}
          onCanPlay={() => setError(null)}
          onLoadedData={() => setError(null)}
        >
          <source
            src={currentAttachment.url}
            type={fileInfo?.mimeType || 'video/mp4'}
          />

          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );

  const renderPDFViewer = () => (
    <div className="attachment-viewer-media">
      <iframe
        src={currentAttachment.url}
        className="attachment-viewer-pdf"
        onLoad={() => setError(null)}
        onError={() =>
          setError('Failed to load PDF')
        }
      />
    </div>
  );

  const renderDocumentViewer = () => {
    const encodedUrl = encodeURIComponent(
      currentAttachment.url
    );

    return (
      <div className="d-flex flex-column h-100">
        <div className="document-viewer-container flex-grow-1 position-relative">
          <iframe
            src={`https://docs.google.com/gview?url=${encodedUrl}&embedded=true`}
            title={
              currentAttachment.name || 'Document'
            }
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              background: '#fff',
            }}
          />
        </div>
      </div>
    );
  };

  const renderContentViewer = () => {
    switch (fileInfo?.category) {
      case 'image':
        return renderImageViewer();

      case 'video':
        return renderVideoViewer();

      case 'pdf':
        return renderPDFViewer();

      case 'document':
      case 'other':
      default:
        return renderDocumentViewer();
    }
  };

  return (
    <div className="attachment-viewer-overlay">
      <div
        className="attachment-viewer-backdrop"
        onClick={onClose}
      />

      <div className="attachment-viewer-modal attachment-viewer-figma">
        <div className="attachment-viewer-toolbar">
          <div className="attachment-viewer-toolbar-spacer" />

          <div className="attachment-viewer-toolbar-actions">
            <button
              className="attachment-toolbar-btn"
              onClick={handleAttachmentDownload}
              title="Download"
              type="button"
            >
              <i className="bi bi-download" />
            </button>

            <button
              className="attachment-toolbar-btn"
              onClick={onClose}
              title="Close"
              type="button"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        <div className="attachment-viewer-body">
          <div className="attachment-viewer-main">
            <div className="attachment-viewer-main-inner">
              {renderContentViewer()}

              {error && (
                <div className="attachment-error">
                  {error}
                </div>
              )}
            </div>

            {attachments.length > 1 && (
              <>
                <button
                  className="attachment-main-nav attachment-main-nav--left"
                  onClick={handlePrevious}
                  type="button"
                >
                  <i className="bi bi-chevron-left" />
                </button>

                <button
                  className="attachment-main-nav attachment-main-nav--right"
                  onClick={handleNext}
                  type="button"
                >
                  <i className="bi bi-chevron-right" />
                </button>
              </>
            )}
          </div>

          {attachments.length > 1 && (
            <aside className="attachment-viewer-thumbnails">
              {attachments.map(
                (attachment, index) => {
                  const thumbInfo =
                    getFileTypeInfo(
                      attachment.url,
                      attachment.type
                    );

                  return (
                    <button
                      key={attachment.id || index}
                      className={`attachment-thumbnail ${
                        index === currentIndex
                          ? 'active'
                          : ''
                      }`}
                      onClick={() => {
                        setError(null);
                        setCurrentIndex(index);
                      }}
                      type="button"
                    >
                      {thumbInfo.category ===
                      'image' ? (
                        <img
                          src={attachment.url}
                          alt={`Thumbnail ${index + 1}`}
                          className="thumbnail-img"
                        />
                      ) : (
                        <div className="thumbnail-placeholder">
                          <i
                            className={`bi ${
                              thumbInfo.category ===
                              'video'
                                ? 'bi-play-circle'
                                : thumbInfo.category ===
                                  'pdf'
                                ? 'bi-file-pdf'
                                : thumbInfo.category ===
                                  'document'
                                ? 'bi-file-word'
                                : 'bi-file'
                            }`}
                          />
                        </div>
                      )}
                    </button>
                  );
                }
              )}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttachmentViewer;