'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { DOC_ICON, PDF_ICON } from 'apps/buyer/assets';
import { handleDownload } from 'apps/buyer/utils/functions';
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

const AttachmentViewer: React.FC<AttachmentViewerProps> = ({
  isOpen,
  onClose,
  attachments,
  initialIndex = 0,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [error, setError] = useState<string | null>(null);

  const getFileTypeInfo = (url: string, type?: string): FileTypeInfo => {
    const extension = url.split('.').pop()?.toLowerCase() || '';
    
    // Image extensions
    const imageExtensions = [
      'tiff', 'jfif', 'bmp', 'pjp', 'apng', 'jpeg', 'png', 'webp', 
      'svgz', 'jpg', 'heic', 'gif', 'svg', 'heif', 'ico', 'xbm', 'dib', 'tif', 'pjpeg', 'avif'
    ];
    
    // Video extensions
    const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'];
    
    // Document extensions
    const docExtensions = ['doc', 'docx'];
    
    // PDF extensions
    const pdfExtensions = ['pdf'];

    if (imageExtensions.includes(extension)) {
      return {
        category: 'image',
        extension,
        mimeType: type || `image/${extension === 'jpg' ? 'jpeg' : extension}`
      };
    }
    
    if (videoExtensions.includes(extension)) {
      return {
        category: 'video',
        extension,
        mimeType: type || `video/${extension}`
      };
    }
    
    if (docExtensions.includes(extension)) {
      return {
        category: 'document',
        extension,
        mimeType: type || 'application/msword'
      };
    }
    
    if (pdfExtensions.includes(extension)) {
      return {
        category: 'pdf',
        extension,
        mimeType: type || 'application/pdf'
      };
    }

    return {
      category: 'other',
      extension,
      mimeType: type || 'application/octet-stream'
    };
  };

  // Ensure currentIndex is within bounds
  const safeCurrentIndex = Math.max(0, Math.min(currentIndex, attachments.length - 1));
  const currentAttachment = attachments[safeCurrentIndex];
  const fileInfo = currentAttachment ? getFileTypeInfo(currentAttachment.url, currentAttachment.type) : null;
  
  console.log('AttachmentViewer state:', {
    isOpen,
    attachmentsLength: attachments.length,
    currentIndex,
    safeCurrentIndex,
    currentAttachment,
    fileInfo,
    initialIndex
  });

  const handlePrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : attachments.length - 1));
  }, [attachments.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < attachments.length - 1 ? prev + 1 : 0));
  }, [attachments.length]);

  const handleAttachmentDownload = useCallback(async () => {
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    if (attachment) {
      // Add a small delay to prevent overwhelming the server
      await new Promise(resolve => setTimeout(resolve, 100));
      handleDownload(attachment.url, attachment.name || `attachment_${safeCurrentIndex + 1}`);
    }
  }, [currentAttachment, safeCurrentIndex, attachments]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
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
  }, [isOpen, onClose, handlePrevious, handleNext, handleAttachmentDownload]);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex]);

  useEffect(() => {
    if (currentAttachment && fileInfo) {
      // Always clear error state when switching attachments
      setError(null);
    }
  }, [currentAttachment, fileInfo]);

  // Simple video handling - no complex URL testing
  useEffect(() => {
    if (currentAttachment && fileInfo?.category === 'video') {
      console.log('Video attachment detected:', currentAttachment.url);
      // Clear any existing errors for videos since we're using fallback approach
      setError(null);
    }
  }, [currentAttachment, fileInfo?.category]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const renderImageViewer = () => {
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    const attachmentFileInfo = fileInfo || getFileTypeInfo(attachment?.url || '', attachment?.type);
    
    return (
      <div className="d-flex justify-content-center align-items-center h-100">
        <img
          src={attachment?.url}
          alt={attachment?.name || 'Image'}
          className="img-fluid"
          style={{ 
            maxHeight: '50vh', 
            maxWidth: '80vw', 
            objectFit: 'contain' 
          }}
          onLoad={() => {
            setError(null);
          }}
          onError={() => {
            setError('Failed to load image');
          }}
        />
      </div>
    );
  };

  const renderVideoViewer = () => {
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    const attachmentFileInfo = fileInfo || getFileTypeInfo(attachment?.url || '', attachment?.type);
    
    console.log('Rendering video:', {
      url: attachment?.url,
      mimeType: attachmentFileInfo?.mimeType,
      extension: attachmentFileInfo?.extension
    });

    return (
      <div className="d-flex flex-column justify-content-center align-items-center h-100">
        {/* Video Player */}
        <div className="video-player-container mb-4">
          <video
            controls
            preload="metadata"
            style={{ 
              maxHeight: '60vh', 
              maxWidth: '80vw',
              width: 'auto',
              height: 'auto',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              backgroundColor: '#000'
            }}
            onError={(e) => {
              console.error('Video error:', e);
              setError('Video failed to load. Please try the alternative options below.');
            }}
            onLoadStart={() => {
              console.log('Video loading started');
              setError(null);
            }}
            onCanPlay={() => {
              console.log('Video can play');
              setError(null);
            }}
            onLoadedData={() => {
              console.log('Video loaded successfully');
              setError(null);
            }}
          >
            <source src={attachment?.url} type={attachmentFileInfo?.mimeType || 'video/mp4'} />
            <source src={attachment?.url} type="video/webm" />
            <source src={attachment?.url} type="video/ogg" />
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Video Info */}
        {/* <div className="text-center mb-3">
          <h5 className="text-muted mb-1">
            {attachment?.name || `Video ${safeCurrentIndex + 1}`}
          </h5>
          <small className="text-muted">
            {attachmentFileInfo?.extension?.toUpperCase()} • {attachmentFileInfo?.mimeType}
          </small>
        </div> */}
        
        {/* Action Buttons */}
        {/* <div className="d-flex gap-2 flex-wrap justify-content-center">
          <button 
            className="btn btn-outline-primary" 
            onClick={() => window.open(attachment?.url, '_blank')}
            title="Open in new tab"
          >
            <i className="bi bi-box-arrow-up-right me-1"></i>
            New Tab
          </button>
          
          <button 
            className="btn btn-outline-secondary" 
            onClick={async () => {
              await new Promise(resolve => setTimeout(resolve, 100));
              handleDownload(attachment?.url || '', `video_${safeCurrentIndex + 1}.${attachmentFileInfo?.extension || 'mp4'}`);
            }}
            title="Download video"
          >
            <i className="bi bi-download me-1"></i>
            Download
          </button>
          
          <button 
            className="btn btn-outline-info" 
            onClick={() => {
              navigator.clipboard.writeText(attachment?.url || '').then(() => {
                alert('Video URL copied to clipboard!');
              }).catch(() => {
                const textArea = document.createElement('textarea');
                textArea.value = attachment?.url || '';
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Video URL copied to clipboard!');
              });
            }}
            title="Copy video URL"
          >
            <i className="bi bi-clipboard me-1"></i>
            Copy URL
          </button>
        </div> */}
      </div>
    );
  };

  const renderPDFViewer = () => {
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    
    return (
      <div className="d-flex justify-content-center align-items-center h-100">
        <iframe
          src={attachment?.url}
          style={{ 
            height: '70vh', 
            width: '80vw',
            border: 'none'
          }}
          onLoad={() => {
            setError(null);
          }}
          onError={() => {
            setError('Failed to load PDF');
          }}
        />
      </div>
    );
  };

  const renderDocumentViewer = () => {
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    const attachmentFileInfo = fileInfo || getFileTypeInfo(attachment?.url || '', attachment?.type);
    
    // Create Google Docs Viewer URL for inline document viewing
    const getDocumentViewerUrl = (url: string) => {
      const encodedUrl = encodeURIComponent(url);
      return `https://docs.google.com/gview?url=${encodedUrl}&embedded=true`;
    };

    // Alternative viewers for better compatibility
    const getAlternativeViewerUrl = (url: string) => {
      const encodedUrl = encodeURIComponent(url);
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`;
    };

    return (
      <div className="d-flex flex-column h-100">
        {/* Document Header */}
        {/* <div className="document-header">
          <div className="d-flex align-items-center justify-content-center">
            <img
              src={attachmentFileInfo?.extension === 'doc' || attachmentFileInfo?.extension === 'docx' ? DOC_ICON : PDF_ICON}
              alt="Document"
              className="document-icon me-2"
            />
            <span className="document-title">
              {attachment?.name || `Document ${safeCurrentIndex + 1}`}
            </span>
            <span className="badge bg-secondary document-badge ms-2">
              {attachmentFileInfo?.extension?.toUpperCase()}
            </span>
          </div>
        </div> */}

        {/* Document Viewer */}
        <div className="document-viewer-container flex-grow-1 position-relative">
          <iframe
            src={getDocumentViewerUrl(attachment?.url || '')}
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              background: '#fff'
            }}
            title={`Document Viewer - ${attachment?.name || 'Document'}`}
            onLoad={() => {
              console.log('Document viewer loaded successfully');
              // Hide loading overlay when iframe loads
              const loadingOverlay = document.querySelector('.document-loading-overlay');
              if (loadingOverlay) {
                loadingOverlay.classList.add('hidden');
              }
            }}
            onError={() => {
              console.log('Document viewer failed to load');
              // Try alternative viewer
              const iframe = document.querySelector('iframe');
              if (iframe) {
                iframe.src = getAlternativeViewerUrl(attachment?.url || '');
              }
            }}
          />
          
          {/* Loading indicator */}
          <div className="document-loading-overlay">
            <div className="text-center">
              <div className="spinner-border text-primary mb-3" role="status">
                <span className="visually-hidden">Loading document...</span>
              </div>
              <p className="text-muted mb-2">Loading document viewer...</p>
              <small className="text-muted">
                This may take a moment for large documents
              </small>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {/* <div className="d-flex gap-2 justify-content-center mt-3 pt-2 border-top">
          <button
            className="btn btn-primary"
            onClick={() => window.open(attachment?.url, '_blank')}
            title="Open in new tab"
          >
            <i className="bi bi-box-arrow-up-right me-1"></i>
            New Tab
          </button>
          <button 
            className="btn btn-outline-primary" 
            onClick={handleAttachmentDownload}
            title="Download document"
          >
            <i className="bi bi-download me-1"></i>
            Download
          </button>
          <button 
            className="btn btn-outline-secondary" 
            onClick={() => {
              navigator.clipboard.writeText(attachment?.url || '').then(() => {
                alert('Document URL copied to clipboard!');
              }).catch(() => {
                const textArea = document.createElement('textarea');
                textArea.value = attachment?.url || '';
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Document URL copied to clipboard!');
              });
            }}
            title="Copy document URL"
          >
            <i className="bi bi-clipboard me-1"></i>
            Copy URL
          </button>
        </div> */}
      </div>
    );
  };

  const renderContentViewer = () => {
    console.log('Rendering content viewer:', {
      currentAttachment,
      fileInfo,
      category: fileInfo?.category,
      attachments,
      currentIndex
    });

    // If no currentAttachment, try to get it from attachments array
    const attachment = currentAttachment || attachments[safeCurrentIndex];
    
    if (!attachment) {
      console.log('No attachment found at current index:', safeCurrentIndex);
      return (
        <div className="d-flex justify-content-center align-items-center h-100">
          <div className="text-center">
            <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
            <h5 className="mt-3 text-muted">No attachment data available</h5>
            <p className="text-muted">Attachment index: {safeCurrentIndex}</p>
            <p className="text-muted">Total attachments: {attachments.length}</p>
          </div>
        </div>
      );
    }

    // Generate file info if not available
    const attachmentFileInfo = fileInfo || getFileTypeInfo(attachment.url, attachment.type);
    
    console.log('Using attachment:', attachment);
    console.log('Using file info:', attachmentFileInfo);

    switch (attachmentFileInfo.category) {
      case 'image':
        console.log('Rendering image viewer');
        return renderImageViewer();
      case 'video':
        console.log('Rendering video viewer');
        return renderVideoViewer();
      case 'pdf':
        console.log('Rendering PDF viewer');
        return renderPDFViewer();
      case 'document':
        console.log('Rendering document viewer');
        return renderDocumentViewer();
      default:
        console.log('Rendering default document viewer');
        return renderDocumentViewer();
    }
  };

  if (!isOpen || !attachments.length) {
    console.log('AttachmentViewer not rendering:', { isOpen, attachmentsLength: attachments.length });
    return <></>;
  }

  return (
    <div className="attachment-viewer-overlay">
      <div className="attachment-viewer-backdrop" onClick={onClose}></div>
      
      <div className="attachment-viewer-modal">
        {/* Header */}
        <div className="attachment-viewer-header">
          <div className="d-flex align-items-center">
            {/* <h6 className="mb-0 me-3">
              {currentAttachment?.name || `Attachment ${safeCurrentIndex + 1}`}
            </h6>
            <span className="badge bg-secondary">
              {fileInfo?.extension.toUpperCase()}
            </span> */}
          </div>
          
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={handleAttachmentDownload}
              title="Download (Ctrl+D)"
            >
              <i className="bi bi-download"></i>
            </button>
            {/* <button
              className="btn btn-sm btn-outline-secondary"
              onClick={() => window.open(currentAttachment?.url, '_blank')}
              title="Open in New Tab"
            >
              <i className="bi bi-box-arrow-up-right"></i>
            </button> */}
            <button
              className="btn btn-sm btn-outline-secondary"
              onClick={onClose}
              title="Close (Esc)"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        {/* Navigation */}
        {attachments.length > 1 && (
          <div className="attachment-viewer-nav">
            <button
              className="btn btn-outline-secondary attachment-nav-btn"
              onClick={handlePrevious}
              title="Previous (←)"
            >
              <i className="bi bi-chevron-left"></i>
            </button>
            <span className="attachment-counter">
              {currentIndex + 1} of {attachments.length}
            </span>
            <button
              className="btn btn-outline-secondary attachment-nav-btn"
              onClick={handleNext}
              title="Next (→)"
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        )}

        {/* Content */}
        <div className="attachment-viewer-content">
          {renderContentViewer()}
        </div>

        {/* Thumbnail Strip */}
        {attachments.length > 1 && (
          <div className="attachment-viewer-thumbnails">
            {attachments.map((attachment, index) => {
              const thumbInfo = getFileTypeInfo(attachment.url, attachment.type);
              return (
                <div
                  key={index}
                  className={`attachment-thumbnail ${index === currentIndex ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(index)}
                >
                  {thumbInfo.category === 'image' ? (
                    <img
                      src={attachment.url}
                      alt={`Thumbnail ${index + 1}`}
                      className="thumbnail-img"
                    />
                  ) : (
                    <div className="thumbnail-placeholder">
                      <i className={`bi ${
                        thumbInfo.category === 'video' ? 'bi-play-circle' :
                        thumbInfo.category === 'pdf' ? 'bi-file-pdf' :
                        thumbInfo.category === 'document' ? 'bi-file-word' :
                        'bi-file'
                      }`}></i>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style jsx>{`
        .attachment-viewer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .attachment-viewer-backdrop {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(4px);
        }

        .attachment-viewer-modal {
          margin-top: 50px;
          position: relative;
          background: white;
          border-radius: 12px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          width: 90vw;
          height: 85vh;
          max-width: 1200px;
          max-height: 800px;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .attachment-viewer-header {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid #e9ecef;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f8f9fa;
          flex-shrink: 0;
        }

        .attachment-viewer-nav {
          padding: 1rem;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 1rem;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
          flex-shrink: 0;
        }

        .attachment-nav-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .attachment-counter {
          font-weight: 500;
          color: #6c757d;
          min-width: 80px;
          text-align: center;
        }

        .attachment-viewer-content {
          flex: 1;
          overflow: hidden;
          position: relative;
        }

        .attachment-viewer-thumbnails {
          padding: 1rem;
          display: flex;
          gap: 0.5rem;
          overflow-x: auto;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
          flex-shrink: 0;
        }

        .attachment-thumbnail {
          width: 60px;
          height: 60px;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }

        .attachment-thumbnail:hover {
          border-color: #007bff;
          transform: scale(1.05);
        }

        .attachment-thumbnail.active {
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
        }

        .thumbnail-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .thumbnail-placeholder {
          width: 100%;
          height: 100%;
          background: #e9ecef;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #6c757d;
          font-size: 1.5rem;
        }

        @media (max-width: 768px) {
          .attachment-viewer-modal {
            width: 95vw;
            height: 75vh;
          }
          
          .attachment-viewer-header {
            padding: 0.75rem 1rem;
          }
          
          .attachment-viewer-nav {
            padding: 0.75rem;
          }
          
          .attachment-viewer-thumbnails {
            padding: 0.75rem;
          }
          
          .attachment-thumbnail {
            width: 50px;
            height: 50px;
          }
        }
      `}</style>
    </div>
  );
};

export default AttachmentViewer;
