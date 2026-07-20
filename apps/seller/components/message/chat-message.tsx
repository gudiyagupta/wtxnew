// third-party
import React, { useState, useRef } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
// custom
import { findCommonDates, formatDate, formatLocalDate } from 'apps/seller/utils';
import { Spinner, ReportMessageModal } from '@wtx/shared/ui';
import { reportUser } from 'apps/seller/utils/groupChatApi';
import { DOC_ICON, PDF_ICON } from 'apps/seller/assets';
import ProductCard from './product-card';
import AttachmentViewer from './attachment-viewer';
import './chat-message.css';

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
  setReplyToMessage?: (message: any) => void;
  isOtherTyping?: boolean;
  selectedUser?: any;
  replyToMessage?: any;
  taggedProduct?: any;
  isGroupChat?: boolean;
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
  setReplyToMessage,
  isOtherTyping,
  selectedUser,
  replyToMessage,
  taggedProduct,
  isGroupChat = false,
}) => {
  // Attachment viewer state
  const [isAttachmentViewerOpen, setIsAttachmentViewerOpen] = useState(false);
  const [selectedAttachments, setSelectedAttachments] = useState<any[]>([]);
  const [selectedAttachmentIndex, setSelectedAttachmentIndex] = useState(0);
  const [reportTarget, setReportTarget] = useState<any>(null);

  // Message refs for scrolling to replied messages
  const messageRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Handle attachment click
  const handleAttachmentClick = (attachments: any[], index: number) => {
    setSelectedAttachments(attachments);
    setSelectedAttachmentIndex(index);
    setIsAttachmentViewerOpen(true);
  };

  // Scroll to message function
  const scrollToMessage = (messageId: string) => {
    const messageElement = messageRefs.current[messageId];
    if (messageElement && chatContainerRef.current) {
      messageElement.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'center' 
      });
      
      // Add highlight effect
      messageElement.classList.add('highlight-message');
      setTimeout(() => {
        messageElement.classList.remove('highlight-message');
      }, 2000);
    }
  };

  const getSenderDisplayName = (message: any) => {
    if (!isGroupChat || message?.sender === 'seller') return null;
    if (message?.senderName) return message.senderName;
    if (message?.sender === 'buyer') return 'Buyer';
    if (message?.sender === 'ppd') return 'PPD';
    if (message?.sender === 'transx' || message?.sender === 'gox') return 'GoX';
    return null;
  };
  // Resolve the display name shown in a reply preview header.
  // Own messages show "You"; in a direct chat the other party is always the
  // conversation counterpart, so use their real name instead of a role label.
  const getReplySenderLabel = (replyMsg: any) => {
    if (!replyMsg) return 'User';
    if (replyMsg.sender === 'seller') return 'You';
    if (!isGroupChat && selectedUser?.receiverUser?.fullName) {
      return selectedUser.receiverUser.fullName;
    }
    if (replyMsg.senderName) return replyMsg.senderName;
    if (replyMsg.sender === 'buyer') return 'Buyer';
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
  const getSenderAvatar = (message: any) => {
    if (!isGroupChat || message?.sender === 'seller') return null;
    return message?.senderAvatar ?? null;
  };
  const getInitials = (name: string) => {
    if (!name) return 'NA';
    const words = name.trim().split(' ');
    return words.length === 1 ? words[0].substring(0, 2).toUpperCase() : (words[0][0] + words[words.length - 1][0]).toUpperCase();
  };
  const getAvatarColor = (name: string) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#6C5CE7', '#A29BFE', '#FD79A8'];
    return colors[name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length];
  };

  const getReportInfo = (message: any) => {
    if (!message || message?.sender === 'seller') return null;
    const role = message.sender === 'transx' ? 'gox' : message.sender;
    let reportedUserId = message.senderId || null;
    if (!reportedUserId && selectedUser) {
      if (Array.isArray(selectedUser.participants)) {
        const participant = selectedUser.participants.find((p: any) => {
          const pRole = (p?.role || '').toLowerCase();
          return pRole === role || (pRole === 'transx' && role === 'gox');
        });
        reportedUserId = participant?.userId || participant?.id || null;
      }
      if (!reportedUserId) {
        if (role === 'buyer') reportedUserId = selectedUser.buyerId;
        else if (role === 'ppd') reportedUserId = selectedUser.ppdId;
        else if (role === 'gox') reportedUserId = selectedUser.transxId;
      }
    }
    if (!reportedUserId) return null;
    return { reportedUserId, reportedUserType: role };
  };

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
  const handleRFqRedirection = (item: any) => {
    const QuoteIdData = rfqdata?.mentionRFQ?.items?.filter(
      (fd: any) => fd?.id === item?.id
    );
    if (item?.type === 'Open' || item?.type === 'Invited') {
      if (QuoteIdData?.length !== 0)
        router.push(
          `/app/rfq/view-details/ongoing/quote/${item?.id}/${QuoteIdData?.[0]?.quoteId}`
        );
      else {
        window.location.href = `/app/rfq/view-details/ongoing/open/${item?.id}`;
      }
    } else {
      window.location.href = `/app/rfq/view-details/accepted/ppd/raised/${item?.id}`;
    }
  };
  return (
    <div className={`${getMessageClass()} pb-2`} ref={chatContainerRef}>
      {messageLoading ? (
        /* Chat skeleton — replaces the blocking spinner */
        <motion.div
          key="chat-loading-skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '20px 16px', height: '100%' }}
        >
          <style>{`@keyframes chatMsgShimmer{0%{background-position:-600px 0}100%{background-position:600px 0}}`}</style>
          {[
            { align: 'flex-start', w: '55%' },
            { align: 'flex-end',   w: '42%' },
            { align: 'flex-start', w: '63%' },
            { align: 'flex-end',   w: '38%' },
            { align: 'flex-start', w: '50%' },
            { align: 'flex-end',   w: '45%' },
          ].map((row, i) => (
            <motion.div
              key={i}
              style={{ display: 'flex', justifyContent: row.align, alignItems: 'flex-end', gap: 8 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.055, ease: [0.22, 1, 0.36, 1] }}
            >
              {row.align === 'flex-start' && (
                <span style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
                  backgroundSize: '600px 100%',
                  animation: 'chatMsgShimmer 1.4s ease-in-out infinite',
                  display: 'block',
                }} />
              )}
              <span style={{
                width: row.w, height: row.align === 'flex-start' ? 44 : 36,
                borderRadius: row.align === 'flex-start' ? '0 12px 12px 12px' : '12px 0 12px 12px',
                background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
                backgroundSize: '600px 100%',
                animation: `chatMsgShimmer 1.4s ease-in-out infinite ${i * 0.08}s`,
                display: 'block',
              }} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
      <motion.div
        key="chat-content"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mt-0">
          <div className="pt-2 ms-1 chat-container">
            {searchMessage?.length > 0 && (
              <div className="d-flex" style={{ marginTop: '0px !important' }}>
                {customSelected && (
                  <div className="p-0 add-vehicle w-20 ms-2">
                    <label className="w-100">
                      <DatePicker
                        showIcon
                        value={startDate ? moment(startDate)?.format('l') : ''}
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
              {commonDates?.length > 0 ? (
                commonDates?.map((date: any) => (
                  <div key={date}>
                    <small className="d-block pt-1 me-1 text-center text-black mt-1">
                      {formatDate(date, 'DD/MM/YYYY')}
                    </small>
                    {commonMessages[date]?.map((message: any) => (
                      <div
                        key={message?.id}
                        ref={(el) => {
                          if (message?.id) {
                            messageRefs.current[message.id] = el;
                          }
                        }}
                        className={`message-item chat-container d-flex flex-column position-relative ${
                          message?.sender === 'seller'
                            ? 'align-items-end'
                            : 'align-items-start'
                        } message-hover-container`}
                      >
                        {/* Reply Message with Integrated Reply */}
                        {(message?.replyMessage || message?.replyMessageId) ? (
                          <div className={`reply-message-container mb-2 ${message?.sender === 'seller' ? 'reply-message-sender' : 'reply-message-receiver'}`}>
                            <div className="integrated-reply-bubble">
                              {/* Replied Message Header */}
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

                              {/* Replied Message Content */}
                              <div
                                className="replied-message-content"
                                onClick={() => scrollToMessage(getRepliedMessage(message)?.id || getRepliedMessage(message)?._id)}
                                style={{ cursor: 'pointer' }}
                              >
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

                            {/* Current Reply Message - Below the replied message box */}
                            {message?.content?.text && (
                              <div className={`reply-message-text ${message?.sender === 'seller' ? 'reply-message-text-sender' : 'reply-message-text-receiver'}`}>
                                {message.content.text}
                              </div>
                            )}
                          </div>
                        ) : null}

                        {message?.media?.map((item: any, index: number) => (
                          <div 
                            key={index} 
                            className="mx-2 position-relative cursor-pointer"
                            onClick={() => handleAttachmentClick(message.media, index)}
                          >
                            {item?.type === 'image' ? (
                              <img
                                alt="product_image"
                                src={item?.url}
                                height={100}
                                width={160}
                                className="object-fit-contain cursor-pointer rounded"
                              />
                            ) : item?.type === 'video' ? (
                              <div className="d-flex gap-2 mb-2 position-relative">
                                <video
                                  muted
                                  className="video-message rounded"
                                >
                                  <source src={item?.url} type="video/mp4" />
                                </video>
                                <div className="position-absolute top-50 start-50 translate-middle">
                                  <i className="bi bi-play-circle-fill text-white" style={{ fontSize: '2rem' }}></i>
                                </div>
                              </div>
                            ) : (
                              <img
                                alt="product_image"
                                src={
                                  item?.type?.includes('word')
                                    ? DOC_ICON
                                    : PDF_ICON
                                }
                                height={100}
                                width={100}
                                className="object-fit-contain cursor-pointer"
                              />
                            )}
                          </div>
                        ))}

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
                                  onClick={() => {
                                    window.location.href = `/app/rfq/view-details/accepted/${
                                      item?.type === 'Seller'
                                        ? 'seller'
                                        : 'ppd/received'
                                    }/${item?.id}`;
                                  }}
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

                        {/* Sender name/avatar for group chats (messages not from seller) */}
                        {isGroupChat && message?.sender !== 'seller' && (
                          <div className="d-flex align-items-center mb-1" style={{ gap: '8px' }}>
                            {getSenderAvatar(message) ? (
                              <img
                                src={getSenderAvatar(message)!}
                                alt={getSenderDisplayName(message) || 'Sender'}
                                style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  backgroundColor: getAvatarColor(getSenderDisplayName(message) || ''),
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  color: 'white',
                                  fontSize: '10px',
                                  fontWeight: 600,
                                }}
                              >
                                {getInitials(getSenderDisplayName(message) || '')}
                              </div>
                            )}
                            {getSenderDisplayName(message) && (
                              <span style={{ fontSize: '13px', fontWeight: 600, color: '#495057' }} translate="no">
                                {getSenderDisplayName(message)}
                              </span>
                            )}
                          </div>
                        )}
                        {/* Regular message text (only if not a reply) */}
                        {!(message?.replyMessage || message?.replyMessageId) && message?.content?.text && (
                          <div className={`chat-bubble mb-2 position-relative ${message?.sender === 'seller' ? 'chat-bubble-sender' : 'chat-bubble-receiver'}`}>
                            <p className="mb-0 ms-3">
                              {message?.content?.text}
                            </p>
                          </div>
                        )}

                        {/* Product Card */}
                        {(message?.productData || message?.product) && (
                          <div className="mb-2">
                            <ProductCard 
                              product={message?.productData || message?.product} 
                              isClickable={true}
                            />
                          </div>
                        )}

                        <small className="d-block pt-0 me-1 d-flex align-items-center gap-1">
                          {formatLocalDate(message?.createdAt, 'h:mm A')}
                          {message?.sender === 'seller' && (
                            <span className="message-status-icon">
                              {message?.status === 'read' ? (
                                <i className="bi bi-check-all text-info fs-4" title="Read"></i>
                              ) : message?.status === 'delivered' ? (
                                <i className="bi bi-check-all text-muted fs-4" title="Delivered"></i>
                              ) : (
                                <i className="bi bi-check text-muted fs-4" title="Sent"></i>
                              )}
                            </span>
                          )}
                        </small>

                        {(setReplyToMessage || getReportInfo(message)) && (
                          <div className="reply-button-container d-flex gap-1">
                            {setReplyToMessage && (
                              <button
                                className="btn btn-sm btn-outline-secondary reply-button"
                                onClick={() => setReplyToMessage(message)}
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
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <>
                  <span className="d-flex justify-content-center">
                    No chat found
                  </span>
                </>
              )}
              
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
      </motion.div>
      )}

      {/* Attachment Viewer Modal */}
      <AttachmentViewer
        isOpen={isAttachmentViewerOpen}
        onClose={() => setIsAttachmentViewerOpen(false)}
        attachments={selectedAttachments}
        initialIndex={selectedAttachmentIndex}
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
