import React, { useState } from 'react';
import clsx from 'clsx';
import type { ReactNode } from 'react';
import parse from 'html-react-parser';

import styles from './AdditionalNotesCard.module.css';
import { getFileType } from 'apps/seller/utils/functions';
import AttachmentViewer from '../message/attachment-viewer';

import article from '../../assets/article.png';
import galleryBlack from '../../assets/galleryBlack.png';
import pdfPic from '../../assets/picture_as_pdf.png';

interface AttachmentItem {
  id?: string;
  url: string;
  type?: string;
  name?: string;
}

interface AdditionalNotesCardProps {
  title?: ReactNode;
  content: string;
  onViewFullScreen?: () => void;
  showViewFullScreen?: boolean;
  attachments?: AttachmentItem[];
  className?: string;
}

const AdditionalNotesCard = ({
  title = 'About Requirement',
  content,
  onViewFullScreen,
  showViewFullScreen = false,
  attachments = [],
  className,
}: AdditionalNotesCardProps) => {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const shouldShowButton = showViewFullScreen && content && content.length >= 300;

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
    setViewerOpen(true);
  };

  const getFileIcon = (item: AttachmentItem) => {
    const fileType = getFileType(item?.url);
    
    if (fileType === 'pdf') {
      return pdfPic.src;
    } else if (fileType === 'doc' || item?.type === 'article') {
      return article.src;
    } else {
      return galleryBlack.src;
    }
  };

  const isImageAttachment = (item: AttachmentItem) => {
    return item?.type === 'image' || getFileType(item?.url) === 'image';
  };

  return (
    <>
      <div className={clsx(styles.card, className)}>
        <div className={styles.header}>
          <h5 className={styles.title}>{title}</h5>
          {shouldShowButton && (
            <button
              className={styles.viewFullScreenBtn}
              onClick={onViewFullScreen}
              type="button"
            >
              View on Full Screen
              <span className={styles.chevron}>▼</span>
            </button>
          )}
        </div>
        <div className={styles.content}>
          {content ? parse(content) : 'N/A'}
        </div>
        {attachments && attachments.length > 0 && (
          <div className={styles.attachmentsSection}>
            {attachments.map((item, index) => (
              <div
                key={index}
                className={styles.attachmentThumbnail}
                onClick={() => handleThumbnailClick(index)}
              >
                {isImageAttachment(item) ? (
                  <img
                    src={item.url}
                    alt={item?.name || 'attachment'}
                    className={styles.thumbnailImage}
                  />
                ) : (
                  <div className={styles.thumbnailPlaceholder}>
                    <img
                      src={getFileIcon(item)}
                      alt={item?.name || 'attachment'}
                      className={styles.thumbnailIcon}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {attachments && attachments.length > 0 && (
        <AttachmentViewer
          isOpen={viewerOpen}
          onClose={() => setViewerOpen(false)}
          attachments={attachments.map((item) => ({
            ...(item.id && { id: item.id }),
            url: item.url,
            type: item.type || 'image',
            name: item.name,
          }))}
          initialIndex={selectedIndex}
        />
      )}
    </>
  );
};

export default AdditionalNotesCard;

