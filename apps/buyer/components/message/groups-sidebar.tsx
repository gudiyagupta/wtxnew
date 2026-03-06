import React, { useState } from 'react';
import { formatmesssageDate } from 'apps/buyer/utils/functions';
import './chat-sidebar.css';

interface GroupChat {
  id: string;
  groupName: string;
  executionDirection?: string;
  primaryCounterparty?: string;
  goxPartner?: string;
  orderStatus?: string;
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
  participants?: Array<{
    avatar?: string;
    businessName?: string;
  }>;
}

interface MainPO {
  poId: string;
  projectTitle: string;
  groups: GroupChat[];
}

interface GroupsSidebarProps {
  groupsByPO: MainPO[];
  selectedUser: GroupChat | null;
  hoveredUser: GroupChat | null;
  setHoveredUser: (user: GroupChat | null) => void;
  handleUserClick: (user: GroupChat, index: number) => void;
  formatDate: (date: string, format: string) => string;
  loading?: boolean;
}

const GroupsSidebar: React.FC<GroupsSidebarProps> = ({
  groupsByPO,
  selectedUser,
  hoveredUser,
  setHoveredUser,
  handleUserClick,
  formatDate,
  loading = false,
}) => {
  const [expandedPOs, setExpandedPOs] = useState<Set<string>>(
    new Set(groupsByPO.map((po) => po.poId))
  );

  const togglePO = (poId: string) => {
    setExpandedPOs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(poId)) {
        newSet.delete(poId);
      } else {
        newSet.add(poId);
      }
      return newSet;
    });
  };

  // Calculate aggregated unread count for a PO
  const getPOUnreadCount = (groups: GroupChat[]) => {
    return groups.reduce((total, group) => {
      return total + (group.unreadCount?.buyer || 0);
    }, 0);
  };

  // Get initials for avatar
  const getInitials = (name: string = '') => {
    if (!name) return 'NA';
    const words = name.trim().split(' ');
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  // Get avatar color
  const getAvatarColor = (name: string = '') => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
      '#98D8C8', '#6C5CE7', '#A29BFE', '#FD79A8'
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <div className="chat-sidebar-list" style={{ padding: '20px', textAlign: 'center' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p style={{ color: '#6c757d', fontSize: '14px', marginTop: '12px' }}>Loading groups...</p>
      </div>
    );
  }

  if (groupsByPO.length === 0) {
    return (
      <div className="chat-sidebar-list" style={{ padding: '20px', textAlign: 'center' }}>
        <i className="bi bi-chat-dots" style={{ fontSize: '48px', color: '#6c757d', marginBottom: '12px' }}></i>
        <p style={{ color: '#6c757d', fontSize: '14px' }}>No group chats yet</p>
        <small style={{ color: '#6c757d' }}>Group chats will appear here when GoX is assigned to an order</small>
      </div>
    );
  }

  return (
    <div className="chat-sidebar-list">
      {groupsByPO.map((mainPO) => {
        const isExpanded = expandedPOs.has(mainPO.poId);
        const unreadCount = getPOUnreadCount(mainPO.groups);

        return (
          <div key={mainPO.poId} className="po-accordion">
            {/* Main PO Header */}
            <div
              className="po-header"
              onClick={() => togglePO(mainPO.poId)}
              style={{
                padding: '12px 16px',
                backgroundColor: isExpanded ? '#f8f9fa' : 'transparent',
                borderBottom: '1px solid #e0e0e0',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                transition: 'background-color 0.2s',
              }}
            >
              <div className="d-flex align-items-center" style={{ gap: '8px' }}>
                <i
                  className={`bi bi-chevron-${isExpanded ? 'up' : 'down'}`}
                  style={{ fontSize: '14px', color: '#6c757d' }}
                ></i>
                <span style={{ fontWeight: 600, fontSize: '14px', color: '#183B59' }}>
                  {mainPO.poId} · {mainPO.projectTitle}
                </span>
              </div>
              {unreadCount > 0 && (
                <span className="badge bg-danger rounded-pill" style={{ fontSize: '11px' }}>
                  {unreadCount}
                </span>
              )}
            </div>

            {/* Group Chats Under PO */}
            {isExpanded && (
              <div className="po-groups">
                {mainPO.groups.map((group, groupIndex) => {
                  const { id, groupName, orderStatus, lastMessage, muted, unreadCount: groupUnreadCount, participants } = group;
                  const { createdAt, content, sender } = lastMessage || {};
                  const lastMessageText = content?.text
                    ? content.text.length > 35
                      ? content.text.slice(0, 35) + '...'
                      : content.text
                    : '';
                  const formattedTime = createdAt ? formatmesssageDate(createdAt) : '';
                  const isSelected = id === selectedUser?.id;
                  const isHovered = id === hoveredUser?.id;
                  const isMuted = muted?.buyer || muted?.seller || muted?.ppd || muted?.transx;
                  const unreadMessages = isMuted ? 0 : groupUnreadCount?.buyer || 0;

                  // Get participant avatars (up to 2)
                  const participantAvatars =participants && participants?.length>0 &&  participants?.slice(0, 2) || [];

                  return (
                    <div
                      key={id}
                      className={`chat-sidebar-item ${isSelected ? 'active' : ''} ${isHovered ? 'hovered' : ''}`}
                      style={{
                        paddingLeft: '32px',
                        paddingRight: '16px',
                        paddingTop: '12px',
                        paddingBottom: '12px',
                      }}
                      onMouseEnter={() => setHoveredUser(group)}
                      onMouseLeave={() => setHoveredUser(null)}
                      onClick={() => handleUserClick(group, groupIndex)}
                    >
                      <div className="d-flex align-items-start w-100">
                        {/* Multiple Avatars */}
                        <div className="position-relative me-3" style={{ display: 'flex', gap: '-8px' }}>
                          {participantAvatars.length > 0 ? (
                            participantAvatars.map((participant, idx) => (
                              <div
                                key={idx}
                                className="chat-avatar-wrapper"
                                style={{
                                  marginLeft: idx > 0 ? '-8px' : '0',
                                  zIndex: participantAvatars.length - idx,
                                }}
                              >
                                {participant.avatar ? (
                                  <img
                                    src={participant.avatar}
                                    alt={participant.businessName || 'Participant'}
                                    className="chat-avatar"
                                    style={{ border: '2px solid white' }}
                                  />
                                ) : (
                                  <div
                                    className="chat-avatar chat-avatar-initials"
                                    style={{
                                      backgroundColor: getAvatarColor(participant.businessName || ''),
                                      border: '2px solid white',
                                    }}
                                  >
                                    <span>{getInitials(participant.businessName || '')}</span>
                                  </div>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="chat-avatar-wrapper">
                              <div
                                className="chat-avatar chat-avatar-initials"
                                style={{ backgroundColor: getAvatarColor(groupName) }}
                              >
                                <span>{getInitials(groupName)}</span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Chat Info */}
                        <div className="chat-info flex-grow-1 overflow-hidden">
                          <div className="d-flex justify-content-between align-items-start mb-1">
                            <h6 className="chat-user-name mb-0">{groupName}</h6>
                            <span className="chat-time">{formattedTime}</span>
                          </div>
                          {orderStatus && (
                            <div className="mb-1">
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: '#e9ecef',
                                  color: '#495057',
                                  fontSize: '11px',
                                  fontWeight: 500,
                                  padding: '2px 8px',
                                }}
                              >
                                {orderStatus}
                              </span>
                            </div>
                          )}
                          <div className="d-flex justify-content-between align-items-center">
                            <p className="chat-last-message mb-0">
                              {sender === 'buyer' && 'You: '}
                              {lastMessageText || 'No messages yet'}
                            </p>
                            <div className="d-flex align-items-center gap-2">
                              {isMuted && (
                                <i
                                  className="bi bi-bell-slash-fill text-muted"
                                  style={{ fontSize: '14px' }}
                                  title="Muted"
                                ></i>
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
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default GroupsSidebar;
