'use client';
// custom
import { formatDate, parseHtmlString } from 'apps/buyer/utils/functions';
// css
import './disputeCard.css';
import { DOC_ICON, EXCEL_ICON, PDF_ICON } from 'apps/buyer/assets';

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
        </a>
      ) : item.file_name.endsWith('.pdf') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img
            alt="PDF Document"
            src={PDF_ICON}
            className="training-attachment-2"
          />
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
  return (
    <div style={{padding:"10px"}}>
      <div style={{display:"flex", justifyContent:"center", backgroundColor:"white"}}>
        <p className="message-date" style={{marginLeft:"auto", marginRight:"auto"}}>{formatDate(creationTime).split(",")[0]}</p>
      </div>

      <p>To: Support Team</p>
      <div className="message-body">
        {parseHtmlString(content)}
        <p style={{margin:"0px", fontSize:"12px", fontWeight:"100", color:"#8C8C8C"}}>{formatDate(creationTime).split(",")[1]}</p>
      </div>

      {attachments.length > 0 && (
        <div className="attachments">
          {attachments.map((attachment, index) => {
            return (
              <div key={index} className="attachment-item">
                {RenderMedia(attachment)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


export default DisputeMessageCard;
