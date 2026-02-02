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
      <div className="attachment-viewer-media">
        <img
          src={attachment?.url}
          alt={attachment?.name || 'Image'}
          className="attachment-viewer-image"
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
        <div className="video-player-container attachment-viewer-video">
          <video
            controls
            preload="metadata"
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
            {attachmentFileInfo?.extension?.toUpperCase()} Ã¢â‚¬Â¢ {attachmentFileInfo?.mimeType}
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
      <div className="attachment-viewer-media">
        <iframe
          src={attachment?.url}
          className="attachment-viewer-pdf"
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
      
      <div className="attachment-viewer-modal attachment-viewer-figma">
        <div className="attachment-viewer-toolbar">
          <div className="attachment-viewer-toolbar-spacer" />
          <div className="attachment-viewer-toolbar-actions">
            <button
              className="attachment-toolbar-btn"
              onClick={handleAttachmentDownload}
              title="Download (Ctrl+D)"
              type="button"
            >
              <i className="bi bi-download"></i>
            </button>
            <button
              className="attachment-toolbar-btn"
              onClick={onClose}
              title="Close (Esc)"
              type="button"
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>
        </div>

        <div className="attachment-viewer-body">
          <div className="attachment-viewer-main">
            <div className="attachment-viewer-main-inner">
              {renderContentViewer()}
            </div>

            {attachments.length > 1 && (
              <>
                <button
                  className="attachment-main-nav attachment-main-nav--left"
                  onClick={handlePrevious}
                  title="Previous (Left Arrow)"
                  type="button"
                >
                  <i className="bi bi-chevron-left"></i>
                </button>
                <button
                  className="attachment-main-nav attachment-main-nav--right"
                  onClick={handleNext}
                  title="Next (Right Arrow)"
                  type="button"
                >
                  <i className="bi bi-chevron-right"></i>
                </button>
              </>
            )}
          </div>

          {attachments.length > 1 && (
            <aside className="attachment-viewer-thumbnails">
              {attachments.map((attachment, index) => {
                const thumbInfo = getFileTypeInfo(attachment.url, attachment.type);
                return (
                  <button
                    key={index}
                    className={`attachment-thumbnail ${index === currentIndex ? 'active' : ''}`}
                    onClick={() => setCurrentIndex(index)}
                    type="button"
                    aria-label={`Preview attachment ${index + 1}`}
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
                  </button>
                );
              })}
            </aside>
          )}
        </div>
      </div>
    </div>
  );
};

export default AttachmentViewer;
