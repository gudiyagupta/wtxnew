// third-party
import React, { useRef } from 'react';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import Image from 'next/image';
// custom
import sendIcon from '../../assets/sendIcon.png';
import { AT_ICON, LINK_ICON } from 'apps/seller/assets';

interface MediaItem {
  id?: string;
  url: string;
  type: string;
}

interface ChatBoxProps {
  media: MediaItem[];
  mentionedPoList: { id: string }[];
  mentionedRfqList: { id: string }[];
  value: string;
  setValue: (value: string) => void;
  sendMessageHandler: () => void;
  setOpenMessageOrder: (open: boolean) => void;
  setOpenRFD: (open: boolean) => void;
  setMedia: React.Dispatch<React.SetStateAction<MediaItem[]>>;
  replyToMessage?: any;
  setReplyToMessage?: (message: any) => void;
  selectedUser?: any;
  emitTyping?: (type: 'typing' | 'stopTyping') => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({
  media = [],
  mentionedPoList = [],
  mentionedRfqList = [],
  value,
  setValue,
  sendMessageHandler,
  setOpenMessageOrder,
  setOpenRFD,
  setMedia,
  replyToMessage,
  setReplyToMessage,
  selectedUser,
  emitTyping,
}) => {
  const typingTimeoutRef = useRef<any>(null);
  const isTypingRef = useRef(false);

  // Handle input change with typing indicator
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setValue(newValue);

    if (emitTyping) {
      // Emit typing event once when user starts typing
      if (!isTypingRef.current && newValue.length > 0) {
        emitTyping('typing');
        isTypingRef.current = true;
      }

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to emit stopTyping after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        if (isTypingRef.current) {
          emitTyping('stopTyping');
          isTypingRef.current = false;
        }
      }, 2000);
    }
  };

  // Handle input focus (when user enters input field)
  const handleInputFocus = () => {
    if (emitTyping && value.length > 0 && !isTypingRef.current) {
      emitTyping('typing');
      isTypingRef.current = true;
    }
  };

  // Handle input blur (when user leaves input field)
  const handleInputBlur = () => {
    if (emitTyping && isTypingRef.current) {
      emitTyping('stopTyping');
      isTypingRef.current = false;
    }
    
    // Clear timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  };

  // Handle send message
  const handleSend = () => {
    // Emit stopTyping before sending
    if (emitTyping && isTypingRef.current) {
      emitTyping('stopTyping');
      isTypingRef.current = false;
    }
    
    // Clear timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    sendMessageHandler();
  };

  const handleUploadImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const toastId = toast.loading('Uploading...');
    try {
      if (e.target.files?.length) {
        const uploadPromises = Array.from(e.target.files).map(async (file) => {
          const fileExtension = file.name.split('.').pop();
          const fileName = `WTX-${Math.random()
            .toString(36)
            .substring(2, 15)}.${fileExtension}`;
          const result = await Storage.put(fileName, file, {
            contentType: file.type,
          });
          const url = (
            await Storage.get(result.key, { level: 'public' })
          ).split('?')[0];
          return {
            id: result.key,
            name: result.key,
            type: file.type.split('/')[0],
            url,
          };
        });

        const uploadResults = await Promise.all(uploadPromises);
        setMedia((prev) => [...prev, ...uploadResults]);
        toast.success('Upload successful');
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemoveImage = (url: string) => {
    setMedia((prev) => prev.filter((item) => item.url !== url));
  };

  const renderMediaItem = (item: MediaItem) => {
    const isImage = item.type === 'image';
    const isVideo = item.type === 'video';
    const isWordDoc =
      item.type.includes('application/msword') ||
      item.type.includes('officedocument.wordprocessingml');
    const placeholderImg = isWordDoc
      ? 'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
      : 'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';

    return (
      <div key={item.id} className="mx-2 position-relative">
        {isImage ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src={item.url}
              alt="attachment"
              width={160}
              height={100}
              className="rounded object-cover"
            />
          </a>
        ) : isVideo ? (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="d-flex position-relative bg-light rounded-2"
          >
            <video
              autoPlay
              muted
              loop
              className="rounded"
              width={160}
              height={100}
            >
              <source src={item.url} type="video/mp4" />
            </video>
          </a>
        ) : (
          <a href={item.url} target="_blank" rel="noopener noreferrer">
            <img
              src={placeholderImg}
              alt="document"
              width={100}
              height={100}
              className="rounded object-contain"
            />
          </a>
        )}
        <i
          className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
          onClick={() => handleRemoveImage(item.url)}
        ></i>
      </div>
    );
  };

  return (
    <div className="input-group chat-box mb-3 ps-5 d-flex flex-column">
      {/* Reply Preview */}
      {replyToMessage && (
        <div className="reply-preview-container mb-2 ms-5 p-2 border-start border-3 border-info bg-light rounded">
          <div className="d-flex justify-content-between align-items-start">
            <div className="flex-grow-1">
              <small className="text-muted d-block mb-1 fw-bold">
                <i className="bi bi-reply-fill me-1"></i>
                {replyToMessage.sender === 'seller' ? 'You' : 
                           selectedUser?.receiverUser?.fullName || 'User'} • {replyToMessage.updatedAt ? 
                           new Date(replyToMessage.updatedAt).toLocaleString('en-US', {
                             month: '2-digit',
                             day: '2-digit',
                             year: 'numeric',
                             hour: '2-digit',
                             minute: '2-digit',
                             hour12: true
                           }).replace(',', '') : ''}
              </small>
              <p className="mb-0 text-truncate small text-dark">
                {replyToMessage.content?.text || 'Media message'}
              </p>
            </div>
            <button
              type="button"
              className="btn-close btn-sm ms-2"
              onClick={() => setReplyToMessage?.(null)}
              aria-label="Cancel reply"
            ></button>
          </div>
        </div>
      )}

      {media.length > 0 && (
        <div className="d-flex pb-5 w-100 overflow-x-scroll">
          {media.map(renderMediaItem)}
        </div>
      )}

      {(mentionedPoList.length > 0 || mentionedRfqList.length > 0) && (
        <div className="mb-md-3">
          <span className="text-black ms-5">Mentions - </span>
          {[...mentionedPoList, ...mentionedRfqList].map(({ id }) => (
            <span key={id} className="text-info me-2">
              @{id.includes('PO') ? 'PO' : 'RFQ'}_ID_{id}
            </span>
          ))}
        </div>
      )}

      <div className="d-flex align-items-center">
        <input
          type="text"
          className="form-control chat-textbox mention_class chatbox-mobile"
          value={value}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          placeholder="Write a message..."
          onKeyUp={(event) => event.key === 'Enter' && handleSend()}
        />

        <button className="mic-button mt-0" data-bs-toggle="dropdown">
          <Image className="mentionIcon h-30" src={AT_ICON} alt="mention" />
        </button>
        <ul className="dropdown-menu">
          <li>
            <a
              className="dropdown-item cursor-pointer"
              onClick={() => setOpenMessageOrder(true)}
            >
              Mention PO
            </a>
          </li>
          <li>
            <a
              className="dropdown-item cursor-pointer"
              onClick={() => setOpenRFD(true)}
            >
              Mention RFQ
            </a>
          </li>
        </ul>

        <button className="mic-button">
          <input
            id="fileUpload"
            type="file"
            style={{ display: 'none' }}
            multiple
            accept="image/*, .pdf, .doc, .docx, .mp4"
            onChange={handleUploadImg}
          />
          <label htmlFor="fileUpload">
            <Image
              className="micIcon mt-0 cursor-pointer end-0"
              src={LINK_ICON}
              alt="attachment"
              width={24}
            />
          </label>
        </button>

        <button className="input-group-buttons" onClick={handleSend}>
          <img className="send-button" src={sendIcon.src} alt="sendIcon" />
        </button>
      </div>
    </div>
  );
};

export default ChatBox;
