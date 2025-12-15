import styles from './attachment.module.css';
import { PDF_ICON,WORD_ICON } from 'libs/shared/new-rfq/assets';
export const AttachmentList = ({ attachments }: { attachments: any[] }) => {
  return (
    <div className={styles.attachmentsSection}>
      <div className={styles.attachmentsList}>
        {attachments.map((attachment, index) => {
          const fileExtension =
            attachment.url?.split('.').pop()?.toLowerCase() || '';
          const fileName = attachment.name || attachment.url || '';
          const lowerFileName = fileName.toLowerCase();

          // Determine file type
          const isPDF =
            fileExtension === 'pdf' ||
            attachment.type === 'pdf' ||
            lowerFileName.endsWith('.pdf');
          const isWord =
            fileExtension === 'doc' ||
            fileExtension === 'docx' ||
            attachment.type === 'word' ||
            attachment.type === 'doc' ||
            attachment.type === 'docx' ||
            lowerFileName.endsWith('.doc') ||
            lowerFileName.endsWith('.docx');
          const isImage =
            attachment.type === 'image' ||
            ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExtension);

          // Get attachment icon
          let iconElement = null;

          if (isPDF) {
            iconElement = (
              <img
                src={PDF_ICON.src as string}
                alt="PDF"
                className={styles.attachmentIcon}
              />
            );
          } else if (isWord) {
            iconElement = (
              <img
                src={WORD_ICON.src as string}
                alt="Word"
                className={styles.attachmentIcon}
              />
            );
          } else if (isImage) {
            iconElement = (
              <div className={styles.attachmentIconImage}>
                <span className={styles.attachmentIconLetter}>I</span>
              </div>
            );
          } else {
            iconElement = (
              <div className={styles.attachmentIconDefault}>
                <span className={styles.attachmentIconLetter}>?</span>
              </div>
            );
          }

          return (
            <a
              key={attachment.id || index}
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.attachmentLink}
            >
              {iconElement}
              <span className={styles.attachmentName}>
                {attachment.name || `Document ${index + 1}`}
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};
