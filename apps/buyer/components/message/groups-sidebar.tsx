import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formatmesssageDate } from 'apps/buyer/utils/functions';
import { GroupParticipantsAvatar } from '@wtx/shared/ui';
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
  participants?: any;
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

                  return (
                    <motion.div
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
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.18, delay: Math.min(groupIndex * 0.04, 0.24), ease: [0.0, 0.0, 0.2, 1] }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="d-flex align-items-start w-100">
                        {/* Group participants avatar */}
                        <div className="me-3 d-flex align-items-center">
                          <GroupParticipantsAvatar
                            participants={participants}
                            fallbackName={groupName}
                            size={48}
                          />
                        </div>

                        {/* Chat Info */}
                        <div className="chat-info flex-grow-1 overflow-hidden">
                          <div className="d-flex justify-content-between align-items-start mb-1">
                            <h6 className="chat-user-name mb-0" translate="no">{groupName}</h6>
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
                    </motion.div>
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
