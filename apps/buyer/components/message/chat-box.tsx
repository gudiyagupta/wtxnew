'use client';
import attachFile from '../../assets/fileAttach.png';
import attachmentIcon from '../../../../libs/shared/ui/src/assets/attachment-icon.png';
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
  sendMessageHandler: (text: string) => Promise<boolean> | boolean | void;
  setOpenMessageOrder: (open: boolean) => void;
  setOpenRFD: (open: boolean) => void;
  setMedia: React.Dispatch<React.SetStateAction<MediaItem[]>>;
  replyToMessage?: any;
  onClearReply?: () => void;
  onTyping?: (type: 'typing' | 'stopTyping') => void;
  isGroupChat?: boolean;
  orderStatus?: string;
  groupParticipants?: Array<{ businessName: string; role: string }>;
  onMentionSelect?: (businessName: string) => void;
  isBlockedByMe?: boolean;
}

const ChatBox: React.FC<ChatBoxProps> = ({
  media = [],
  mentionedPoList = [],
  mentionedRfqList = [],
  taggedProduct,
  onRemoveProduct,
  sendMessageHandler,
  setOpenMessageOrder,
  setOpenRFD,
  setMedia,
  replyToMessage,
  onClearReply,
  onTyping,
  isGroupChat = false,
  orderStatus,
  groupParticipants = [],
  onMentionSelect,
  isBlockedByMe = false,
}) => {
  // Draft text is owned locally so typing only re-renders ChatBox, not the
  // whole message page. It resets naturally because the parent remounts ChatBox
  // when the selected chat changes.
  const [value, setValue] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerAttachments, setViewerAttachments] = useState<MediaItem[]>([]);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const typingTimeoutRef = useRef<any>(null);
  const isTypingRef = useRef(false); // Track if typing event was sent
  const [mentionQuery, setMentionQuery] = useState('');
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploadingFiles, setUploadingFiles] = useState<Array<{
    tempId: string;
    name: string;
    type: string;
    previewUrl?: string;
    progress: number;
  }>>([]);

  // Check if order is in terminal state
  const isTerminalState = orderStatus === 'Delivered' || orderStatus === 'Cancelled';
  const isDisabled = isBlockedByMe || (isGroupChat && isTerminalState);

  // Handle @ mention detection for group chats
  useEffect(() => {
    if (!isGroupChat || !value) {
      setShowMentionDropdown(false);
      return;
    }

    const cursorPosition = inputRef.current?.selectionStart || value.length;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');

    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
      // Check if there's a space or end of string after @
      if (!textAfterAt.includes(' ') && !textAfterAt.includes('\n')) {
        setMentionQuery(textAfterAt);
        setShowMentionDropdown(true);
        
        // Position dropdown near cursor (simplified)
        if (inputRef.current) {
          const rect = inputRef.current.getBoundingClientRect();
          setMentionPosition({
            top: rect.top - 200,
            left: rect.left,
          });
        }
      } else {
        setShowMentionDropdown(false);
      }
    } else {
      setShowMentionDropdown(false);
    }
  }, [value, isGroupChat]);

  // Filter participants for mention autocomplete
  const filteredParticipants = groupParticipants.filter((p) =>
    p.businessName.toLowerCase().includes(mentionQuery.toLowerCase())
  );

  // Handle mention selection
  const handleMentionSelect = (businessName: string) => {
    if (!inputRef.current) return;
    
    const cursorPosition = inputRef.current.selectionStart || value.length;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const beforeAt = value.substring(0, lastAtIndex);
      const afterCursor = value.substring(cursorPosition);
      const newValue = `${beforeAt}@${businessName} ${afterCursor}`;
      setValue(newValue);
      setShowMentionDropdown(false);
      
      // Focus back on input
      setTimeout(() => {
        inputRef.current?.focus();
        const newCursorPos = lastAtIndex + businessName.length + 2; // +2 for @ and space
        inputRef.current?.setSelectionRange(newCursorPos, newCursorPos);
      }, 0);
    }
    
    if (onMentionSelect) {
      onMentionSelect(businessName);
    }
  };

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
    if (!e.target.files?.length) return;

    const files = Array.from(e.target.files);

    // Create temp placeholders immediately so user sees thumbnails right away
    const tempEntries = files.map((file) => ({
      tempId: `tmp-${Math.random().toString(36).substring(2, 9)}`,
      name: file.name,
      type: file.type.split('/')[0],
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      progress: 0,
    }));

    setUploadingFiles((prev) => [...prev, ...tempEntries]);

    const uploadPromises = files.map(async (file, i) => {
      const { tempId, previewUrl } = tempEntries[i];
      try {
        const fileExtension = file.name.split('.').pop();
        const fileName = `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`;

        const result = await Storage.put(fileName, file, {
          contentType: file.type,
          progressCallback(progress: { loaded: number; total: number }) {
            const pct = Math.round((progress.loaded / progress.total) * 100);
            setUploadingFiles((prev) =>
              prev.map((f) => (f.tempId === tempId ? { ...f, progress: pct } : f))
            );
          },
        });

        const url = (await Storage.get(result.key, { level: 'public' })).split('?')[0];

        // Cleanup object URL memory
        if (previewUrl) URL.revokeObjectURL(previewUrl);

        // Remove placeholder, let completed thumbnail take its place
        setUploadingFiles((prev) => prev.filter((f) => f.tempId !== tempId));

        return { id: result.key, name: result.key, type: file.type.split('/')[0], url };
      } catch (err: any) {
        setUploadingFiles((prev) => prev.filter((f) => f.tempId !== tempId));
        toast.error(err?.message || `Failed to upload ${file.name}`);
        return null;
      }
    });

    const results = (await Promise.all(uploadPromises)).filter(Boolean) as MediaItem[];
    if (results.length) setMedia((prev) => [...prev, ...results]);

    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  const handleRemoveImage = (url: string) => {
    setMedia((prev) => prev.filter((item) => item.url !== url));
  };

  // Send the message and clear the draft only when the parent confirms success
  // (mirrors the old behaviour where setValue('') ran on the success path only).
  const handleSend = async () => {
    if (isDisabled) return;
    const sent = await sendMessageHandler(value);
    if (sent) setValue('');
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
      <div key={item.id} className="position-relative" style={{ marginRight: '8px' }}>
        <div 
          className="cursor-pointer"
          onClick={() => openAttachmentViewer(media, index)}
          style={{ 
            width: '90px', 
            height: '90px', 
            borderRadius: '8px',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {isImage ? (
            <img
              src={item.url}
              alt="attachment"
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover'
              }}
            />
          ) : isVideo ? (
            <div className="position-relative bg-light" style={{ width: '100%', height: '100%' }}>
              <video
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              >
                <source src={item.url} type="video/mp4" />
              </video>
              <div className="position-absolute top-50 start-50 translate-middle">
                <i className="bi bi-play-circle-fill text-white" style={{ fontSize: '1.5rem' }}></i>
              </div>
            </div>
          ) : (
            <div className="d-flex flex-column align-items-center justify-content-center bg-light h-100">
              <img
                src={placeholderImg}
                alt="document"
                style={{ width: '40px', height: '40px', objectFit: 'contain' }}
              />
              <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                {isWordDoc ? 'DOC' : isPDF ? 'PDF' : 'FILE'}
              </small>
            </div>
          )}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleRemoveImage(item.url);
          }}
          style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0
          }}
        >
          <i className="bi bi-x text-dark" style={{ fontSize: '0.75rem', fontWeight: 'bold' }}></i>
        </button>
      </div>
    );
  };

  return (
    <div className="mb-3 ps-5" style={{ position: 'relative' }}>
      {taggedProduct && (
        <div className="mb-3">
          <ProductCard
            product={taggedProduct}
            onRemove={onRemoveProduct}
            isClickable={true}
          />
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

      {/* Main Input Box Container */}
      <div
        style={{
          backgroundColor: 'white',
          border: '1px solid #dee2e6',
          borderRadius: '12px',
          padding: '12px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '60px'
        }}
      >
        {/* Content Area - Expands upward when reply/attachments are added */}
        {(replyToMessage || media.length > 0 || uploadingFiles.length > 0) && (
          <div style={{ flex: '0 0 auto', marginBottom: '12px' }}>
            {/* Reply Indicator - Inside the input box */}
            {replyToMessage && (
              <div className="reply-indicator mb-3 position-relative">
                <div className="reply-bubble">
                  <div className="reply-header">
                    <span className="reply-sender-name" translate="no">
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

            {/* Attached Media Thumbnails - completed + in-progress */}
            {(media.length > 0 || uploadingFiles.length > 0) && (
              <div
                className="d-flex"
                style={{ flexWrap: 'wrap', gap: '8px' }}
              >
                {media.map((item, index) => renderMediaItem(item, index))}

                {/* Upload progress placeholders */}
                {uploadingFiles.map((file) => (
                  <div key={file.tempId} style={{ position: 'relative', marginRight: '0' }}>
                    <div
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        position: 'relative',
                        backgroundColor: '#f0f2f5',
                        flexShrink: 0,
                      }}
                    >
                      {/* Preview background */}
                      {file.previewUrl ? (
                        <img
                          src={file.previewUrl}
                          alt="uploading"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.75 }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '4px',
                          }}
                        >
                          <i className="bi bi-file-earmark text-muted" style={{ fontSize: '1.6rem' }}></i>
                          <small style={{ fontSize: '0.6rem', color: '#6c757d', textTransform: 'uppercase' }}>
                            {file.name.split('.').pop()}
                          </small>
                        </div>
                      )}

                      {/* Progress bar — bottom edge, grows left to right */}
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          backgroundColor: 'rgba(255,255,255,0.35)',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${file.progress}%`,
                            backgroundColor: '#0d6efd',
                            transition: 'width 0.18s ease',
                            borderRadius: '0 2px 2px 0',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Input and Icons Row - Fixed at Bottom */}
        <div 
          className="d-flex align-items-center" 
          style={{ 
            position: 'relative',
            flex: '0 0 auto'
          }}
        >
          <style>{`
            .mention_class:focus,
            .form-control.mention_class:focus,
            input.mention_class:focus {
              outline: none !important;
              border: none !important;
              box-shadow: none !important;
            }
          `}</style>
          <input
            ref={inputRef}
            type="text"
            className="form-control mention_class padding-0"
            value={value}
            disabled={isDisabled}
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
            placeholder={
              isDisabled
                ? 'This chat is read-only'
                : replyToMessage
                ? 'Reply message'
                : 'Write a message...'
            }
            onKeyUp={(event) => {
              if (event.key === 'Enter' && !isDisabled) {
                handleSend();
              }
            }}
            onFocus={(e) => {
              e.target.style.outline = 'none';
              e.target.style.border = 'none';
              e.target.style.boxShadow = 'none';
            }}
            onBlur={(e) => {
              e.target.style.outline = 'none';
              e.target.style.border = 'none';
              e.target.style.boxShadow = 'none';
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
            style={{
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
              flex: 1,
              fontSize: '1rem',
              backgroundColor: 'transparent',
              opacity: isDisabled ? 0.6 : 1,
              cursor: isDisabled ? 'not-allowed' : 'text',
            }}
          />
          
          {/* Mention Autocomplete Dropdown for Group Chats */}
          {isGroupChat && showMentionDropdown && filteredParticipants.length > 0 && (
            <div
              className="mention-dropdown"
              style={{
                position: 'absolute',
                bottom: '100%',
                left: mentionPosition.left,
                backgroundColor: 'white',
                border: '1px solid #dee2e6',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                maxHeight: '200px',
                overflowY: 'auto',
                zIndex: 1000,
                minWidth: '250px',
                marginBottom: '8px',
              }}
            >
              <div
                style={{
                  padding: '8px 12px',
                  fontSize: '12px',
                  color: '#6c757d',
                  borderBottom: '1px solid #e0e0e0',
                  fontWeight: 500,
                }}
              >
                Mention someone...
              </div>
              {filteredParticipants.map((participant, index) => (
                <div
                  key={index}
                  onClick={() => handleMentionSelect(participant.businessName)}
                  style={{
                    padding: '10px 12px',
                    cursor: 'pointer',
                    borderBottom: index < filteredParticipants.length - 1 ? '1px solid #f0f0f0' : 'none',
                    transition: 'background-color 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f8f9fa';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div translate="no" style={{ fontWeight: 600, fontSize: '14px', color: '#183B59', marginBottom: '2px' }}>
                    {participant.businessName}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    {participant.role}
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* Icons on the right */}
          <div className="d-flex align-items-center" style={{ gap: '10px' }}>
            {/* Mention Button - Only show PO/RFQ mentions for non-group chats */}
            {!isGroupChat && (
              <>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen((prev) => !prev)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: '4px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <img 
                    src={mentionIcon.src} 
                    alt="mention" 
                    style={{ width: '20px', height: '20px' }}
                  />
                </button>
                {isDropdownOpen && (
                  <ul 
                    className="dropdown-menu show position-absolute"
                    style={{ 
                      bottom: '100%',
                      right: '0',
                      marginBottom: '8px',
                      zIndex: 1000
                    }}
                  >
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
              </>
            )}

            {/* Attachment Button */}
            <button
              type="button"
              style={{
                background: 'transparent',
                border: 'none',
                padding: '4px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <input
                id="fileUpload"
                type="file"
                style={{ display: 'none' }}
                multiple
                accept="image/*, .pdf, .doc, .docx, .mp4"
                onChange={handleUploadImg}
              />
              <label htmlFor="fileUpload" style={{ margin: 0, cursor: 'pointer' }}>
                <img
                  src={attachmentIcon.src}
                  alt="attachment"
                  style={{ width: '20px', height: '10px' }}
                />
              </label>
            </button>

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={isDisabled}
              style={{
                backgroundColor: isDisabled ? '#6c757d' : '#183B59',
                border: 'none',
                borderRadius: '6px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                padding: 0,
                opacity: isDisabled ? 0.6 : 1,
              }}
            >
              <i className="bi bi-send-fill" style={{ color: 'white', fontSize: '16px' }}></i>
            </button>
          </div>
        </div>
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
