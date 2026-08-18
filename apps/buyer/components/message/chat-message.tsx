import React, { useState } from 'react';
import { motion } from 'framer-motion';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import toast from 'react-hot-toast';
import { findCommonDates, formatDate, formatLocalDate } from 'apps/buyer/utils/functions';
import { Spinner, ReportMessageModal } from '@wtx/shared/ui';
import { DOC_ICON, PDF_ICON } from 'apps/buyer/assets';
import { reportUser } from 'apps/buyer/utils/groupChatApi';
import AttachmentViewer from './attachment-viewer';
import MessageStatusComponent from './message-status';
import ProductCard from './product-card';
import './product-card.css';
import './chat-message.css';
import './chat-sidebar.css';

interface ChatComponentProps {
  media: any[];
  searchMessage: any[];
  mentionedPoList: any[];
  mentionedRfqList: any[];
  startDate: any;
  endDate: any;
  customSelected: boolean;
  messageList: any[];
  chatContainerRef: React.RefObject<HTMLDivElement>;
  setSearchMessageList: (messages: any[]) => void;
  SetStartDate: (date: Date) => void;
  rfqdata: any;
  searchMessageList: any;
  router: any;
  messageLoading: boolean;
  isOtherTyping?: boolean;
  onReply?: (message: any) => void;
  replyToMessage?: any;
  taggedProduct?: any;
  isGroupChat?: boolean;
  selectedUser?: any;
}

const ChatComponent: React.FC<ChatComponentProps> = ({
  media,
  searchMessage,
  mentionedPoList,
  mentionedRfqList,
  startDate,
  endDate,
  customSelected,
  messageList,
  chatContainerRef,
  setSearchMessageList,
  SetStartDate,
  searchMessageList,
  rfqdata,
  router,
  messageLoading,
  isOtherTyping,
  onReply,
  replyToMessage,
  taggedProduct,
  isGroupChat = false,
  selectedUser,
}) => {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerAttachments, setViewerAttachments] = useState<any[]>([]);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);
  const [reportTarget, setReportTarget] = useState<any>(null);
  const messageRefs = React.useRef<{ [key: string]: HTMLDivElement | null }>({});
  const getMessageClass = () => {
    // Check if reply, attachment, or tagged product is present
    const hasContent = replyToMessage || media?.length > 0 || taggedProduct;
    
    if (searchMessage?.length > 0) return '';
    if (hasContent) return 'message-fixed-height-with-content';
    if (mentionedPoList?.length || mentionedRfqList?.length)
      return 'message-fixed-height2';
    return 'message-fixed-height';
  };

  const normalizeDate = (date: Date) => moment(date).startOf('day').valueOf();
  const groupMessagesByDate = () => {
    const messagesByDate: any = {};
    const list = searchMessage?.length ? searchMessageList : messageList;
    list?.forEach((message: any) => {
      // Group by createdAt (send day), NOT updatedAt: read/delivery-status
      // updates bump updatedAt and would move an older message under a later
      // day's header, breaking the conversation order.
      if (!message?.createdAt) {
        return;
      }
      const createdAtDate = moment.utc(message.createdAt).local().format('YYYY-MM-DD');
      if (!messagesByDate[createdAtDate]) {
        messagesByDate[createdAtDate] = [];
      }
      messagesByDate[createdAtDate].push(message);
    });

    // Sort messages within each date by createdAt (oldest first)
    Object.keys(messagesByDate).forEach((date) => {
      messagesByDate[date].sort((a: any, b: any) =>
        new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()
      );
    });

    return messagesByDate;
  };

  // Group messages by updatedAt date
  const messagesByDate = groupMessagesByDate();

  // Find common dates
  const commonDates = findCommonDates(messagesByDate);
  // Create an array of messages for each common date
  const commonMessages: any = {};
  commonDates.forEach((date) => {
    commonMessages[date] = messagesByDate[date];
  });
  // The new RFQ detail page keys off `typename` (vendor category) and `type`
  // (open/invited). A mention only carries the RFQ id + rfqType, so poType is
  // looked up from the chat's mention list.
  const handleRFqRedirection = (item: any) => {
    const mentionedRfq = rfqdata?.mentionRFQ?.items?.find(
      (fd: any) => fd?.id === item?.id
    );
    const type = `${item?.type || mentionedRfq?.rfqType || ''}`
      .toLowerCase()
      .includes('invite')
      ? 'invited'
      : 'open';
    const typenameMap: { [key: string]: string } = {
      Seller: 'SellerRFQ',
      Ppd: 'PpdrRFQ',
      Transx: 'TransxRFQ',
      Gox: 'TransxRFQ',
      GOX: 'TransxRFQ',
    };
    const typename = typenameMap[mentionedRfq?.poType] || '';
    router.push(
      `/app/new-rfq/detail?rfqId=${item?.id}&typename=${encodeURIComponent(
        typename
      )}&type=${type}`
    );
  };

  const handlePoRedirection = (item: any) => {
    const poType = item?.type ? `?PoType=${encodeURIComponent(item.type)}` : '';
    router.push(`/app/active-order/${item?.id}${poType}`);
  };

  const openAttachmentViewer = (attachments: any[], initialIndex: number = 0) => {
    console.log('Opening attachment viewer:', { attachments, initialIndex });
    setViewerAttachments(attachments);
    setViewerInitialIndex(initialIndex);
    setViewerOpen(true);
  };

  // Scroll to replied message
  const scrollToMessage = (messageId: string) => {
    const messageElement = messageRefs.current[messageId];
    if (messageElement && chatContainerRef.current) {
      // Highlight the message temporarily
      messageElement.classList.add('highlight-message');
      
      // Scroll to the message
      messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Remove highlight after 2 seconds
      setTimeout(() => {
        messageElement.classList.remove('highlight-message');
      }, 2000);
    }
  };

  // Get sender display name for group chats
  const getSenderDisplayName = (message: any) => {
    if (!isGroupChat || message?.sender === 'buyer') return null;
    
    // For group chats, show business name for Seller/PPD/GoX
    if (message?.senderName) {
      return message.senderName;
    }
    
    // Fallback to sender type
    if (message?.sender === 'seller') return 'Seller';
    if (message?.sender === 'ppd') return 'PPD';
    if (message?.sender === 'transx' || message?.sender === 'gox') return 'GoX';
    
    return null;
  };

  // Resolve the display name shown in a reply preview header.
  // Own messages show "You"; in a direct chat the other party is always the
  // conversation counterpart, so use their real name instead of a role label.
  const getReplySenderLabel = (replyMsg: any) => {
    if (!replyMsg) return 'User';
    if (replyMsg.sender === 'buyer') return 'You';
    if (!isGroupChat && selectedUser?.receiverUser?.fullName) {
      return selectedUser.receiverUser.fullName;
    }
    if (replyMsg.senderName) return replyMsg.senderName;
    if (replyMsg.sender === 'seller') return 'Seller';
    if (replyMsg.sender === 'ppd') return 'PPD';
    if (replyMsg.sender === 'transx' || replyMsg.sender === 'gox') return 'TransX';
    return 'User';
  };

  // A message's embedded reply reference is unreliable: group loads keep it in
  // `replyMessage` (a stub whose senderName/content the server omits) while direct
  // chats keep it in `replyMessageId` (a full object OR a bare id string). Resolve the
  // full original from the loaded list by id so the preview shows the real owner + text;
  // fall back to whatever embedded copy we have.
  const getRepliedMessage = (msg: any) => {
    const embedded =
      msg?.replyMessage ||
      (typeof msg?.replyMessageId === 'object' ? msg.replyMessageId : null);
    const rid =
      embedded?._id ||
      embedded?.id ||
      (typeof msg?.replyMessageId === 'string' ? msg.replyMessageId : null);
    const found = rid && messageList?.find((m: any) => m?._id === rid || m?.id === rid);
    return found || embedded || null;
  };

  // Get sender avatar for group chats
  const getSenderAvatar = (message: any) => {
    if (!isGroupChat || message?.sender === 'buyer') return null;
    
    if (message?.senderAvatar) {
      return message.senderAvatar;
    }
    
    // Return null to use initials fallback
    return null;
  };

  // Get initials for avatar
  const getInitials = (name: string) => {
    if (!name) return 'NA';
    const words = name.trim().split(' ');
    if (words.length === 1) {
      return words[0].substring(0, 2).toUpperCase();
    }
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };

  // Resolve who gets reported for a message (sender's user id + type).
  // Returns null for the buyer's own messages or when the sender can't be resolved.
  const getReportInfo = (message: any) => {
    if (!message || message?.sender === 'buyer') return null;

    const role = message.sender === 'transx' ? 'gox' : message.sender;
    let reportedUserId = message.senderId || null;

    if (!reportedUserId && selectedUser) {
      // Group chats expose participants as [{ userId, role, businessName }]
      if (Array.isArray(selectedUser.participants)) {
        const participant = selectedUser.participants.find((p: any) => {
          const pRole = (p?.role || '').toLowerCase();
          return pRole === role || (pRole === 'transx' && role === 'gox');
        });
        reportedUserId = participant?.userId || participant?.id || null;
      }
      // Direct chats expose the counterparty id directly
      if (!reportedUserId) {
        if (role === 'seller') reportedUserId = selectedUser.sellerId;
        else if (role === 'ppd') reportedUserId = selectedUser.ppdId;
        else if (role === 'gox') reportedUserId = selectedUser.transxId;
      }
    }

    if (!reportedUserId) return null;
    return { reportedUserId, reportedUserType: role };
  };

  // Get avatar color
  const getAvatarColor = (name: string) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
      '#98D8C8', '#6C5CE7', '#A29BFE', '#FD79A8'
    ];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
  };
  return (
    <div className={`${getMessageClass()} pb-2`} ref={chatContainerRef}>
      <Spinner show={messageLoading}>
        <div className="mt-0">
          <div className="pt-2 ms-1 chat-container">
            {searchMessage?.length > 0 && (
              <div className="d-flex mt-0">
                {customSelected && (
                  <div className="p-0 add-vehicle w-20 ms-2">
                    <label className="w-100">
                      <DatePicker
                        showIcon
                        value={startDate ? formatDate(startDate, 'l') : ''}
                        placeholderText="From"
                        autoComplete="off"
                        name="startDate"
                        onChange={(e: any) => {
                          if (endDate) {
                            const currentDateStart = normalizeDate(new Date(e));
                            const currentDateEnd = normalizeDate(
                              new Date(endDate)
                            );

                            if (currentDateStart < currentDateEnd) {
                              toast.error(
                                'Start date cannot be less than End date'
                              );
                              return;
                            }

                            const updatedMessageList = messageList?.filter(
                              (item: any) =>
                                normalizeDate(new Date(item?.updatedAt)) <=
                                  currentDateEnd &&
                                normalizeDate(new Date(item?.updatedAt)) >=
                                  currentDateStart
                            );
                            setSearchMessageList(updatedMessageList);
                          }
                          SetStartDate(e);
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            <div
              className={`${
                searchMessage?.length ? 'chat-content-height' : 'chat-content'
              }`}
            >
              {messageLoading ? (
                <div style={{ padding: '16px 8px' }}>
                  {[
                    { side: 'left',  delay: 0 },
                    { side: 'right', delay: 0.08 },
                    { side: 'left',  delay: 0.16 },
                    { side: 'right', delay: 0.24 },
                    { side: 'left',  delay: 0.32 },
                    { side: 'right', delay: 0.40 },
                  ].map((row, i) => (
                    <motion.div
                      key={i}
                      className={`msg-skeleton-row msg-skeleton-row--${row.side}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: row.delay, ease: [0.0, 0.0, 0.2, 1] }}
                    >
                      <div className="msg-skeleton-bubble" />
                    </motion.div>
                  ))}
                  <div className="chat-dot-loader" style={{ marginTop: 8 }}>
                    <span /><span /><span />
                  </div>
                </div>
              ) : commonDates?.length > 0 ? (
                commonDates?.map((date: any) => (
                  <div key={date}>
                    <small className="d-block pt-1 me-1 text-center text-black mt-1">
                      {formatDate(date, 'DD/MM/YYYY')}
                    </small>
                    {commonMessages[date]?.map((message: any, msgIndex: number) => (
                      <motion.div
                        key={message?.id}
                        ref={(el) => {
                          const msgId = message?.id || message?._id;
                          if (msgId) messageRefs.current[msgId] = el;
                        }}
                        className={`message-item chat-container d-flex flex-column position-relative ${
                          message?.sender === 'buyer'
                            ? 'align-items-end'
                            : 'align-items-start'
                        }`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: Math.min(msgIndex * 0.03, 0.24), ease: [0.0, 0.0, 0.2, 1] }}
                      >
                        {/* Sender Name and Avatar for Group Chats */}
                        {isGroupChat && message?.sender !== 'buyer' && (
                          <div className="d-flex align-items-center mb-1" style={{ gap: '8px' }}>
                            {(() => {
                              const senderAvatar = getSenderAvatar(message);
                              const senderName = getSenderDisplayName(message);
                              return (
                                <>
                                  {senderAvatar ? (
                                    <img
                                      src={senderAvatar}
                                      alt={senderName || 'Sender'}
                                      style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        objectFit: 'cover',
                                      }}
                                    />
                                  ) : (
                                    <div
                                      style={{
                                        width: '24px',
                                        height: '24px',
                                        borderRadius: '50%',
                                        backgroundColor: getAvatarColor(senderName || ''),
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        fontSize: '10px',
                                        fontWeight: 600,
                                      }}
                                    >
                                      {getInitials(senderName || '')}
                                    </div>
                                  )}
                                  {senderName && (
                                    <span
                                      translate="no"
                                      style={{
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        color: '#495057',
                                      }}
                                    >
                                      {senderName}
                                    </span>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                        )}
                        {message?.media?.length > 0 && (
                          <div className="d-flex flex-wrap gap-2 mb-2">
                            {message?.media?.map((item: any, index: number) => (
                              <div 
                                key={index} 
                                className="attachment-preview cursor-pointer"
                                onClick={() => openAttachmentViewer(message?.media, index)}
                              >
                                {item?.type === 'image' ? (
                                  <img
                                    alt="attachment"
                                    src={item?.url}
                                    height={100}
                                    width={100}
                                    className="rounded object-fit-contain"
                                  />
                                ) : item?.type === 'video' ? (
                                  <div className="position-relative">
                                    <video
                                      muted
                                      className="object-fit-contain"
                                      height={100}
                                      width={100}
                                    >
                                      <source src={item?.url} type="video/mp4" />
                                    </video>
                                    <div className="video-play-overlay">
                                      <i className="bi bi-play-circle-fill text-white"></i>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="document-preview d-flex flex-column align-items-center justify-content-center bg-light rounded" 
                                       style={{ height: '100px', width: '100px' }}>
                                    <img
                                      alt="document"
                                      src={
                                        ((item?.name || item?.url || '').toLowerCase().endsWith('.doc') ||
                                         (item?.name || item?.url || '').toLowerCase().endsWith('.docx'))
                                          ? DOC_ICON
                                          : PDF_ICON
                                      }
                                      height={80}
                                      width={80}
                                      className="object-fit-contain"
                                    />
                                    {/* <small className="text-muted mt-1">
                                      {(item?.name || item?.url || '').toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOC'}
                                    </small> */}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mb-0 text-right">
                          {(message?.mentionedPOs?.length > 0 ||
                            message?.mentionedRFQs?.length > 0) && (
                            <div>
                              <span className="mb-0 text-primary font-size-10 fw-bold">
                                Mentions -{' '}
                              </span>
                              {message?.mentionedPOs?.map((item: any) => (
                                <span
                                  key={item?.id}
                                  onClick={() => handlePoRedirection(item)}
                                  className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                >
                                  @PO_ID_{item?.id}{' '}
                                </span>
                              ))}
                              {message?.mentionedRFQs?.map((item: any) => (
                                <span
                                  key={item?.id}
                                  onClick={() => handleRFqRedirection(item)}
                                  className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                >
                                  @RFQ_ID_{item?.id}{' '}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Reply Message with Integrated Reply */}
                        {(message?.replyMessage || message?.replyMessageId) ? (
                          <div className={`reply-message-container mb-2 ${message?.sender === 'buyer' ? 'reply-message-sender' : 'reply-message-receiver'}`}>
                            {/* Replied Message Box - Clickable to scroll to original */}
                            <div
                              className="replied-message-box cursor-pointer"
                              onClick={() => {
                                const replied = getRepliedMessage(message);
                                const replyMsgId = replied?.id || replied?._id;
                                if (replyMsgId) {
                                  scrollToMessage(replyMsgId);
                                }
                              }}
                              title="Click to view original message"
                            >
                              <div className="replied-message-header">
                                <span className="replied-sender-name" translate="no">
                                  {getReplySenderLabel(getRepliedMessage(message))}
                                </span>
                                <span className="replied-timestamp">
                                  {getRepliedMessage(message)?.updatedAt ?
                                    new Date(getRepliedMessage(message).updatedAt).toLocaleString('en-US', {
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
                              <div className="replied-message-content">
                                <div className="replied-line"></div>
                                <span className="replied-text">
                                  {getRepliedMessage(message)?.content?.text ? (
                                    getRepliedMessage(message).content.text.length > 50
                                      ? `${getRepliedMessage(message).content.text.substring(0, 50)}...`
                                      : getRepliedMessage(message).content.text
                                  ) : (
                                    <span className="text-muted">Media message</span>
                                  )}
                                </span>
                              </div>
                            </div>
                            
                            {/* Current Reply Message */}
                            {message?.content?.text && (
                              <div className={`reply-message-text ${message?.sender === 'buyer' ? 'reply-message-text-sender' : 'reply-message-text-receiver'}`}>
                                {message.content.text}
                              </div>
                            )}
                          </div>
                        ) : message?.content?.text && (
                          <div className={`chat-bubble mb-2 ${message?.sender === 'buyer' ? 'chat-bubble-sender' : 'chat-bubble-receiver'}`}>
                            <p className="mb-0 ms-3">
                              {message?.content?.text}
                            </p>
                          </div>
                        )}

                        {/* Product Card Display */}
                        {(message?.product || message?.productData) && (
                          <div className="mb-2">
                            <ProductCard
                              product={message.product || message.productData}
                              isClickable={true}
                            />
                          </div>
                        )}

                        <div className="d-flex align-items-center justify-content-between">
                          <small className="pt-0 me-1">
                            {formatLocalDate(message?.createdAt, 'h:mm A')}
                          </small>
                          <MessageStatusComponent 
                            status={message?.status} 
                            isOwnMessage={message?.sender === 'buyer'}
                            showTimestamp={false}
                          />
                        </div>

                        {/* Reply / Report Buttons - Shown on hover */}
                        {(onReply || getReportInfo(message)) && (
                          <div className="reply-button-container d-flex gap-1">
                            {onReply && (
                              <button
                                className="btn btn-sm btn-outline-secondary reply-button"
                                onClick={() => onReply(message)}
                                title="Reply to this message"
                              >
                                <i className="bi bi-reply me-1"></i>
                                Reply
                              </button>
                            )}
                            {getReportInfo(message) && (
                              <button
                                className="btn btn-sm btn-outline-secondary reply-button report-button"
                                onClick={() => setReportTarget(message)}
                                title="Report this message"
                              >
                                <i className="bi bi-flag me-1"></i>
                                Report
                              </button>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                ))
              ) : (
                <div className="text-center py-5">
                  <i className="bi bi-chat-dots display-1 text-muted"></i>
                  <p className="text-muted mt-3">
                    {messageList?.length === 0 ? 'No messages yet' : 'No chat found'}
                  </p>
                  {messageList?.length === 0 && (
                    <small className="text-muted">Start the conversation by sending a message</small>
                  )}
                </div>
              )}
              {/* Typing indicator from other user */}
              {/* Typing Indicator */}
              {isOtherTyping && (
                <div className="d-flex align-items-center mb-2 ms-3">
                  <div className="typing-indicator">
                    <span className="text-muted small">
                      Typing
                    </span>
                    <span className="typing-dots ms-2">
                      <span className="dot"></span>
                      <span className="dot"></span>
                      <span className="dot"></span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Spinner>
      
      <AttachmentViewer
        isOpen={viewerOpen}
        onClose={() => setViewerOpen(false)}
        attachments={viewerAttachments}
        initialIndex={viewerInitialIndex}
      />

      {reportTarget && (() => {
        const reportInfo = getReportInfo(reportTarget);
        return reportInfo ? (
          <ReportMessageModal
            isOpen={!!reportTarget}
            onClose={() => setReportTarget(null)}
            messagePreview={reportTarget?.content?.text || 'Media message'}
            reportedUserName={
              getSenderDisplayName(reportTarget) ||
              selectedUser?.receiverUser?.fullName ||
              undefined
            }
            onSubmit={async ({ reason, concern }) => {
              try {
                const result = await reportUser({
                  reportedUserId: reportInfo.reportedUserId,
                  reportedUserType: reportInfo.reportedUserType,
                  reason,
                  concern,
                  groupChatId: selectedUser?.groupChatId || selectedUser?.id || '',
                });
                return !!result;
              } catch (error) {
                // Error toast is handled by the API helper
                return false;
              }
            }}
          />
        ) : null;
      })()}
    </div>
  );
};

export default ChatComponent;
