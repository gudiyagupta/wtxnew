'use client';
import './message.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

// Static imports
import { formatDate } from 'apps/ppd/utils';
import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';
import { MENTION_PO, MENTION_RFQ } from '../../../graphql/queries/index';
import { BlockedUserBanner } from '@wtx/shared/ui';
import 'yet-another-react-lightbox/styles.css';
import {
  Messagesocket,
  MessageSocketListener,
} from 'apps/ppd/utils/messageSocket';
import { useMessageSocketHook } from 'apps/ppd/utils/useMessageSocketHook';
import {
  useMessageUnreadCount,
  useUnreadCountSignal,
} from 'apps/ppd/utils/useMessageUnreadCount';
import {
  getGroupsTab,
  getGroupDetails,
  getOrderStatus,
  getGroupMessages,
  sendGroupMessage,
  setMuteStatus,
  clearGroupChat,
  transformGroupData,
  transformMessageData,
  getDirectChats,
  transformDirectChatData,
} from 'apps/ppd/utils/groupChatApi';
import OrderStatusBanner from 'apps/ppd/components/message/order-status-banner';
import GroupDetailsModal from 'apps/ppd/components/message/group-details-modal';
import GroupsSidebar from 'apps/ppd/components/message/groups-sidebar';
import ChatSidebar from 'apps/ppd/components/message/chat-sidebar';
import ChatHeader from 'apps/ppd/components/message/chat-header';
import { SOCKET_MESSAGE_EVENTS } from 'apps/ppd/constants/socket_constant';
import ChatSidebarSearch from 'apps/ppd/components/message/chat-sidebar-search';
import ChatBox from 'apps/ppd/components/message/chat-box';
import ChatComponent from 'apps/ppd/components/message/chat-message';
import ChatNotFound from 'apps/ppd/components/message/chat-not-found';
import Cookies from 'js-cookie';
import { RFQOrdersSelectionModal, UserTypeSelectionModal } from 'apps/ppd/components/message/new-chat-modals';
import CustomPaginatedItems from 'apps/ppd/components/pagination/customPagination';

const Message = () => {
  const router = useRouter();
  const [loading, setloading] = useState<boolean>(true);
  const [messsageLoading, setmesssageLoading] = useState<boolean>(false);
  const chatContainerRef = useRef<any>(null);
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchType, setSearchType] = useState('');
  const [searchMessage, setSearchMessage] = useState<any>('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [searchChat, setSearchChat] = useState('');
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'direct' | 'groups'>('direct');
  const [isGroupDetailsOpen, setIsGroupDetailsOpen] = useState(false);
  const [groupsTabData, setGroupsTabData] = useState<any[]>([]);
  const [groupOrderStatus, setGroupOrderStatus] = useState<any>(null);
  const [groupChatOnlineCount, setGroupChatOnlineCount] = useState<number>(0);
  const [groupDetails, setGroupDetails] = useState<any>(null);
  const [loadingGroups, setLoadingGroups] = useState<boolean>(false);
  const leaveGroupRoomRef = useRef<string | null>(null);
  const joinTimeoutRef = useRef<any>(null);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  // NOTE: the message draft text now lives inside <ChatBox /> (local state) so
  // typing does not re-render this whole page on every keystroke. The text is
  // handed back to sendMessageHandler(text) only when a message is actually sent.
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const selectedUserIdRef = useRef<string | null>(null);
  const mainChatList = searchChat?.length > 0 ? searchChatList : chatList;

  const getGroupChatsFromAPI = () => {
    const allGroups: any[] = [];
    groupsTabData.forEach((po: any) => {
      if (po.groups && Array.isArray(po.groups)) {
        po.groups.forEach((group: any) => {
          allGroups.push(transformGroupData({ ...group, mainPoId: po.mainPoId, projectTitle: po.projectTitle }));
        });
      }
    });
    return allGroups;
  };
  const groupChats = getGroupChatsFromAPI();
  const organizeGroupsByPO = (groups: any[]) => {
    const poMap = new Map<string, any>();
    groups.forEach((group) => {
      const poId = group.mainPOId || group.mainPoId || 'PO';
      const projectTitle = group.projectTitle || '';
      if (!poMap.has(poId)) poMap.set(poId, { poId, projectTitle, groups: [] });
      const po = poMap.get(poId);
      po.groups.push({ ...group, groupName: group.groupName || `${group.executionDirection || 'Inbound'} · ${group.primaryCounterparty || ''} – ${group.goxPartner || ''}`, orderStatus: group.orderStatus, participants: group.participants || [] });
    });

    return Array.from(poMap.values());
  };
  const groupsByPO = organizeGroupsByPO(groupChats);

  const isGroupChat = selectedUser && (selectedUser.groupChatId || selectedUser.isGroupChat);

  type GroupParticipant = { businessName: string; individualName?: string; avatar?: string; role: 'Buyer' | 'Seller' | 'PPD' | 'GoX' };
  const getGroupParticipants = (): GroupParticipant[] => {
    if (!isGroupChat || !selectedUser) return [];
    if (groupDetails?.participants && Array.isArray(groupDetails.participants)) {
      const roleMap: Record<string, 'Buyer' | 'Seller' | 'PPD' | 'GoX'> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', gox: 'GoX' };
      return groupDetails.participants.map((p: any) => ({ businessName: p.businessName, individualName: p.individualName, avatar: p.avatarUrl, role: roleMap[p.role] || 'Buyer' }));
    }
    if (groupDetails?.participants && typeof groupDetails.participants === 'object' && !Array.isArray(groupDetails.participants)) {
      const participants: GroupParticipant[] = [];
      const apiParticipants = groupDetails.participants as Record<string, any>;
      ['buyer', 'seller', 'ppd', 'gox'].forEach((role) => {
        const p = apiParticipants[role];
        if (p) participants.push({ businessName: p.businessName, individualName: p.individualName, avatar: p.avatarUrl, role: role === 'gox' ? 'GoX' : (role.charAt(0).toUpperCase() + role.slice(1)) as GroupParticipant['role'] });
      });
      return participants;
    }
    const participants: GroupParticipant[] = [];
    if (selectedUser.buyerId) participants.push({ businessName: selectedUser.buyerBusinessName || 'Buyer', individualName: selectedUser.buyerIndividualName, avatar: selectedUser.buyerAvatar, role: 'Buyer' });
    if (selectedUser.sellerId) participants.push({ businessName: selectedUser.sellerBusinessName || selectedUser.receiverUser?.fullName || 'Seller', individualName: selectedUser.sellerIndividualName, avatar: selectedUser.sellerAvatar || selectedUser.receiverUser?.image, role: 'Seller' });
    if (selectedUser.ppdId) participants.push({ businessName: selectedUser.ppdBusinessName || 'PPD', individualName: selectedUser.ppdIndividualName, avatar: selectedUser.ppdAvatar, role: 'PPD' });
    if (selectedUser.transxId) participants.push({ businessName: selectedUser.goxBusinessName || 'GoX', individualName: selectedUser.goxIndividualName, avatar: selectedUser.goxAvatar, role: 'GoX' });
    return participants;
  };
  const getAssociatedOrder = () => {
    if (!isGroupChat || !selectedUser) return undefined;
    if (groupDetails) return { poId: groupDetails.mainPoId || selectedUser.mainPOId || '', projectTitle: groupDetails.projectTitle || selectedUser.projectTitle || '' };
    return { poId: selectedUser.mainPOId || '', projectTitle: selectedUser.projectTitle || '' };
  };

  // @ts-ignore:next-line
  // const mainChatList = searchChat.length > 0 ? searchChatList : Object.values(chatList)?.sort((a:any,b:any)=> new Date(b.updatedAt) - new Date(a.updatedAt));

  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState<any>('');
  const [endDate, SetEndDate] = useState('');
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const typingTimerRef = useRef<any>(null);
  const [showRFQOrdersModal, setShowRFQOrdersModal] = useState(false);
  const [showUserTypeModal, setShowUserTypeModal] = useState(false);
  const [selectedRFQPO, setSelectedRFQPO] = useState<any>(null);
  const [preSelectedUserType, setPreSelectedUserType] = useState<string | undefined>(undefined);
  const [replyToMessage, setReplyToMessage] = useState<any>(null);
  const [taggedProduct, setTaggedProduct] = useState<any>(null);
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);
  const [directChats, setDirectChats] = useState<any[]>([]);
  const [directChatsLoading, setDirectChatsLoading] = useState<boolean>(false);
  const [directChatsTotal, setDirectChatsTotal] = useState<number>(0);
  const [directChatsCurrentPage, setDirectChatsCurrentPage] = useState<number>(0);

  // "Messages" heading badge. Uses the server's own unread total (the same number the
  // left-nav badge shows) instead of summing `directChats`: that sum only ever covered
  // the current page of 10 chats and drifted from the server as local counts were
  // patched, so the heading could disagree with the API.
  const { unreadMessageCount } = useMessageUnreadCount();

  // Groups tab badge: sum the groups' own unread counts. It used to sum `chatList`,
  // which holds direct chats, so the Groups heading was showing direct-chat unreads.
  const groupsUnread = useMemo(
    () =>
      groupsTabData.reduce(
        (total: number, po: any) =>
          total +
          (po?.groups?.reduce(
            (sum: number, group: any) => sum + (group?.unreadCount || 0),
            0
          ) || 0),
        0
      ),
    [groupsTabData]
  );

  const { data: poData } = useQuery(MENTION_PO, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: selectedUser === null || !selectedUser?.id,
  });
  const { data: rfqdata } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: selectedUser === null || !selectedUser?.id,
  });

  useEffect(() => {
    if (activeTab === 'groups' && !loadingGroups) {
      setLoadingGroups(true);
      getGroupsTab().then((data) => setGroupsTabData(data || [])).catch(() => setGroupsTabData([])).finally(() => setLoadingGroups(false));
    } else if (activeTab === 'direct') {
      fetchDirectChatsFromAPI(1, searchChat);
    }
  }, [activeTab]);

  // `silent` skips the skeleton — used by the background refresh below, which runs on
  // every unread change and would otherwise flash the whole list on each message.
  const fetchDirectChatsFromAPI = async (page = 1, search = '', silent = false) => {
    if (!silent) setDirectChatsLoading(true);
    try {
      const response = await getDirectChats({ page, limit: 10, search });
      const transformedChats = (response.items || []).map(transformDirectChatData);

      // The list API's `lastMessage` can lag behind a message the socket already
      // delivered, so keep whichever preview is newer — a refresh must never revert
      // the row to an older message.
      setDirectChats((prev: any[]) =>
        transformedChats.map((chat: any) => {
          const local = prev?.find((p: any) => p?.id === chat?.id);
          const localAt = new Date(local?.lastMessage?.createdAt || 0).getTime();
          const apiAt = new Date(chat?.lastMessage?.createdAt || 0).getTime();
          return localAt > apiAt ? { ...chat, lastMessage: local.lastMessage } : chat;
        })
      );
      setDirectChatsTotal(response.total);
      setDirectChatsCurrentPage(page - 1);
    } catch (error) {
      console.error('Failed to fetch direct chats:', error);
      // A failed background refresh must not wipe the list the user is looking at.
      if (!silent) {
        setDirectChats([]);
        setDirectChatsTotal(0);
      }
    } finally {
      if (!silent) setDirectChatsLoading(false);
    }
  };

  // Re-read the per-chat unread counts from the server whenever the unread count
  // changes. The local `newMessage` increment is optimistic: the server may already
  // consider that message read (it keeps us joined to the chat room after we go back to
  // the list), so the row badges have to be reconciled with the server the same way the
  // heading is. Only while the list is on screen — a chat being open hides it.
  useUnreadCountSignal(() => {
    if (selectedUser || activeTab !== 'direct') return;
    fetchDirectChatsFromAPI(directChatsCurrentPage + 1, searchChat, true);
  });

  useEffect(() => {
    if (isGroupChat && (selectedUser?.groupChatId || selectedUser?.id)) {
      const groupChatId = selectedUser.groupChatId || selectedUser.id;
      setGroupChatOnlineCount(Number(selectedUser?.onlineParticipantCount ?? 0));
      getGroupDetails(groupChatId).then((details) => {
        if (details) {
          setGroupDetails(details);
          const {
            id: _detailId,
            groupChatId: _detailGroupChatId,
            onlineParticipantCount: _onlineParticipantCount,
            onlineCount: _onlineCount,
            ...safeDetails
          } = details;
          setSelectedUser((prev: any) => ({
            ...prev,
            ...safeDetails,
            id: prev?.id || groupChatId,
            groupChatId: prev?.groupChatId || groupChatId,
            participants: details.participants || prev?.participants,
            onlineParticipantCount: prev?.onlineParticipantCount,
          }));
        }
      }).catch(() => {});
      getOrderStatus(groupChatId).then((status) => { if (status) { setGroupOrderStatus(status); setSelectedUser((prev: any) => ({ ...prev, orderStatus: status.orderStatus, inputDisabled: status.inputDisabled })); } }).catch(() => {});
    }
  }, [isGroupChat, selectedUser?.groupChatId, selectedUser?.id]);

  // Listen for group presence updates from socket
  useEffect(() => {
    if (!Messagesocket) return;

    const handleGroupPresence = (incoming: any) => {
      const payload = Array.isArray(incoming) ? (incoming[1] ?? incoming[0]) : incoming;
      const data = payload?.data ?? payload;
      const payloadGroupId = data?.groupId ?? payload?.groupId;
      const currentGroupId = selectedUser?.groupChatId || selectedUser?.id;

      if (payloadGroupId && currentGroupId && payloadGroupId !== currentGroupId) return;

      const onlineCount = Number(data?.onlineCount ?? data?.count ?? payload?.onlineCount ?? payload?.count ?? 0);
      if (!Number.isFinite(onlineCount)) return;

      setGroupChatOnlineCount(onlineCount);
      setSelectedUser((prev: any) => {
        if (!prev) return prev;
        return {
          ...prev,
          onlineParticipantCount: onlineCount,
        };
      });
    };

    Messagesocket.on('groupChat:presenceData', handleGroupPresence);

    return () => {
      try {
        Messagesocket.off('groupChat:presenceData', handleGroupPresence);
      } catch {}
    };
  }, [Messagesocket, selectedUser?.groupChatId, selectedUser?.id]);

  // Message Socket Initilization
  useMessageSocketHook();
  useEffect(() => {
    const cleanup = MessageSocketListener(
      Messagesocket,
      setChatList,
      setloading,
      setMessageList,
      () => selectedUserIdRef.current
    );
    return cleanup;
  }, [Messagesocket]);

  // Handle NEW_MESSAGE events for directChats (API-based paginated list)
  useEffect(() => {
    if (!Messagesocket) return;

    const handleNewMessage = (data: any) => {
      const newMsg = data?.data;

      if (!newMsg?.chatId) {
        console.log('[PPD] No chatId in message, skipping');
        return;
      }

      const isCurrentChat = selectedUser?.id === newMsg?.chatId;

      setDirectChats((prevChats: any[]) => {
        if (!prevChats || prevChats.length === 0) {
          console.log('[PPD] No chats in directChats, returning unchanged');
          return prevChats;
        }

        const existingChatIndex = prevChats.findIndex((chat) => chat.id === newMsg?.chatId);

        if (existingChatIndex === -1) {
          console.log('[PPD] Chat not found in directChats, returning unchanged');
          return prevChats;
        }

        // Update existing chat
        const chat = prevChats[existingChatIndex];
        // Our own mute flag — the counterparty muting the chat must not silence our
        // unread count (same role-scoping as the `unreadCount.ppd` bucket).
        const isMuted = chat?.muted?.ppd || false;
        // `newMessage` also fires for our own outgoing message. Sending must not change
        // how many unread messages we have, so keep the count as it is.
        const isOwnMessage =
          newMsg?.sender === 'ppd' || newMsg?.senderRole === 'ppd';
        const currentUnreadCount = chat.unreadCount?.ppd || 0;
        const newUnreadCount = isOwnMessage
          ? currentUnreadCount
          : isCurrentChat || isMuted
          ? 0
          : currentUnreadCount + 1;

        const updatedChat = {
          ...chat,
          lastMessage: {
            content: { text: newMsg?.content?.text || '' },
            createdAt: newMsg?.createdAt,
            // The role is what the row reads for the "You:" prefix, and media is what
            // makes an attachment-only message render as "Attachment" instead of blank.
            sender: newMsg?.senderRole || newMsg?.sender,
            senderRole: newMsg?.senderRole,
            media: newMsg?.media || [],
          },
          unreadCount: { ...chat.unreadCount, ppd: newUnreadCount },
        };

        const otherChats = prevChats.filter((_, idx) => idx !== existingChatIndex);
        return [updatedChat, ...otherChats];
      });
    };

    Messagesocket.on('newMessage', handleNewMessage);
    return () => {
      Messagesocket.off('newMessage', handleNewMessage);
    };
  }, [Messagesocket, selectedUser?.id]);

  // Socket listeners for message delivery, read status, and user online/offline
  useEffect(() => {
    if (!Messagesocket) return;

    // Handle message delivered status
    const handleMessageDelivered = (payload: any) => {
      console.log('Message delivered event:', payload);
      
      // Handle array format: ["User_Online_Message_Delivered", {...}]
      const data = Array.isArray(payload) ? payload[1] : payload;
      
      if (data?.success && data?.data) {
        const deliveredData = data.data;
        const messageIds = deliveredData.id || deliveredData.messageIds || [];
        const chatId = deliveredData.chatId;

        // Only update if it's the current chat
        if (chatId && chatId === selectedUser?.id) {
          setMessageList((prevMessages: any[]) =>
            prevMessages.map((msg) =>
              messageIds.includes(msg.id)
                ? { ...msg, status: 'delivered', messageDeliveryStatus: 'DELIVERED' }
                : msg
            )
          );
        }
      }
    };

    // Handle message read status
    const handleMessageRead = (payload: any) => {
      console.log('Message read event:', payload);
      
      // Handle array format: ["User_Online_Message_Read", {...}]
      const data = Array.isArray(payload) ? payload[1] : payload;
      
      if (data?.success && data?.data) {
        const readData = data.data;
        const messageIds = readData.id || readData.messageIds || [];
        const chatId = readData.chatId;

        // Only update if it's the current chat
        if (chatId && chatId === selectedUser?.id) {
          setMessageList((prevMessages: any[]) =>
            prevMessages.map((msg) =>
              messageIds.includes(msg.id)
                ? { ...msg, status: 'read', messageDeliveryStatus: 'READ' }
                : msg
            )
          );
        }
      }
    };

    // Handle user online/offline status
    const handleUserStatus = (payload: any) => {
      console.log('User status event:', payload);
      
      // Handle array format or direct payload
      const data = Array.isArray(payload) ? payload[1] : payload;
      
      if (data?.success && data?.data) {
        const statusData = data.data;
        const userId = statusData.userId;
        const isOnline = statusData.isOnline;
        const lastSeen = statusData.lastSeen;

        // Update chat list
        setChatList((prevChats: any[]) =>
          prevChats.map((chat) => {
            // Check if this chat involves the user whose status changed
            const isRelevantUser =
              chat.buyerId === userId ||
              chat.sellerId === userId ||
              chat.ppdId === userId ||
              chat.transxId === userId;

            if (isRelevantUser) {
              return {
                ...chat,
                receiverUser: {
                  ...chat.receiverUser,
                  isOnline,
                  lastSeen,
                },
              };
            }
            return chat;
          })
        );

        // Update selected user if it's the same user
        if (selectedUser) {
          const isSelectedUser =
            selectedUser.buyerId === userId ||
            selectedUser.sellerId === userId ||
            selectedUser.ppdId === userId ||
            selectedUser.transxId === userId;

          if (isSelectedUser) {
            setSelectedUser((prev: any) => ({
              ...prev,
              receiverUser: {
                ...prev.receiverUser,
                isOnline,
                lastSeen,
              },
            }));
          }
        }
      }
    };

    // Handle typing indicator
    const handleTyping = (payload: any) => {
      // Handle array format or direct payload
      const data = Array.isArray(payload) ? payload[1] : payload;
            
      const status = data?.status;      
      if (data?.success && status) {
        if (status === 'typing') {
          setIsOtherTyping(true);
          
          if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
          }
          
          typingTimerRef.current = setTimeout(() => {
            setIsOtherTyping(false);
          }, 3000);
        } else if (status === 'stopTyping') {
          setIsOtherTyping(false);
          if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
          }
        }
      }
    };

    // Attach listeners
    Messagesocket.on(
      SOCKET_MESSAGE_EVENTS.USER_ONLINE_MESSAGE_DELIVERED,
      handleMessageDelivered
    );
    Messagesocket.on(
      SOCKET_MESSAGE_EVENTS.USER_ONLINE_MESSAGE_READ,
      handleMessageRead
    );
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_ONLINE, handleUserStatus);
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_OFFLINE, handleUserStatus);
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.TYPING, handleTyping);

    // Cleanup on unmount
    return () => {
      Messagesocket.off(
        SOCKET_MESSAGE_EVENTS.USER_ONLINE_MESSAGE_DELIVERED,
        handleMessageDelivered
      );
      Messagesocket.off(
        SOCKET_MESSAGE_EVENTS.USER_ONLINE_MESSAGE_READ,
        handleMessageRead
      );
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_ONLINE, handleUserStatus);
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_OFFLINE, handleUserStatus);
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.TYPING, handleTyping);
      
      // Clear typing timer
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, [Messagesocket, selectedUser]);

  useEffect(() => {
    if (!Messagesocket || !isGroupChat) return;
    const currentGroupId = selectedUser?.groupChatId || selectedUser?.id;
    const handleGroupMessage = (payload: any) => {
      const { data, groupId, unreadCount } = payload || {};
      if (!data || !groupId) return;
      if (groupId === currentGroupId) {
        setMessageList((prev: any[]) => (prev.some((msg: any) => msg.id === transformMessageData(data).id) ? prev : [...prev, transformMessageData(data)]));
      }
      if (unreadCount !== undefined) {
        setGroupsTabData((prev: any[]) => prev.map((po: any) => ({ ...po, groups: po.groups?.map((group: any) => group.groupChatId === groupId ? { ...group, unreadCount } : group) })));
      }
    };
    const handleDelivered = (payload: any) => {
      const list = payload?.data;
      if (!Array.isArray(list)) return;
      const ids = new Set<string>();
      list.forEach((m: any) => { if (m.groupChatId === currentGroupId) ids.add(m.id || m._id); });
      if (ids.size === 0) return;
      setMessageList((prev: any[]) => prev.map((m: any) => (ids.has(m.id) ? { ...m, status: { ...(m.status || {}), status: 'delivered', timestamp: new Date().toISOString() } } : m)));
    };
    const handleRead = (payload: any) => {
      const list = payload?.data;
      if (!Array.isArray(list)) return;
      const ids = new Set<string>();
      list.forEach((m: any) => { if (m.groupChatId === currentGroupId) ids.add(m.id || m._id); });
      if (ids.size === 0) return;
      setMessageList((prev: any[]) => prev.map((m: any) => (ids.has(m.id) ? { ...m, status: { ...(m.status || {}), status: 'read', timestamp: new Date().toISOString() } } : m)));
    };
    const handleGroupChatTyping = (payload: any) => {
      const { status, data: payloadData } = payload || {};
      if (payloadData?.groupId !== currentGroupId) return;
      if (status === 'typing') { setIsOtherTyping(true); if (typingTimerRef.current) clearTimeout(typingTimerRef.current); typingTimerRef.current = setTimeout(() => setIsOtherTyping(false), 3000); }
      else if (status === 'stopTyping') { setIsOtherTyping(false); if (typingTimerRef.current) clearTimeout(typingTimerRef.current); }
    };
    Messagesocket.on('groupMessage', handleGroupMessage);
    Messagesocket.on('GroupChat_Message_Delivered', handleDelivered);
    Messagesocket.on('GroupChat_Message_Read', handleRead);
    Messagesocket.on('groupChatTyping', handleGroupChatTyping);
    return () => {
      try {
        Messagesocket.off('groupMessage', handleGroupMessage);
        Messagesocket.off('GroupChat_Message_Delivered', handleDelivered);
        Messagesocket.off('GroupChat_Message_Read', handleRead);
        Messagesocket.off('groupChatTyping', handleGroupChatTyping);
      } catch {}
    };
  }, [Messagesocket, isGroupChat, selectedUser?.groupChatId, selectedUser?.id]);

  // Scroll to the bottom of the chat container when component mounts or when chatContainerRef changes
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current?.scrollHeight;
      }, 0);
    }
  }, [selectedUser, messageList, isOtherTyping]);

  useEffect(() => {
    if (selectedUser) {
      setUserName({
        name: selectedUser?.receiverUser?.fullName,
        index: activeChatIndex,
      });
    }
  }, [selectedUser, activeChatIndex]);

  useEffect(() => {
    if (!selectedUser?.id || !Messagesocket) return;
    if (selectedUserIdRef.current === selectedUser.id) return;
    selectedUserIdRef.current = selectedUser.id;
    const isGroup = selectedUser.groupChatId || selectedUser.isGroupChat;
    const groupId = selectedUser.groupChatId || selectedUser.id;
    if (isGroup) {
      leaveGroupRoomRef.current = groupId;
      Messagesocket.emit('groupChat:join', { groupId });
      try {
        Messagesocket.emit('groupChat:presence', { groupId });
      } catch {}
      joinTimeoutRef.current = setTimeout(() => { setmesssageLoading(false); joinTimeoutRef.current = null; }, 2000);
    } else {
      leaveGroupRoomRef.current = null;
      joinGroupHandler(selectedUser.id);
    }
  }, [selectedUser?.id, Messagesocket]);

  useEffect(() => {
    return () => {
      if (Messagesocket && leaveGroupRoomRef.current) {
        Messagesocket.emit('groupChat:leave', { groupId: leaveGroupRoomRef.current });
        leaveGroupRoomRef.current = null;
      }
    };
  }, [Messagesocket]);

  const selectChat = async (user: any, index: number) => {
    setSelectedUser(user);
    setActiveChatIndex(index);
    setIsChatOpen(true);
    setmesssageLoading(true);
    const isGroup = user.groupChatId || user.isGroupChat;
    if (isGroup) {
      const groupChatId = user.groupChatId || user.id;
      try {
        const messages = await getGroupMessages(groupChatId);
        // Order chronologically by createdAt (raw arrives newest-first, so this is
        // its inverse). createdAt not updatedAt: read receipts bump updatedAt.
        setMessageList(
          messages
            .map((msg: any) => transformMessageData(msg))
            .sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        );
      } catch { setMessageList([]); }
      setmesssageLoading(false);
    } else {
      joinGroupHandler(user.id);
    }
  };

  const selectAndJoinChat = (user: any, index: number) => {
    if (!user) return;
    const isGroup = user.groupChatId || user.isGroupChat;
    if (!isGroup && !user.id) return;

    setSelectedUser(user);
    setActiveChatIndex(index);
    setIsChatOpen(true);
    if (isGroup) {
      setmesssageLoading(true);
      const groupChatId = user.groupChatId || user.id;
      getGroupMessages(groupChatId).then((messages) => setMessageList(messages.map((msg: any) => transformMessageData(msg)).sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()))).catch(() => setMessageList([])).finally(() => setmesssageLoading(false));
    } else {
      joinGroupHandler(user.id);
    }
  };

  // Listen Socket on Chat List event Data
  useEffect(() => {
    const mDetails = localStorage.getItem('mDetails');
    if (!mDetails) return;
    // Wait until both chat sources have settled, otherwise a user who does have a
    // conversation would be treated as brand new.
    if (loading || directChatsLoading || selectedUser) return;

    const parsedDetails = JSON.parse(mDetails);

    const {
      id: handedOverChatId,
      buyerId,
      sellerId,
      transxId,
      image,
      name,
    } = parsedDetails;

    // Our own id sits on every row of this list, so it can never identify the
    // counterparty — matching on it opened whichever chat happened to come
    // first. Only keep `ppdId` when it points at another ppd.
    const myUserId = Cookies.get('userId');
    const ppdId =
      parsedDetails?.ppdId && parsedDetails.ppdId !== myUserId
        ? parsedDetails.ppdId
        : null;

    const findUser = (item: any) =>
      (handedOverChatId && item.id === handedOverChatId) ||
      (buyerId && item.buyerId === buyerId) ||
      (sellerId && item.sellerId === sellerId) ||
      (ppdId && item.ppdId === ppdId) ||
      (transxId && item.transxId === transxId);

    const indexInChatList = chatList.findIndex(findUser);
    const existingUser =
      indexInChatList >= 0 ? chatList[indexInChatList] : directChats.find(findUser);

    if (existingUser) {
      if (indexInChatList >= 0) {
        selectAndJoinChat(existingUser, indexInChatList);
      } else {
        // Known only to the API-backed list: mirror the row into chatList so the
        // conversation view renders against the same entry it is opened with.
        setChatList((prev: any[]) =>
          prev.some(findUser) ? prev : [existingUser, ...prev]
        );
        selectAndJoinChat(existingUser, 0);
      }
      localStorage.removeItem('mDetails');
      return;
    }

    // No conversation with this user yet: open an empty chat for exactly this
    // user (header + "No chat found") instead of leaving the sidebar — or, worse,
    // some other user's thread — on screen.
    const newUser = {
      id: handedOverChatId || '',
      buyerId: buyerId || null,
      sellerId: sellerId || null,
      ppdId: ppdId || null,
      transxId: transxId || null,
      updatedAt: '',
      chatMessageId: '',
      receiverUser: {
        image: image ?? parsedDetails?.receiverUser?.image,
        fullName: name ?? parsedDetails?.receiverUser?.fullName,
      },
      muted: { buyer: false, seller: false, ppd: false, transx: false },
      lastMessage: {},
      unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 },
    };
    setChatList((prev: any[]) => {
      if (prev.some(findUser)) return prev;
      return [newUser, ...prev];
    });
    setSelectedUser(newUser);
    setActiveChatIndex(0);
    setUserName({ name: newUser.receiverUser.fullName, index: 0 });
    setIsChatOpen(true);
    setMessageList([]);
    // A chat row already created on the server still has to be joined so its
    // (possibly empty) thread is the one rendered.
    if (newUser.id) {
      joinGroupHandler(newUser.id);
    }
    localStorage.removeItem('mDetails');
  }, [chatList, directChats, directChatsLoading, loading, selectedUser]);

  const handleUserClick = (user: any, index: number) => {
    if (selectedUser && (selectedUser.groupChatId || selectedUser.isGroupChat)) {
      selectedUserIdRef.current = null;
    }
    setmesssageLoading(true);
    setUserName({ name: user.groupName || user?.receiverUser?.fullName || 'Group', index });
    selectChat(user, index);
    setMentionedPoList([]);
    setMentionedRfqList([]);
    // Draft text clears automatically: ChatBox remounts when selectedUser changes
    // (wrapper is keyed by selectedUser?.groupChatId || selectedUser?.id).
  };

  const handleBackToList = () => {
    const isGroupSelection = !!selectedUser && (selectedUser.groupChatId || selectedUser.isGroupChat);
    if (Messagesocket && isGroupSelection) {
      Messagesocket.emit('groupChat:leave', { groupId: selectedUser.groupChatId || selectedUser.id });
      leaveGroupRoomRef.current = null;
    }
    const shouldRefreshDirectChats = activeTab === 'direct' && !!selectedUser && !isGroupSelection;
    selectedUserIdRef.current = null;
    setSelectedUser(null);
    setIsChatOpen(false);
    setActiveChatIndex(0);
    if (shouldRefreshDirectChats) {
      fetchDirectChatsFromAPI(1, searchChat);
    }
  };

  // Handle Message Response
  const handleMessageResponse = (response: any) => {

    if (!response?.success) {
      toast.error(response?.message);
    } else {
      toast.success(response?.message);
    }
    Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
    Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR);
  };

  useEffect(() => {
    if (!Messagesocket) return;

    const handleUserMessage = (data: any) => {
      // Order by createdAt (immutable send time), NOT updatedAt: read/delivery
      // status updates bump updatedAt (a bulk read-receipt can stamp many
      // messages with the same updatedAt), which scrambles the conversation order.
      const updatedList = [...(data?.items || [])]?.sort(
        (a: any, b: any) =>
          new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()
      )
      .map((message: any) => ({
        ...message,
        status: message.messageDeliveryStatus?.toLowerCase() || 'sent',
        // The UI renders the reply quote from `replyMessage`, but the server
        // sends the replied-to object as `replyMessageId`. Expose it under the
        // field the UI reads so loaded replies render as replies (not plain).
        replyMessage: message.replyMessageId || null,
      }));
      setMessageList(updatedList || []);

      const derivedIsBlockedByMe = data?.blocked
        ? !!data.blocked.ppd
        : data?.isBlockedByMe;
      const derivedIsBlockedByOther = data?.blocked
        ? !!(data.blocked.buyer || data.blocked.seller || data.blocked.transx)
        : data?.isBlockedByOther;
      if (derivedIsBlockedByMe !== undefined) {
        setSelectedUser((prev: Record<string, unknown> | null) =>
          prev
            ? { ...prev, isBlockedByMe: !!derivedIsBlockedByMe, isBlockedByOther: !!derivedIsBlockedByOther }
            : prev
        );
      }

      setmesssageLoading(false);
    };

    // Add listener once
    Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, handleUserMessage);

    // Cleanup on unmount or socket change
    return () => {
      Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, handleUserMessage);
    };
  }, [Messagesocket]);

  // Join Group Chat Socket Emit
  const joinGroupHandler = async (Id: any) => {
    try {
      // Clear unread count in chatList (socket-based)
      setChatList((prev: any[]) =>
        prev.map((chat) =>
          chat.id === Id
            ? {
                ...chat,
                unreadCount: {
                  ...chat.unreadCount,
                  ppd: 0,
                },
              }
            : chat
        )
      );

      // Clear unread count in directChats (API-based)
      setDirectChats((prev: any[]) =>
        prev.map((chat) =>
          chat.id === Id
            ? {
                ...chat,
                unreadCount: {
                  ...chat.unreadCount,
                  ppd: 0,
                },
              }
            : chat
        )
      );

      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, {
        chatId: Id,
      });
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const clearChatHandler = async () => {
    try {
      if (isGroupChat && (selectedUser?.groupChatId || selectedUser?.id)) {
        const success = await clearGroupChat(selectedUser.groupChatId || selectedUser.id);
        if (success) { setMessageList([]); setReplyToMessage(null); toast.success('Chat cleared successfully'); }
        return;
      }
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CLEAR_CHAT, { chatId: selectedUser?.id });
      setmesssageLoading(true);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, (data: any) => {
        const updatedList = [...(data?.items || [])]?.sort((a: any, b: any) => new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()).map((message: any) => ({ ...message, status: message.messageDeliveryStatus?.toLowerCase() || 'sent', replyMessage: message.replyMessageId || null }));
        setMessageList(updatedList || []);
        setmesssageLoading(false);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE);
      });
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleMessageResponse);
    } catch (err: any) {
      console.log('Error:', err.message);
    }
  };

  const handleNewChat = () => {
    setShowRFQOrdersModal(true);
  };

  const handleUserTypeSelect = (userType: any) => {
    console.log('Selected RFQ/PO:', selectedRFQPO);
    console.log('Selected User Type:', userType);
    
    // TODO: Implement logic to create new chat with selected RFQ/PO and user type
    // This will involve calling your backend API to create a new conversation
    toast.success(`Starting new chat with ${userType.type} about ${selectedRFQPO?.id}`);
    
    // Close modals
    setShowUserTypeModal(false);
    setSelectedRFQPO(null);
  };

  const handleBackToRFQOrders = () => {
    setShowUserTypeModal(false);
    setShowRFQOrdersModal(true);
  };

  const handleCloseModals = () => {
    setShowRFQOrdersModal(false);
    setShowUserTypeModal(false);
    setSelectedRFQPO(null);
    setPreSelectedUserType(undefined);
  };

  // Handle chat selection from RFQ/Order
    const handleChatSelect = async (userData: any) => {
    try {
      // Extract user data from the new generic format
      const {
        userId,
        userName,
        userType,
        userImage,
        isOnline
      } = userData;

      // Validate required fields
      if (!userId) {
        toast.error('Missing user information');
        return;
      }

      // Get current PPD user ID
      const currentPpdId = Cookies.get('userId');

      // Close modal immediately
      handleCloseModals();

      // Map userType to the correct field name for createChat
      const userTypeMapping: Record<string, string> = {
        'Buyer': 'buyerId',
        'Seller': 'sellerId',
        'PPD': 'ppdId',
        'GoX': 'transxId',
        'buyer': 'buyerId',
        'seller': 'sellerId',
        'ppd': 'ppdId',
        'transx': 'transxId',
      };
      const userTypeField = userTypeMapping[userType] || 'buyerId';

      // Emit createChat and wait for response
      const createdChat = await new Promise<any>((resolve, reject) => {
        const CreateChatBody: any = {
          ppdId: currentPpdId,
          [userTypeField]: userId,
        };

        const successHandler = (data: any) => {
          if (data?.success && data?.data) {
            resolve(data.data);
          } else {
            reject(new Error(data?.message || 'Failed to create chat'));
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        };

        const errorHandler = (err: any) => {
          console.error('[handleChatSelect] Received error:', err);
          reject(new Error(err?.message || 'Failed to create chat'));
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        };

        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
      });

      // Ensure receiverUser has the fullName from our selection
      const chatWithName = {
        ...createdChat,
        receiverUser: {
          ...createdChat.receiverUser,
          fullName: userName,
          image: userImage || createdChat.receiverUser?.image,
          isOnline: isOnline !== undefined ? isOnline : createdChat.receiverUser?.isOnline,
        }
      };

      // Add to chat list
      setChatList((prev: any[]) => {
        const exists = prev.some((chat: any) => chat.id === chatWithName.id);
        if (exists) return prev;
        return [chatWithName, ...prev];
      });

      // Navigate to the chat
      setSelectedUser(chatWithName);
      setActiveChatIndex(0);
      setUserName({ name: userName, index: 0 });
      setIsChatOpen(true);
      setMessageList([]);

      toast.success(`Chat opened with ${userName}`);

    } catch (error) {
      console.error('Error handling chat selection:', error);
      toast.error('Failed to open chat');
    }
  };

  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      if (isGroupChat && (selectedUser?.groupChatId || selectedUser?.id)) {
        const groupChatId = selectedUser.groupChatId || selectedUser.id;
        const newMuteStatus = await setMuteStatus(groupChatId, mute);
        setSelectedUser((prev: any) => (prev ? { ...prev, muted: { ...prev.muted, ppd: newMuteStatus } } : prev));
        setGroupsTabData((prev: any[]) => prev.map((po: any) => ({ ...po, groups: po.groups?.map((group: any) => group.groupChatId === groupChatId ? { ...group, muted: newMuteStatus } : group) })));
        toast.success(newMuteStatus ? 'Group muted' : 'Group unmuted');
        return;
      }
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.MUTE_CHAT, {
        chatId: selectedUser?.id,
        muteSeller: selectedUser?.sellerId ? mute : false,
        muteBuyer: selectedUser?.buyerId ? mute : false,
        muteTransx: selectedUser?.transxId ? mute : false,
      });
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, (response: any) => {
        handleMessageResponse(response);
        setChatList((prev: any[]) => prev.map((chat) => chat.id === selectedUser?.id ? { ...chat, muted: { ...chat.muted, seller: selectedUser?.sellerId ? mute : chat.muted.seller, buyer: selectedUser?.buyerId ? mute : chat.muted.buyer, transx: selectedUser?.transxId ? mute : chat.muted.transx } } : chat));
        setSelectedUser((prev: any) => (prev ? { ...prev, muted: { ...prev.muted, seller: prev?.sellerId ? mute : prev.muted.seller, buyer: prev?.buyerId ? mute : prev.muted.buyer, transx: prev?.transxId ? mute : prev.muted.transx } } : prev));
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
      });
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleMessageResponse);
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const blockUnblockChatHandler = async (block: boolean) => {
    try {
      // `blocked[role]` marks the role that initiated the block. As the PPD,
      // we set our own flag (blockPPD) so the block is visible to every client.
      const payload = {
        chatId: selectedUser?.id,
        blockPPD: block,
        blockBuyer: false,
        blockSeller: false,
        blockTransx: false,
      };
      // One-shot ack listener, removed by reference so pending listeners from
      // other flows (send message, mute, create chat) are left untouched.
      const onBlockAck = (response: any) => {
        if (response?.success) {
          toast.success(response?.message);
          setChatList((prev: any[]) =>
            prev.map((chat) =>
              chat.id === selectedUser?.id ? { ...chat, isBlockedByMe: block } : chat
            )
          );
          setDirectChats((prev: any[]) =>
            prev.map((chat) =>
              chat.id === selectedUser?.id ? { ...chat, isBlockedByMe: block } : chat
            )
          );
          setSelectedUser((prev: any) =>
            prev ? { ...prev, isBlockedByMe: block } : prev
          );
        } else {
          toast.error(response?.message);
        }
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, onBlockAck);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, onBlockAck);
      };
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, onBlockAck);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, onBlockAck);
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.BLOCK_CHAT, payload);
    } catch (err: any) {
      console.error('[blockChat] catch error:', err.message);
    }
  };

  const emitTyping = (type: 'typing' | 'stopTyping') => {
    if (!Messagesocket || !selectedUser?.id) return;
    try {
      if (isGroupChat) {
        Messagesocket.emit('groupChat:typing', { groupId: selectedUser.groupChatId || selectedUser.id, type });
      } else {
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.EMIT_TYPING, { chatId: selectedUser.id, type, senderId: Cookies.get('userId') });
      }
    } catch {}
  };

  const createChatHandler = async () => {
    const myBuyerId = Cookies.get('userId');

    return new Promise<string | undefined>((resolve, reject) => {
      const CreateChatBody = {
        ppdId: myBuyerId,
        ...(selectedUser?.buyerId && { buyerId: selectedUser?.buyerId }),
        ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
        ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
      };
      try {
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, (data: any) => {
          if (data?.success) {
            toast.success(data?.message);
            setChatList((prev: any) => {
              const filtered = prev.filter((c: any) => c.id !== '');
              return [data.data, ...filtered];
            });
            resolve(data?.data?.id); // Return the new chatId
          } else {
            reject(new Error(data?.message));
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
        });
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, (err: any) => {
          reject(new Error(err?.message));
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR);
        });
      } catch (err: any) {
        reject(err);
      }
    });
  };

  const createMessageHandler = async (Id?: any, text = '') => {
    const CreateMessageBody = {
      chatId: Id ? Id : selectedUser?.id,
      ...(text?.length && {
        content: {
          text: text,
          type: 'text',
        },
      }),
      ...(media?.length > 0 && { media }),
      ...(mentionedPoList?.length > 0 && {
        mentionedPOs: mentionedPoList,
      }),
      ...(mentionedRfqList?.length > 0 && {
        mentionedRFQs: mentionedRfqList,
      }),
      // Server-loaded messages expose a top-level `id` (UUID) but no `_id`, so
      // fall back to `id` — otherwise direct-chat replies were sent without the
      // reply reference. Mirrors the group-chat path (sendGroupMessage).
      ...((replyToMessage?._id || replyToMessage?.id) && {
        replyMessageId: replyToMessage?._id || replyToMessage?.id,
      }),
    };
    try {
      // No optimistic message. A client-side temp used `crypto.randomUUID()` with
      // no `_id`; because the create ack does not reliably return the saved
      // message, that random id persisted until refresh, and replying to it sent
      // a reply reference the server could not resolve. Instead we depend on the
      // socket: once the server has the message we re-request the thread
      // (joinGroup -> userMessages), and the USER_MESSAGE listener replaces the
      // list with real server data (correct id/_id).
      let resynced = false;
      const resyncThread = () => {
        if (resynced) return;
        // Never re-join a chat the user has already left: `joinGroup` is what tells the
        // server we are viewing this thread, so a late resync (the 700ms safety net
        // below, or a slow ack) marks later messages read and the counterparty sees
        // blue ticks for messages we never opened.
        if (selectedUserIdRef.current !== CreateMessageBody.chatId) return;
        resynced = true;
        if (CreateMessageBody.chatId) {
          Messagesocket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, {
            chatId: CreateMessageBody.chatId,
          });
        }
      };

      // Server rejected the message (e.g. blocked chat): surface it and block the
      // safety-net resync since nothing was persisted.
      const handleCreateMessageError = (response: any) => {
        resynced = true;
        handleMessageResponse(response);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleCreateMessageSuccess);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleCreateMessageError);
      };

      // On ack, resync immediately (fast path).
      const handleCreateMessageSuccess = () => {
        resyncThread();
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleCreateMessageSuccess);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleCreateMessageError);
      };

      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleCreateMessageError);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleCreateMessageSuccess);
      Messagesocket.emit(
        SOCKET_MESSAGE_EVENTS.CREATE_MESSAGE,
        CreateMessageBody
      );

      // Safety net: the create ack is unreliable for this event, so resync shortly
      // after emitting so the message still appears (with real ids) even if no ack
      // arrives. The `resynced` guard prevents a duplicate reload when the ack does.
      setTimeout(resyncThread, 700);
    } catch (err: any) {
      toast.error(err);
      console.log(err.message);
    }
  };

  const sendMessageHandler = async (text = ''): Promise<boolean> => {
    try {
      if (isGroupChat && (selectedUser?.groupChatId || selectedUser?.id)) {
        const groupChatId = selectedUser.groupChatId || selectedUser.id;
        if (!text.trim() && media.length === 0) return false;
        try { Messagesocket?.emit('groupChat:typing', { groupId: groupChatId, type: 'stopTyping' }); } catch {}
        const message = await sendGroupMessage(groupChatId, text, media.length > 0 ? media : undefined, replyToMessage?._id || replyToMessage?.id, mentionedRfqList?.length ? mentionedRfqList.map((r: any) => ({ id: r.id || r, type: r.type || 'RFQ' })) : undefined, mentionedPoList?.length ? mentionedPoList.map((p: any) => ({ id: p.id || p, type: p.type || 'PO' })) : undefined);
        if (message) {
          const transformedMessage = transformMessageData(message);
          setMessageList((prev: any[]) => (prev.some((msg: any) => msg.id === transformedMessage.id) ? prev : [...prev, transformedMessage]));
        }
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        setReplyToMessage(null);
        return true;
      }
      let chatId = selectedUser?.id;
      if (!chatId) chatId = await createChatHandler();
      if (chatId?.length) {
        await createMessageHandler(chatId, text);
        setActiveChatIndex(0);
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        setReplyToMessage(null);
        if (messageId) setMessageId('');
        return true;
      }
      return false;
    } catch {
      console.log('error');
      return false;
    }
  };

   return (
    <>
      {loading ? (
        <div className="msg-shell-skeleton" aria-hidden="true">
          <div className="msg-shell-sidebar">
            <div className="msg-shell-header">
              <div className="msg-shell-search-bar" />
              <div className="msg-shell-tab-row">
                <div className="msg-shell-tab msg-shell-tab--wide" />
                <div className="msg-shell-tab msg-shell-tab--narrow" />
              </div>
            </div>
            <div className="msg-shell-list">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="chat-skeleton-item">
                  <div className="chat-skeleton-avatar" />
                  <div className="chat-skeleton-lines">
                    <div className="chat-skeleton-line chat-skeleton-line--name" />
                    <div className="chat-skeleton-line chat-skeleton-line--msg" />
                  </div>
                </div>
              ))}
              <div className="chat-dot-loader" style={{ marginTop: 6 }}>
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </div>
      ) : (chatList?.length > 0 || activeTab === 'groups') ? (
        <div className="container-fluid">
          <div className="row h-100">
            <div className="col-sm-12 col-md-12 mt-5 h-100">
              <div className="card chat-fixed-height chat-card p-0 pe-2" style={{ border: 'none' }}>
                <div className="card-body">
                  <div className="container-fluid h-100">
                    <div className="row h-100">
                      {!selectedUser && (
                        <div className="col-12 bg-white chat-fixed-height" style={{ padding: 0 }}>
                          <ChatSidebarSearch
                            chatList={chatList}
                            setSearchChatList={setSearchChatList}
                            setSearchChat={setSearchChat}
                            onNewChat={handleNewChat}
                            activeTab={activeTab}
                            onTabChange={setActiveTab}
                            onDirectSearch={(query) => fetchDirectChatsFromAPI(1, query)}
                            directChatsUnread={unreadMessageCount}
                            groupsUnread={groupsUnread}
                          />
                          {activeTab === 'direct' ? (
                            <>
                              <ChatSidebar
                                mainChatList={directChats}
                                selectedUser={selectedUser}
                                hoveredUser={hoveredUser}
                                setHoveredUser={setHoveredUser}
                                handleUserClick={handleUserClick}
                                formatDate={formatDate}
                                loading={directChatsLoading}
                              />
                              {directChatsTotal > 10 && (
                                <div className="pagination-container p-3">
                                  <CustomPaginatedItems
                                    totalItems={directChatsTotal}
                                    currentPage={directChatsCurrentPage}
                                    pageSize={10}
                                    onPageChange={(page) => fetchDirectChatsFromAPI(page + 1, searchChat)}
                                  />
                                </div>
                              )}
                            </>
                          ) : (
                            <GroupsSidebar
                              groupsByPO={groupsByPO}
                              selectedUser={selectedUser}
                              hoveredUser={hoveredUser}
                              setHoveredUser={setHoveredUser}
                              handleUserClick={handleUserClick}
                              formatDate={formatDate}
                              loading={loadingGroups}
                            />
                          )}
                        </div>
                      )}

                      {selectedUser && (
                        <div className={`col-12 chat chat-fixed-height${isGroupChat ? ' has-order-banner' : ''}`}>
                          <div
                            key={selectedUser?.groupChatId || selectedUser?.id || 'chat'}
                            className="chat-conversation-enter"
                          >
                          <ChatHeader
                            selectedUser={selectedUser}
                            userName={userName}
                            searchMessage={searchMessage}
                            setSearchMessage={setSearchMessage}
                            messageList={messageList}
                            setSearchMessageList={setSearchMessageList}
                            SetStartDate={SetStartDate}
                            SetEndDate={SetEndDate}
                            setCustomSelected={setCustomSelected}
                            clearChatHandler={clearChatHandler}
                            muteUnMuteChatHandler={muteUnMuteChatHandler}
                            blockUnblockChatHandler={blockUnblockChatHandler}
                            setIsChatOpen={handleBackToList}
                            onGroupDetailsOpen={isGroupChat ? () => setIsGroupDetailsOpen(true) : undefined}
                            groupChatOnlineCount={isGroupChat ? groupChatOnlineCount : undefined}
                          />
                          {isGroupChat && (
                            <OrderStatusBanner
                              orderStatus={groupOrderStatus?.orderStatus || selectedUser?.orderStatus || ''}
                              isGroupChat={isGroupChat}
                            />
                          )}
                          <ChatComponent
                            media={media}
                            searchMessage={searchMessage}
                            mentionedPoList={mentionedPoList}
                            mentionedRfqList={mentionedRfqList}
                            startDate={startDate}
                            endDate={endDate}
                            searchMessageList={searchMessageList}
                            customSelected={customSelected}
                            messageList={messageList}
                            chatContainerRef={chatContainerRef}
                            setSearchMessageList={setSearchMessageList}
                            SetStartDate={SetStartDate}
                            rfqdata={rfqdata}
                            router={router}
                            messageLoading={messsageLoading}
                            setReplyToMessage={setReplyToMessage}
                            isOtherTyping={isOtherTyping}
                            selectedUser={selectedUser}
                            replyToMessage={replyToMessage}
                            taggedProduct={taggedProduct}
                            isGroupChat={isGroupChat}
                          />
                          <div>
                            {selectedUser?.isBlockedByMe ? (
                              <BlockedUserBanner onUnblock={() => blockUnblockChatHandler(false)} />
                            ) : selectedUser?.isBlockedByOther ? (
                              <BlockedUserBanner
                                showAction={false}
                                title="You are blocked by this user"
                                description="You can't send or receive messages in this chat."
                              />
                            ) : (
                            <ChatBox
                              media={media}
                              mentionedPoList={mentionedPoList}
                              mentionedRfqList={mentionedRfqList}
                              sendMessageHandler={sendMessageHandler}
                              setOpenMessageOrder={setOpenMessageOrder}
                              setOpenRFD={setOpenRFD}
                              setMedia={setMedia}
                              replyToMessage={replyToMessage}
                              setReplyToMessage={setReplyToMessage}
                              selectedUser={selectedUser}
                              emitTyping={emitTyping}
                              isGroupChat={isGroupChat}
                              orderStatus={groupOrderStatus?.orderStatus || selectedUser?.orderStatus}
                              groupParticipants={getGroupParticipants().map((p) => ({ businessName: p.businessName, role: p.role }))}
                            />
                            )}
                          </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {openRFD && (
              <RFDMessageModal
                data={rfqdata}
                setMentionedRfqList={setMentionedRfqList}
                mentionedRfqList={mentionedRfqList}
                onClose={() => setOpenRFD(false)}
              />
            )}
            {openMessageOrder && (
              <OrderMessageModal
                mentionedPoList={mentionedPoList}
                setMentionedPoList={setMentionedPoList}
                data={poData}
                onClose={() => setOpenMessageOrder(false)}
              />
            )}
            
          </div>
        </div>
      ) : (
        <ChatNotFound onNewChat={handleNewChat} />
      )}

      {/* New Chat Modals - Always rendered outside conditional */}
      <RFQOrdersSelectionModal
        isOpen={showRFQOrdersModal}
        onClose={handleCloseModals}
        onSelect={()=>{}}
        onBack={() => {}} // No back button needed for first modal
        onChatSelect={handleChatSelect}
      />
      
      <UserTypeSelectionModal
        isOpen={showUserTypeModal}
        onClose={handleCloseModals}
        onSelect={handleUserTypeSelect}
        onBack={handleBackToRFQOrders}
        preSelectedUserType={preSelectedUserType}
      />

      <GroupDetailsModal
        isOpen={isGroupDetailsOpen}
        onClose={() => setIsGroupDetailsOpen(false)}
        participants={getGroupParticipants()}
        associatedOrder={getAssociatedOrder()}
      />
    </>
  );
};

export default Message;
