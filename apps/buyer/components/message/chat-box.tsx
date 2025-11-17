'use client';
import attachFile from '../../assets/fileAttach.png';
import sendIcon from '../../assets/sendIcon.png';
import mentionIcon from '../../assets/Mention.png';
import toast from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import { useEffect, useRef, useState } from 'react';
import AttachmentViewer from './attachment-viewer';
import ProductCard from './product-card';
import './product-card.css';

interface MediaItem {
  id?: string;
  url: string;
  type: string;
}

interface ProductItem {
  productId: string;
  productName: string;
  productPrice: string;
  productMinQuantity: number;
  productImage?: string;
  sellerId?: string;
  sellerName?: string;
  sellerImage?: string;
}

interface ChatBoxProps {
  media: MediaItem[];
  mentionedPoList: { id: string }[];
  mentionedRfqList: { id: string }[];
  taggedProduct?: ProductItem;
  onRemoveProduct?: () => void;
  value: string;
  setValue: (value: string) => void;
  sendMessageHandler: () => void;
  setOpenMessageOrder: (open: boolean) => void;
  setOpenRFD: (open: boolean) => void;
  setMedia: React.Dispatch<React.SetStateAction<MediaItem[]>>;
  replyToMessage?: any;
  onClearReply?: () => void;
  onTyping?: (type: 'typing' | 'stopTyping') => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({
  media = [],
  mentionedPoList = [],
  mentionedRfqList = [],
  taggedProduct,
  onRemoveProduct,
  value,
  setValue,
  sendMessageHandler,
  setOpenMessageOrder,
  setOpenRFD,
  setMedia,
  replyToMessage,
  onClearReply,
  onTyping,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerAttachments, setViewerAttachments] = useState<MediaItem[]>([]);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const typingTimeoutRef = useRef<any>(null);
  const isTypingRef = useRef(false); // Track if typing event was sent

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const openAttachmentViewer = (attachments: MediaItem[], initialIndex: number = 0) => {
    setViewerAttachments(attachments);
    setViewerInitialIndex(initialIndex);
    setViewerOpen(true);
  };

  const renderMediaItem = (item: MediaItem, index: number) => {
    const isImage = item.type === 'image';
    const isVideo = item.type === 'video';

    // Infer document type from filename or URL when type is generic like "application"
    const nameOrUrl = (item as any)?.name || item.url || '';
    const lowerName = nameOrUrl.toLowerCase();
    const isWordDoc = lowerName.endsWith('.doc') || lowerName.endsWith('.docx');
    const isPDF = lowerName.endsWith('.pdf');
    
    const placeholderImg = isWordDoc
      ? 'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
      : 'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png';

    return (
      <div key={item.id} className="mx-2 position-relative">
        <div 
          className="attachment-preview cursor-pointer"
          onClick={() => openAttachmentViewer(media, index)}
        >
          {isImage ? (
            <img
              src={item.url}
              alt="attachment"
              width={160}
              height={100}
              className="rounded object-cover"
            />
          ) : isVideo ? (
            <div className="position-relative bg-light rounded">
              <video
                muted
                className="rounded"
                width={160}
                height={100}
              >
                <source src={item.url} type="video/mp4" />
              </video>
              <div className="video-play-overlay">
                <i className="bi bi-play-circle-fill text-white"></i>
              </div>
            </div>
          ) : (
            <div className="document-preview d-flex flex-column align-items-center justify-content-center bg-light rounded" 
                 style={{ width: '160px', height: '100px' }}>
              <img
                src={placeholderImg}
                alt="document"
                width={50}
                height={50}
                className="rounded object-contain"
              />
              <small className="text-muted mt-1">
                {isWordDoc ? 'DOC' : isPDF ? 'PDF' : 'FILE'}
              </small>
            </div>
          )}
        </div>
        <i
          className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer text-danger"
          onClick={(e) => {
            e.stopPropagation();
            handleRemoveImage(item.url);
          }}
          style={{ fontSize: '1.2rem' }}
        ></i>
      </div>
    );
  };

  return (
    <div className="input-group chat-box mb-3 ps-5 d-flex flex-column">
      {/* Reply Indicator */}
      {replyToMessage && (
        <div className="reply-indicator mb-3 position-relative">
          <div className="reply-bubble">
            <div className="reply-header">
              <span className="reply-sender-name">
                {replyToMessage?.senderName || 'User'}
              </span>
              <span className="reply-timestamp">
                {replyToMessage?.updatedAt ? 
                  new Date(replyToMessage.updatedAt).toLocaleString('en-US', {
                    month: '2-digit',
                    day: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  }).replace(',', '') : 
                  ''}
              </span>
            </div>
            <div className="reply-content">
              <div className="reply-line"></div>
              <span className="reply-text">
                {replyToMessage?.content?.text ? (
                  replyToMessage.content.text.length > 50 
                    ? `${replyToMessage.content.text.substring(0, 50)}...`
                    : replyToMessage.content.text
                ) : (
                  <span className="text-muted">Media message</span>
                )}
              </span>
            </div>
            <button
              className="reply-close-btn"
              onClick={onClearReply}
              title="Cancel reply"
            >
              <i className="bi bi-x"></i>
            </button>
          </div>
        </div>
      )}

      {taggedProduct && (
        <div className="mb-3">
          <ProductCard
            product={taggedProduct}
            onRemove={onRemoveProduct}
            isClickable={true}
          />
        </div>
      )}

      {media.length > 0 && (
        <div className="d-flex pb-5 w-100 overflow-x-scroll">
          {media.map((item, index) => renderMediaItem(item, index))}
        </div>
      )}

      {(mentionedPoList.length > 0 || mentionedRfqList.length > 0) && (
        <div className="mb-3">
          <span className="text-black ms-5">Mentions - </span>
          {[...mentionedPoList, ...mentionedRfqList].map(({ id }) => (
            <span key={id} className="text-info me-2">
              @{id.includes('PO') ? 'PO' : 'RFQ'}_ID_{id}
            </span>
          ))}
        </div>
      )}

      <div className="d-flex">
        <input
          type="text"
          className="form-control chat-textbox mention_class"
          value={value}
          onChange={(e) => {
            const newValue = e.target.value;
            setValue(newValue);

            if (!onTyping) return;

            // Send 'typing' ONLY ONCE when user starts typing
            if (newValue && !isTypingRef.current) {
              isTypingRef.current = true;
              onTyping('typing');
            }

            // Clear previous timeout
            if (typingTimeoutRef.current) {
              clearTimeout(typingTimeoutRef.current);
            }

            // Auto-send stopTyping after 2 seconds of inactivity
            typingTimeoutRef.current = setTimeout(() => {
              if (isTypingRef.current) {
                isTypingRef.current = false;
                onTyping('stopTyping');
              }
            }, 2000);

            // If input is cleared, immediately send stopTyping
            if (!newValue && isTypingRef.current) {
              isTypingRef.current = false;
              onTyping('stopTyping');
            }
          }}
          placeholder="Write a message..."
          onKeyUp={(event) => event.key === 'Enter' && sendMessageHandler()}
          onBlur={() => {
            // Clear timeout
            if (typingTimeoutRef.current) {
              clearTimeout(typingTimeoutRef.current);
            }
            // Send stopTyping when leaving input field
            if (isTypingRef.current && onTyping) {
              isTypingRef.current = false;
              onTyping('stopTyping');
            }
          }}
        />
        <button
          type="button"
          className="mic-button"
          onClick={() => setIsDropdownOpen((prev) => !prev)}
        >
          <img className="mentionIcon" src={mentionIcon.src} alt="mention" />
        </button>
        {isDropdownOpen && (
          <ul className="dropdown-menu show position-absolute mt-2 mention-button">
            <li>
              <button
                className="dropdown-item cursor-pointer"
                onClick={() => {
                  setOpenMessageOrder(true);
                  setIsDropdownOpen(false);
                }}
              >
                Mention PO
              </button>
            </li>
            <li>
              <button
                className="dropdown-item cursor-pointer"
                onClick={() => {
                  setOpenRFD(true);
                  setIsDropdownOpen(false);
                }}
              >
                Mention RFQ
              </button>
            </li>
          </ul>
        )}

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
            <img
              className="micIcon cursor-pointer"
              src={attachFile.src}
              alt="attachment"
            />
          </label>
        </button>

        <button className="input-group-buttons" onClick={sendMessageHandler}>
          <img className="send-button" src={sendIcon.src} alt="sendIcon" />
        </button>
      </div>
      
      <AttachmentViewer
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        attachments={viewerAttachments}
        initialIndex={viewerInitialIndex}
      />
    </div>
  );
};

export default ChatBox;
