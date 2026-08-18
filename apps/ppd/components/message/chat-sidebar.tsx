import React from 'react';
import { formatmesssageDate } from 'apps/ppd/utils/functions';
import './chat-sidebar.css';

interface ChatUser {
  id: string;
  receiverUser?: { 
    image?: string; 
    fullName?: string;
    isOnline?: boolean;
  };
  lastMessage?: {
    createdAt?: string;
    content?: { text?: string };
    sender?: string;
    media?: unknown[];
  };
  muted?: {
    buyer?: boolean;
    seller?: boolean;
    ppd?: boolean;
    transx?: boolean;
  };
  unreadCount?: {
    buyer?: number;
    seller?: number;
    ppd?: number;
    transx?: number;
  };
  buyerId?: string;
  sellerId?: string;
  ppdId?: string;
  transxId?: string;
  isBlockedByMe?: boolean;
  isBlockedByOther?: boolean;
}

interface ChatListProps {
  mainChatList: ChatUser[];
  selectedUser: ChatUser | null;
  hoveredUser: ChatUser | null;
  setHoveredUser: (user: ChatUser | null) => void;
  handleUserClick: (user: ChatUser, index: number) => void;
  formatDate: (date: string, format: string) => string;
  loading?: boolean;
}

const ChatSidebar: React.FC<ChatListProps> = ({
  mainChatList,
  selectedUser,
  hoveredUser,
  setHoveredUser,
  handleUserClick,
  formatDate,
  loading = false,
}) => {
  // Function to get initials from full name
  const getInitials = (name: string = '') => {
    if (!name) return 'NA';
    const words = name.trim().split(' ');
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  // Function to generate a consistent color based on name
  const getAvatarColor = (name: string = '') => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
      '#98D8C8', '#6C5CE7', '#A29BFE', '#FD79A8'
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  if (!mainChatList || mainChatList.length === 0) {
    return <div className="text-center text-muted py-4">No result found</div>;
  }
  
  return (
    <div className="chat-sidebar-list">
      {mainChatList.map((user, index) => {
        const { id, receiverUser, lastMessage, muted, unreadCount, isBlockedByMe, isBlockedByOther } = user;
        const { image, fullName, isOnline } = receiverUser || {};
        const { createdAt, content, sender, media } = lastMessage || {};
        const lastMessageText = content?.text
          ? content?.text?.length > 35
            ? content?.text?.slice(0, 35) + '...'
            : content?.text
          : '';
        // An attachment-only message carries no text, so the row read as
        // "No messages yet" even though a file had just arrived.
        const attachmentCount = Array.isArray(media) ? media.length : 0;
        const hasAttachmentOnly = !lastMessageText && attachmentCount > 0;
        const formattedTime: string = createdAt
          ? formatmesssageDate(createdAt)
          : '';
        const isSelected = id === selectedUser?.id;
        const isHovered = id === hoveredUser?.id;
        const isMuted = muted?.ppd ;
        const unreadMessages = isMuted ? 0 : unreadCount?.ppd || 0;
        
        const initials = getInitials(fullName);
        const avatarBgColor = getAvatarColor(fullName || '');

        return (
          <div
            key={id}
            className={`chat-sidebar-item ${
              isSelected ? 'active' : ''
            } ${isHovered ? 'hovered' : ''}`}
            onMouseEnter={() => setHoveredUser(user)}
            onMouseLeave={() => setHoveredUser(null)}
            onClick={() => handleUserClick(user, index)}
          >
            <div className="d-flex align-items-start w-100">
              {/* Avatar with Online Status */}
              <div className="position-relative me-3">
                <div className="chat-avatar-wrapper">
                  {image ? (
                    <img
                      src={image}
                      alt={fullName || 'N/A'}
                      className="chat-avatar"
                    />
                  ) : (
                    <div 
                      className="chat-avatar chat-avatar-initials"
                      style={{ backgroundColor: avatarBgColor }}
                    >
                      <span>{initials}</span>
                    </div>
                  )}
                  {isOnline && (
                    <span className="online-status-indicator"></span>
                  )}
                </div>
              </div>
              
              {/* Chat Info */}
              <div className="chat-info flex-grow-1 overflow-hidden">
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <h6 className="chat-user-name mb-0" translate="no">{fullName || 'N/A'}</h6>
                  <span className="chat-time">{formattedTime}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  {/* translate="no": Google Translate rewrites text nodes into <font>
                      wrappers and the DOM guard then skips React's removal of the old
                      node, which leaves the previous preview next to the new one when a
                      message arrives live. */}
                  <p className="chat-last-message mb-0" translate="no" style={(isBlockedByMe || isBlockedByOther) ? { color: '#dc3545' } : undefined}>
                    {isBlockedByMe ? (
                      'You blocked this user'
                    ) : isBlockedByOther ? (
                      <>
                        <i className="bi bi-slash-circle me-1"></i>
                        You are blocked by this user
                      </>
                    ) : (
                      <>
                        {sender === 'ppd' && 'You: '}
                        {hasAttachmentOnly ? (
                          <>
                            <i className="bi bi-paperclip me-1"></i>
                            {attachmentCount > 1
                              ? `${attachmentCount} Attachments`
                              : 'Attachment'}
                          </>
                        ) : (
                          lastMessageText || 'No messages yet'
                        )}
                      </>
                    )}
                  </p>
                  <div className="d-flex align-items-center gap-2">
                    {isMuted && (
                      <i className="bi bi-bell-slash-fill text-muted" style={{ fontSize: '14px' }} title="Muted"></i>
                    )}
                    {unreadMessages > 0 && (
                      <span className="unread-badge">
                        {String(unreadMessages).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {loading && (
        <div className="d-flex justify-content-center p-3">
          <div className="spinner-border spinner-border-sm text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatSidebar;
