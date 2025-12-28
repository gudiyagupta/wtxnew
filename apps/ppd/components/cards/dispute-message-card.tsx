'use client';
// custom
import { parseHtmlString } from 'apps/ppd/utils';
// css
import './disputeCard.css';
import { DOC_ICON, EXCEL_ICON, PDF_ICON } from 'apps/ppd/assets';

interface Attachment {
  content_url: string;
  content_type?: string;
  file_name: string;
}

interface MessageCardProps {
  from: 'api' | 'web';
  content: string;
  creationTime: string;
  attachments?: Attachment[];
}

// function to render media content
const RenderMedia = (item: Attachment) => {
  return (
    <div className="attachment-item">
      {['.png', '.jpg', '.jpeg'].some(ext =>
        item?.content_url?.toLowerCase().endsWith(ext)
      ) ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img
            alt={item.file_name}
            src={item.content_url}
            className="training-attachment-2"
          />
        </a>
      ) : item?.content_type?.startsWith('video') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <video height={100} controls className="training-attachment-2">
            <source src={item.content_url} />
          </video>
        </a>
      ) : item?.content_type?.startsWith('audio') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <audio controls className="training-attachment-2">
            <source src={item.content_url} />
          </audio>
        </a>
      ) : item.file_name.endsWith('.doc') ||
        item.file_name.endsWith('.docx') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img
            alt="Document"
            src={DOC_ICON}
            className="training-attachment-2"
          />
          {/* <p>{item.file_name}</p> */}
        </a>
      ) : item.file_name.endsWith('.pdf') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img
            alt="PDF Document"
            src={PDF_ICON}
            className="training-attachment-2"
          />
          {/* <p>{item.file_name}</p> */}
          </a>
        ) : (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img
            alt="Excel Document"
            src={EXCEL_ICON.src}
            className="training-attachment-2"
          />
        </a>
      )}
    </div>
  );
};

// reusable message card
const DisputeMessageCard: React.FC<MessageCardProps> = ({
  from,
  content,
  creationTime,
  attachments = [],
}) => {
  // get details from local storage
  const userEmail =
    typeof window !== 'undefined'
      ? window?.localStorage?.getItem('email')
      : null;
  const isUserMessage = from && from !== 'api';

  const formatTime = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const borderStyle = !isUserMessage
    ? { borderBottomLeftRadius: '0px' }
    : { borderBottomRightRadius: '0px' };

  return (
    <div className={`message-row ${isUserMessage ? 'align-right' : 'align-left'}`}>
      <div className="message-meta">
        {isUserMessage ? (
          <span className="meta-text">From: {userEmail || 'You'}</span>
        ) : (
          <span className="meta-text">To: Support Team</span>
        )}
      </div>
      <div className={`message-block ${isUserMessage ? 'user' : 'admin'}`} style={borderStyle}>
        <div className="message-body">{parseHtmlString(content)}</div>
      </div>
      <p className="message-time" >{formatTime(creationTime)}</p>

      {attachments.length > 0 && (
        <div className="attachments mt-2 d-flex flex-wrap gap-2">
          {attachments.map((attachment, index) => (
            <div key={index}>{RenderMedia(attachment)}</div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DisputeMessageCard;
