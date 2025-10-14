import React from 'react';
import { formatmesssageDate } from 'apps/ppd/utils/functions';

interface ChatUser {
  id: string;
  receiverUser?: { image?: string; fullName?: string };
  lastMessage?: {
    createdAt?: string;
    content?: { text?: string };
    sender?: string;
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
}

interface ChatListProps {
  mainChatList: ChatUser[];
  selectedUser: ChatUser | null;
  hoveredUser: ChatUser | null;
  setHoveredUser: (user: ChatUser | null) => void;
  handleUserClick: (user: ChatUser, index: number) => void;
  formatDate: (date: string, format: string) => string;
}

const ChatSidebar: React.FC<ChatListProps> = ({
  mainChatList,
  selectedUser,
  hoveredUser,
  setHoveredUser,
  handleUserClick,
  formatDate,
}) => {
  if (!mainChatList || mainChatList.length === 0) {
    return <div className="text-center text-muted py-4">No result found</div>;
  }
  return (
    <ul className="custom-list-group">
      {mainChatList.map((user, index) => {
        const {
          id,
          receiverUser,
          lastMessage,
          muted,
          unreadCount,
          ppdId,
          sellerId,
          transxId,
        } = user;
        const { image, fullName } = receiverUser || {};
        const { createdAt, content, sender } = lastMessage || {};
        const lastMessageText = content?.text
          ? content?.text?.length > 20
            ? content?.text?.slice(0, 20) + '...'
            : content?.text
          : '';
        const formattedTime: string = createdAt
          ? formatmesssageDate(createdAt)
          : '';
        const isSelected = id === selectedUser?.id;
        const isHovered = id === hoveredUser?.id;
        // const unreadMessages =
        //   unreadCount?.buyer ||
        //   unreadCount?.seller ||
        //   unreadCount?.ppd ||
        //   unreadCount?.transx;
        const isMuted =
          muted?.buyer || muted?.seller || muted?.ppd || muted?.transx;
        const unreadMessages = isMuted ? 0 : unreadCount?.ppd || 0;

        // const showUnread =
        //   (ppdId || sellerId || transxId) && !isMuted && unreadMessages;

        return (
          <li
            key={id}
            className={`list-group-item d-flex align-items-center justify-content-between cursor-pointer ${
              isSelected ? 'active selected-user' : ''
            } ${isHovered ? 'selected-user' : ''}`}
            onMouseEnter={() => setHoveredUser(user)}
            onMouseLeave={() => setHoveredUser(null)}
            onClick={() => handleUserClick(user, index)}
          >
            <div className="d-flex align-items-center">
              <img
                src={
                  image ||
                  'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
                }
                alt={fullName || 'N/A'}
                className="avatar rounded-circle me-2"
              />
              <div className="ms-0">
                <p className="mb-0 text-black">{fullName || 'N/A'}</p>
                <p className="greeting-text">{lastMessageText}</p>
              </div>
            </div>
            <div className="d-flex flex-column justify-content-between align-items-end">
              <small className="align-self-baseline">{formattedTime}</small>
              <div className="d-flex align-items-center gap-1">
                {isMuted && (
                  <i className="bi bi-bell-slash-fill text-muted" title="Muted"></i>
                )}
                {unreadMessages > 0 && (
                  <small className="message-count visible">
                    {unreadMessages}
                  </small>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default ChatSidebar;
