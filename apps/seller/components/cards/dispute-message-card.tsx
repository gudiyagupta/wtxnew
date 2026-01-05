// 'use client';
// import { formatDate, parseHtmlString } from 'apps/seller/utils/functions';
// // css
// import './disputeCard.css';

// interface Attachment {
//   content_url: string;
//   content_type?: string;
//   file_name: string;
// }

// interface MessageCardProps {
//   from: 'api' | 'web';
//   content: string;
//   creationTime: string;
//   attachments?: Attachment[];
// }

// // function to render media content
// const RenderMedia = (item: Attachment) => {
//   return (
//     <div className="attachment-item">
//       {item?.content_type?.startsWith('image') ? (
//         <a href={item.content_url} target="_blank" rel="noopener noreferrer">
//           <img
//             alt={item.file_name}
//             src={item.content_url}
//             className="training-attachment"
//           />
//         </a>
//       ) : item?.content_type?.startsWith('video') ? (
//         <video height={100} controls className="training-attachment">
//           <source src={item.content_url} />
//         </video>
//       ) : item?.content_type?.startsWith('audio') ? (
//         <audio controls className="training-attachment">
//           <source src={item.content_url} />
//         </audio>
//       ) : item.file_name.endsWith('.doc') ||
//         item.file_name.endsWith('.docx') ? (
//         <a href={item.content_url} target="_blank" rel="noopener noreferrer">
//           <img
//             alt="Document"
//             src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
//             className="training-attachment"
//           />
//           <p>{item.file_name}</p>
//         </a>
//       ) : item.file_name.endsWith('.pdf') ? (
//         <a href={item.content_url} target="_blank" rel="noopener noreferrer">
//           <img
//             alt="PDF Document"
//             src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
//             className="training-attachment"
//           />
//           <p>{item.file_name}</p>
//         </a>
//       ) : (
//         <a href={item.content_url} target="_blank" rel="noopener noreferrer">
//           <img
//             alt="Excel Document"
//             src="https://www.tenforums.com/geek/gars/images/2/types/thumb__xcel.png"
//             className="training-attachment"
//           />
//         </a>
//       )}
//     </div>
//   );
// };

// // reusable message card
// const DisputeMessageCard: React.FC<MessageCardProps> = ({
//   from,
//   content,
//   creationTime,
//   attachments = [],
// }) => {
//   // get details from local storage
//   const userEmail =
//     typeof window !== 'undefined'
//       ? window?.localStorage?.getItem('email')
//       : null;
//   return (
//     <div className={`message-block ${from === 'api' ? 'admin' : 'user'}`}>
//       <div className="message-header">
//         <div className="d-flex gap-2">
//           <strong>{from === 'api' ? 'To:' : 'From:'}</strong>
//           <p>Support Team</p>
//         </div>
//         {from === 'api' && (
//           <div className="d-flex gap-2">
//             <strong>From: </strong>
//             <p>{userEmail}</p>
//           </div>
//         )}
//         <div className="d-flex gap-2">
//           <p>{formatDate(creationTime)}</p>
//         </div>
//       </div>
//       <div>{parseHtmlString(content)}</div>
//       {attachments.length > 0 && (
//         <div className="attachments">
//           {attachments.map((attachment, index) => (
//             <div key={index}>{RenderMedia(attachment)}</div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default DisputeMessageCard;

'use client';
// custom
import { formatDate, parseHtmlString } from 'apps/seller/utils';
// css
import './disputeCard.css';
import { DOC_ICON, EXCEL_ICON, PDF_ICON } from 'apps/seller/assets';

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
  showDate?: boolean;
}

// function to render media content
const RenderMedia = (item: Attachment) => {
  return (
    <div className="attachment-item">
      {['.png', '.jpg', '.jpeg'].some((ext) =>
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
      ) : item?.file_name.endsWith('.doc') ||
        item.file_name.endsWith('.docx') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img alt="Document" src={DOC_ICON} className="training-attachment-2" />
        </a>
      ) : item.file_name.endsWith('.pdf') ? (
        <a href={item.content_url} target="_blank" rel="noopener noreferrer">
          <img alt="PDF Document" src={PDF_ICON} className="training-attachment-2" />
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

const DisputeMessageCard: React.FC<MessageCardProps> = ({
  from,
  content,
  creationTime,
  attachments = [],
  showDate = false,
}) => {
  const userEmail =
    typeof window !== 'undefined'
      ? window?.localStorage?.getItem('email')
      : null;
  const isUser = from === 'api';
  const [messageDate, messageTime] = formatDate(creationTime)
    .split(',')
    .map((item) => item.trim());

  return (
    <div className={`message-row ${isUser ? 'user' : 'admin'}`}>
      {showDate && (
        <div className="message-date-row">
          <span className="message-date-chip">{messageDate}</span>
        </div>
      )}

      <div className="message-meta">
        <p className="message-label">
          {!isUser  && "From: Support Team"}
        </p>
      </div>

      <div className={`message-content ${isUser ? 'user' : 'admin'}`}>
        <div className={`message-bubble ${isUser ? 'user' : 'admin'}`}>
          <div className="message-body">{parseHtmlString(content)}</div>
        </div>

        {attachments.length > 0 && (
          <div className="attachments">
            {attachments.map((attachment, index) => (
              <div key={index} className="attachment-item">
                {RenderMedia(attachment)}
              </div>
            ))}
          </div>
        )}

        <p className="message-time">{messageTime}</p>
      </div>
    </div>
  );
};

export default DisputeMessageCard;

