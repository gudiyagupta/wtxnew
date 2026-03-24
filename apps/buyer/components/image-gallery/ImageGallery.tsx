import React, { useState } from 'react';
import AttachmentViewer from '../message/attachment-viewer';
import styles from './ImageGallery.module.css';

export interface ImageGalleryProps {
  images: string[];
  maxImages?: number;
  onImageClick?: (imageUrl: string, index: number) => void;
  className?: string;
  hideEmptySlots?: boolean;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images,
  maxImages = 5,
  onImageClick,
  className = '',
  hideEmptySlots = false,
}) => {
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const [initialImageIndex, setInitialImageIndex] = useState(0);

  // Filter out empty images
  const validImages = React.useMemo(() => {
    return images.filter(img => img && img.trim() !== '');
  }, [images]);

  const totalImages = validImages.length;
  const remainingCount = totalImages > maxImages ? totalImages - maxImages : 0;

  // Prepare images array for display
  const displayImages = React.useMemo(() => {
    const imageList = validImages.slice(0, maxImages);
    if (hideEmptySlots) {
      return imageList;
    }
    while (imageList.length < maxImages) {
      imageList.push('');
    }
    return imageList;
  }, [validImages, maxImages, hideEmptySlots]);

  // Prepare attachments for AttachmentViewer
  const attachments = React.useMemo(() => {
    return validImages.map((url, index) => ({
      id: `img-${index}`,
      url: url,
      type: 'image',
      name: `Image ${index + 1}`,
    }));
  }, [validImages]);

  const handleImageClick = (imageUrl: string, index: number) => {
    if (imageUrl) {
      // Find the actual index in the full images array
      const actualIndex = validImages.indexOf(imageUrl);
      setInitialImageIndex(actualIndex >= 0 ? actualIndex : index);
      setIsViewerOpen(true);
      onImageClick?.(imageUrl, index);
    }
  };

  const handleRemainingClick = () => {
    // Open viewer starting from the first hidden image
    setInitialImageIndex(maxImages);
    setIsViewerOpen(true);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
  };

  // Ensure default mode always has exactly 5 items (images or placeholders)
  const itemsToRender = React.useMemo(() => {
    if (hideEmptySlots) {
      return displayImages;
    }
    const items = [...displayImages];
    while (items.length < 5) {
      items.push('');
    }
    return items.slice(0, 5);
  }, [displayImages, hideEmptySlots]);

  const renderedCount = itemsToRender.length;

  if (hideEmptySlots && renderedCount === 0) {
    return null;
  }

  return (
    <>
      <div
        className={`${styles.imageGallery} ${hideEmptySlots ? styles.imageGalleryCompact : ''} ${className}`}
        data-count={renderedCount}
      >
        {itemsToRender.map((imageUrl, index) => {
          // Layout: 2x2 grid on left (images 0-3), 5th image on rightmost (full height)
          // Top row: Image 0 (left), Image 1 (right) - equal width (reduced)
          // Bottom row: Image 2 (left, wider), Image 3 (right, narrower) - reduced width
          // Rightmost: Image 4 (spans full height on right side)
          const isBottomLeft = index === 2; // Bottom-left image is wider
          const isRightmost = index === 4; // 5th image on rightmost side
          const isPlaceholder = !imageUrl;
          const isLastImage = index === maxImages - 1;
          const showRemainingOverlay = isLastImage && remainingCount > 0;

          if (isPlaceholder) {
            return (
              <div 
                key={index} 
                className={styles.galleryPlaceholder}
                data-index={index}
              >
                <span>No Image</span>
              </div>
            );
          }

          let containerClassName = `${styles.imageContainer}`;
          if (hideEmptySlots) {
            containerClassName += ` ${styles.compactItem}`;
          } else if (isBottomLeft) {
            containerClassName += ` ${styles.imageContainerWide}`;
          } else if (isRightmost) {
            containerClassName += ` ${styles.imageContainerRight}`;
          } else {
            containerClassName += ` ${styles.imageContainerSmall}`;
          }

          return (
            <div
              key={`${imageUrl}-${index}`}
              className={containerClassName}
              data-index={index}
            >
              <img
                src={imageUrl}
                alt={`Gallery image ${index + 1}`}
                className={styles.galleryImage}
                data-index={index}
                onClick={() => handleImageClick(imageUrl, index)}
                onError={handleImageError}
                loading="lazy"
              />
              {showRemainingOverlay && (
                <div
                  className={styles.remainingOverlay}
                  onClick={handleRemainingClick}
                >
                  <div className={styles.remainingContent}>
                    <span className={styles.remainingIcon}>+</span>
                    <span className={styles.remainingText}>{remainingCount}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Attachment Viewer Modal */}
      {isViewerOpen && attachments.length > 0 && (
        <AttachmentViewer
          isOpen={isViewerOpen}
          onClose={() => setIsViewerOpen(false)}
          attachments={attachments}
          initialIndex={initialImageIndex}
        />
      )}
    </>
  );
};

export default ImageGallery;

