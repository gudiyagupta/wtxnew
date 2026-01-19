import styles from './attachment.module.css';
import Image from 'next/image';
import { pdfIcon, msWordIcon, imageIcon } from 'libs/shared/ui/src/assets';

export const AttachmentList = ({ attachments }: { attachments: any[] }) => {
  const getFileIcon = (attachment: any) => {
    const url = attachment?.url || '';
    const name = attachment?.name || '';
    const fileType = (url.split('.').pop() || name.split('.').pop() || '').toLowerCase();
    
    if (fileType === 'pdf') {
      return <Image src={pdfIcon} alt="PDF" width={20} height={20} className={styles.attachmentIcon} />;
    } else if (fileType === 'doc' || fileType === 'docx') {
      return <Image src={msWordIcon} alt="Word Document" width={20} height={20} className={styles.attachmentIcon} />;
    } else if (fileType === 'jpg' || fileType === 'jpeg' || fileType === 'png' || fileType === 'gif' || fileType === 'webp' || fileType === 'svg') {
      return <Image src={imageIcon} alt="Image" width={20} height={20} className={styles.attachmentIcon} />;
    } else {
      return <Image src={imageIcon} alt="File" width={20} height={20} className={styles.attachmentIcon} />;
    }
  };

  return (
    <div className={styles.attachmentsSection}>
      <div className={styles.attachmentsList}>
        {attachments.map((attachment, index) => {
          // Get attachment icon
          const iconElement = getFileIcon(attachment);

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
