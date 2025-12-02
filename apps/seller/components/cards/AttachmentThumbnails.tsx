import React, { useState } from 'react';
import clsx from 'clsx';
import type { ReactNode } from 'react';

import styles from './AttachmentThumbnails.module.css';
import { getFileType, handleDownload } from 'apps/seller/utils/functions';
import AttachmentViewer from '../message/attachment-viewer';

import article from '../../assets/article.png';
import galleryBlack from '../../assets/galleryBlack.png';
import pdfPic from '../../assets/picture_as_pdf.png';
import download from '../../assets/Download.png';

interface AttachmentItem {
  id?: string;
  url: string;
  type?: string;
  name?: string;
}

interface AttachmentThumbnailsProps {
  title?: ReactNode;
  attachments: AttachmentItem[];
  className?: string;
}

const AttachmentThumbnails = ({
  title = 'Attachments',
  attachments,
  className,
}: AttachmentThumbnailsProps) => {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  const handleThumbnailClick = (index: number) => {
    setSelectedIndex(index);
    setViewerOpen(true);
  };

  const handleDownloadClick = async (url: string, name?: string) => {
    await handleDownload(url, name);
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
      <div className={clsx(styles.container, className)}>
        <h6 className={styles.title}>{title}</h6>
        <div className={styles.thumbnailsGrid}>
          {attachments.map((item, index) => (
            <div
              key={index}
              className={styles.thumbnailItem}
              onClick={() => handleThumbnailClick(index)}
            >
              <div className={styles.thumbnailImage}>
                {isImageAttachment(item) ? (
                  <img
                    src={item.url}
                    alt={item?.name || 'attachment'}
                    className={styles.thumbnailPreview}
                  />
                ) : (
                  <img
                    src={getFileIcon(item)}
                    alt={item?.name || 'attachment'}
                    className={styles.icon}
                  />
                )}
              </div>
              <div className={styles.thumbnailInfo}>
                <p className={styles.fileName} title={item?.name}>
                  {item?.name || `Attachment ${index + 1}`}
                </p>
                <img
                  src={download.src}
                  className={styles.downloadIcon}
                  alt="download"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadClick(item.url, item.name);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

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
    </>
  );
};

export default AttachmentThumbnails;

