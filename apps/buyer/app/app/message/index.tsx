'use client';
import './message.css';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import 'apps/buyer/components/message/chat-sidebar.css';
// Static imports
import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';

import { MENTION_RFQ } from '../../../graphql/queries';
import { BlockedUserBanner } from '@wtx/shared/ui';
import { formatDate } from 'apps/buyer/utils/functions';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import {
  useMessageUnreadCount,
  useUnreadCountSignal,
} from 'apps/buyer/utils/useMessageUnreadCount';
import { Messagesocket } from 'apps/buyer/utils/messageSocket';
import { MessageSocketListener } from 'apps/buyer/utils/SocketData';
import ChatSidebar from 'apps/buyer/components/message/chat-sidebar';
import ChatHeader from 'apps/buyer/components/message/chat-header';
import { SOCKET_MESSAGE_EVENTS } from 'apps/buyer/constants/socket_constant';
import ChatSidebarSearch from 'apps/buyer/components/message/chat-sidebar-search';
import ChatBox from 'apps/buyer/components/message/chat-box';
import ChatComponent from 'apps/buyer/components/message/chat-message';
import ChatNotFound from 'apps/buyer/components/message/chat-not-found';
import OrderStatusBanner from 'apps/buyer/components/message/order-status-banner';
import GroupDetailsModal from 'apps/buyer/components/message/group-details-modal';
import GroupsSidebar from 'apps/buyer/components/message/groups-sidebar';
// Import new chat modals
import { RFQOrdersSelectionModal, UserTypeSelectionModal } from 'apps/buyer/components/message/new-chat-modals';
import CustomPagination from 'apps/buyer/components/pagination/CustomPagination';
import Cookies from 'js-cookie';
import { createMessageStatus } from 'apps/buyer/utils/messageStatus';
import { socketEventHandler } from 'apps/buyer/utils/socketEvents';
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
} from 'apps/buyer/utils/groupChatApi';

const Message = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setloading] = useState<boolean>(true);
  const [messsageLoading, setmesssageLoading] = useState<boolean>(false);
  const chatContainerRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  useEffect(() => () => { isMountedRef.current = false; }, []);
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchMessage, setSearchMessage] = useState<any>('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchChat, setSearchChat] = useState('');
  const [groupSearch, setGroupSearch] = useState('');
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'direct' | 'groups'>('groups');
  const [isGroupDetailsOpen, setIsGroupDetailsOpen] = useState(false);
  const [groupsTabData, setGroupsTabData] = useState<any[]>([]);
  const [groupOrderStatus, setGroupOrderStatus] = useState<any>(null);
  const [groupDetails, setGroupDetails] = useState<any>(null);
  const [loadingGroups, setLoadingGroups] = useState<boolean>(false);
  const [groupChatOnlineCount, setGroupChatOnlineCount] = useState<number>(0);
  const [directChats, setDirectChats] = useState<any[]>([]);
  const [directChatsLoading, setDirectChatsLoading] = useState<boolean>(false);
  const [directChatsTotal, setDirectChatsTotal] = useState<number>(0);
  const [directChatsCurrentPage, setDirectChatsCurrentPage] = useState<number>(0);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  // NOTE: the message draft text lives inside <ChatBox /> (local state) so that
  // typing does not re-render this whole page on every keystroke. The text is
  // handed back to sendMessageHandler(text) only when a message is actually sent.
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  console.log("🚀 ~ Message ~ messageList:", messageList)
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const typingTimerRef = useRef<any>(null);
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  // "Messages" heading badge. Uses the server's own unread total (the same number the
  // left-nav badge shows) instead of summing `directChats`: that sum only ever covered
  // the current page of 10 chats and drifted from the server as local counts were
  // patched, which is how the heading ended up on 3 while the API said 2.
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

  // Get group chats from API data only (no dummy fallback)
  const getGroupChatsFromAPI = () => {
    const allGroups: any[] = [];
    groupsTabData.forEach((po: any) => {
      if (po.groups && Array.isArray(po.groups)) {
        po.groups.forEach((group: any) => {
          const transformedGroup = transformGroupData({
            ...group,
            mainPoId: po.mainPoId,
            projectTitle: po.projectTitle,
          });
          allGroups.push(transformedGroup);
        });
      }
    });
    return allGroups;
  };
  
  // Use only API data - no dummy fallback
  const groupChats = getGroupChatsFromAPI();
  
  // Organize group chats by Main PO
  const organizeGroupsByPO = (groups: any[]) => {
    const poMap = new Map<string, any>();
    
    groups.forEach((group) => {
      const poId = group.mainPOId || 'PO-2847';
      const projectTitle = group.projectTitle || 'Organic Alphonso Mango Export';
      
      if (!poMap.has(poId)) {
        poMap.set(poId, {
          poId,
          projectTitle,
          groups: [],
        });
      }
      
      const po = poMap.get(poId);
      po.groups.push({
        ...group,
        groupName: group.groupName || `${group.executionDirection || 'Inbound'} · ${group.primaryCounterparty || 'Jordan Farms'} – ${group.goxPartner || 'GreenLane Logistics'}`,
        orderStatus: group.orderStatus || 'Pickup Scheduled',
        participants: group.participants || [
          { businessName: 'Jordan Farms', avatar: null },
          { businessName: 'GreenLane Logistics', avatar: null },
        ],
      });
    });

    return Array.from(poMap.values());
  };

  const groupsByPO = organizeGroupsByPO(groupChats);
  const filteredGroupsByPO = useMemo(() => {
    const query = groupSearch.trim().toLowerCase();
    if (!query) return groupsByPO;

    return groupsByPO
      .map((po: any) => {
        const filteredGroups = (po.groups || []).filter((group: any) => {
          const groupName = (group.groupName || '').toLowerCase();
          const lastMessageText = (group.lastMessage?.content?.text || '').toLowerCase();
          const poId = (po.poId || '').toLowerCase();
          const projectTitle = (po.projectTitle || '').toLowerCase();

          return (
            groupName.includes(query) ||
            lastMessageText.includes(query) ||
            poId.includes(query) ||
            projectTitle.includes(query)
          );
        });

        return {
          ...po,
          groups: filteredGroups,
        };
      })
      .filter((po: any) => po.groups?.length > 0);
  }, [groupSearch, groupsByPO]);
  
  // Check if selected chat is a group chat
  const isGroupChat = selectedUser && (
    selectedUser.groupChatId ||
    selectedUser.isGroupChat
  );
  
  type GroupParticipant = { businessName: string; individualName?: string; avatar?: string; role: 'Buyer' | 'Seller' | 'PPD' | 'GoX' };
  // Get group participants for Group Details modal
  // API returns participants as Array<{ userId, role: 'buyer'|'seller'|'ppd'|'gox', businessName, avatarUrl? }>
  const getGroupParticipants = (): GroupParticipant[] => {
    if (!isGroupChat || !selectedUser) return [];
    
    // Use API group details if available (participants as array per GROUP_CHAT_API doc)
    if (groupDetails?.participants && Array.isArray(groupDetails.participants)) {
      const roleMap: Record<string, 'Buyer' | 'Seller' | 'PPD' | 'GoX'> = {
        buyer: 'Buyer',
        seller: 'Seller',
        ppd: 'PPD',
        gox: 'GoX',
      };
      return groupDetails.participants.map((p: any) => ({
        businessName: p.businessName,
        individualName: p.individualName,
        avatar: p.avatarUrl || p.profilePicture || p.avatar,
        role: roleMap[p.role] || 'Buyer',
      }));
    }
    
    // Support legacy object format (participants.buyer, .seller, etc.)
    if (groupDetails?.participants && typeof groupDetails.participants === 'object' && !Array.isArray(groupDetails.participants)) {
      const participants: GroupParticipant[] = [];
      const apiParticipants = groupDetails.participants as Record<string, any>;
      if (apiParticipants.buyer) {
        participants.push({
          businessName: apiParticipants.buyer.businessName,
          individualName: apiParticipants.buyer.individualName,
          avatar: apiParticipants.buyer.avatarUrl || apiParticipants.buyer.profilePicture || apiParticipants.buyer.avatar,
          role: 'Buyer',
        });
      }
      if (apiParticipants.seller) {
        participants.push({
          businessName: apiParticipants.seller.businessName,
          individualName: apiParticipants.seller.individualName,
          avatar: apiParticipants.seller.avatarUrl || apiParticipants.seller.profilePicture || apiParticipants.seller.avatar,
          role: 'Seller',
        });
      }
      if (apiParticipants.ppd) {
        participants.push({
          businessName: apiParticipants.ppd.businessName,
          individualName: apiParticipants.ppd.individualName,
          avatar: apiParticipants.ppd.avatarUrl || apiParticipants.ppd.profilePicture || apiParticipants.ppd.avatar,
          role: 'PPD',
        });
      }
      if (apiParticipants.gox) {
        participants.push({
          businessName: apiParticipants.gox.businessName,
          individualName: apiParticipants.gox.individualName,
          avatar: apiParticipants.gox.avatarUrl || apiParticipants.gox.profilePicture || apiParticipants.gox.avatar,
          role: 'GoX',
        });
      }
      return participants;
    }
    
    // Fallback to selectedUser data
    const participants: any[] = [];
    
    // Add Buyer
    if (selectedUser.buyerId) {
      participants.push({
        businessName: selectedUser.buyerBusinessName || 'Jordan Farms',
        individualName: selectedUser.buyerIndividualName || 'Mical Jordan',
        avatar: selectedUser.buyerAvatar,
        role: 'Buyer' as const,
      });
    }
    
    // Add Seller
    if (selectedUser.sellerId) {
      participants.push({
        businessName: selectedUser.sellerBusinessName || selectedUser.receiverUser?.fullName || 'GreenLane Logistics',
        individualName: selectedUser.sellerIndividualName || 'Sarah Connor',
        avatar: selectedUser.sellerAvatar || selectedUser.receiverUser?.image,
        role: 'Seller' as const,
      });
    }
    
    // Add PPD
    if (selectedUser.ppdId) {
      participants.push({
        businessName: selectedUser.ppdBusinessName || 'PPD Business',
        individualName: selectedUser.ppdIndividualName,
        avatar: selectedUser.ppdAvatar,
        role: 'PPD' as const,
      });
    }
    
    // Add GoX
    if (selectedUser.transxId) {
      participants.push({
        businessName: selectedUser.goxBusinessName || 'SwiftTrans',
        individualName: selectedUser.goxIndividualName || 'T-800',
        avatar: selectedUser.goxAvatar,
        role: 'GoX' as const,
      });
    }
    
    return participants as GroupParticipant[];
  };
  
  // Get associated order info
  const getAssociatedOrder = () => {
    if (!isGroupChat || !selectedUser) return undefined;
    
    // Use API group details if available
    if (groupDetails) {
      return {
        poId: groupDetails.mainPoId || selectedUser.mainPOId || 'PO-2847',
        projectTitle: groupDetails.projectTitle || selectedUser.projectTitle || 'Organic Alphonso Mango Export',
      };
    }
    
    return {
      poId: selectedUser.mainPOId || 'PO-2847',
      projectTitle: selectedUser.projectTitle || 'Organic Alphonso Mango Export',
    };
  };
  const prefetchedSeller = useMemo(() => {
    try {
      const sellerId = searchParams?.get?.('sellerId');
      if (!sellerId) {
        return null;
      }
      return {
        sellerId,
        businessName: searchParams?.get?.('businessName') || '',
      };
    } catch {
      return null;
    }
  }, [searchParams]);
  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const prefetchedPpd = useMemo(() => {
    try {
      const ppdId = searchParams?.get?.('ppdId');
      if (!ppdId) {
        return null;
      }
      return {
        ppdId,
        name: searchParams?.get?.('name') || '',
        image: searchParams?.get?.('image') || '',
      };
    } catch {
      return null;
    }
  }, [searchParams]);
  const [taggedProduct, setTaggedProduct] = useState<any>(null);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState<any>('');
  const [endDate, SetEndDate] = useState('');
  const selectedUserIdRef = useRef<string | null>(null);
  const joinTimeoutRef = useRef<any>(null);
  const prefetchHandledRef = useRef(false);
  const prefetchPpdHandledRef = useRef(false);
  const prefetchChatAttemptedRef = useRef(false);

  // New Chat Modal States
  const [showRFQOrdersModal, setShowRFQOrdersModal] = useState(false);
  const [showUserTypeModal, setShowUserTypeModal] = useState(false);
  const [selectedRFQPO, setSelectedRFQPO] = useState<any>(null);
  const [preSelectedUserType, setPreSelectedUserType] = useState<string | undefined>(undefined);
  const [replyToMessage, setReplyToMessage] = useState<any>(null);
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);
  // The mention modals fetch their own paginated lists; this one stays because
  // chat-message needs the full RFQ list to resolve quoteId on redirection.
  const { data: rfqdata } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });

  const fetchGroupsTabData = useCallback(async () => {
    setLoadingGroups(true);
    try {
      const data = await getGroupsTab();
      setGroupsTabData(data || []);
    } catch (error) {
      console.error('Failed to fetch groups:', error);
      setGroupsTabData([]);
    } finally {
      setLoadingGroups(false);
    }
  }, []);

  // `silent` skips the skeleton — used by the background refresh below, which runs on
  // every unread change and would otherwise flash the whole list on each message.
  const fetchDirectChatsFromAPI = useCallback(async (page = 1, search = '', silent = false) => {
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
      if (!silent) {
        setDirectChats([]);
        setDirectChatsTotal(0);
      }
    } finally {
      if (!silent) setDirectChatsLoading(false);
    }
  }, []);

  const fetchDirectChats = useCallback(() => {
    if (!Messagesocket) return;
    setloading(true);
    Messagesocket.emit(SOCKET_MESSAGE_EVENTS.SEARCH_CHAT);
  }, []);

  useUnreadCountSignal(() => {
    if (selectedUser || isCreatingChat || activeTab !== 'direct') return;
    fetchDirectChatsFromAPI(directChatsCurrentPage + 1, searchChat, true);
  });

  // Listen for newMessage to update directChats state (prioritize socket over API)
  useEffect(() => {
    if (!Messagesocket) return;

    const handleNewMessage = (data: any) => {
      const newMsg = data?.data;

      if (!newMsg?.chatId) {
        console.log('[DIRECT CHAT UPDATE] No chatId in message, skipping');
        return;
      }

      // Check if chatId exists in directChats - if not, don't fetch, just log
      setDirectChats((prevChats: any[]) => {
        const existingChatIndex = prevChats.findIndex((chat) => chat?.id === newMsg?.chatId);

        // If chat not found in current list, don't fetch from API - just log
        // The chat will be fetched when user opens the direct tab or refreshes
        if (existingChatIndex === -1) {
          return prevChats;
        }

        const chat = prevChats[existingChatIndex];
        const isCurrentChat = selectedUser?.id === newMsg?.chatId;
        const isMuted = chat?.muted?.buyer || false;
        // `newMessage` also fires for the buyer's own outgoing message. Sending must not
        // change how many unread messages we have, so keep the count as it is.
        const isOwnMessage =
          newMsg?.sender === 'buyer' || newMsg?.senderRole === 'buyer';
        const currentUnreadCount = chat.unreadCount?.buyer || 0;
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
          unreadCount: { ...chat.unreadCount, buyer: newUnreadCount },
        };

        const otherChats = prevChats.filter((_, idx) => idx !== existingChatIndex);
        const newChats = [updatedChat, ...otherChats];
        return newChats;
      });
    };

    Messagesocket.on('newMessage', handleNewMessage);
    return () => {
      Messagesocket.off('newMessage', handleNewMessage);
    };
  }, [Messagesocket, selectedUser?.id, fetchDirectChatsFromAPI, searchChat]);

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

  // Fetch groups tab data when groups tab is active
  // Fetch direct chats when direct tab is active
  // Note: Search is handled via debounce in ChatSidebarSearch component via onDirectSearch prop
  useEffect(() => {
    if (activeTab === 'groups') {
      fetchGroupsTabData();
    } else if (activeTab === 'direct') {
      fetchDirectChatsFromAPI(1, '');
    }
  }, [activeTab, fetchGroupsTabData, fetchDirectChatsFromAPI]);

  // Note: Direct chat search is handled in ChatSidebarSearch component with debounce

  // Fetch group details and order status when group chat is selected
  useEffect(() => {
    if (isGroupChat && selectedUser?.groupChatId) {
      const groupChatId = selectedUser.groupChatId || selectedUser.id;
      
      // Fetch group details
      getGroupDetails(groupChatId)
        .then((details) => {
          if (details) {
            setGroupDetails(details);
            const {
              id: _detailId,
              groupChatId: _detailGroupChatId,
              onlineParticipantCount: _onlineParticipantCount,
              onlineCount: _onlineCount,
              ...safeDetails
            } = details;
            // Update selectedUser with details
            setSelectedUser((prev: any) => ({
              ...prev,
              ...safeDetails,
              id: prev?.id || groupChatId,
              groupChatId: prev?.groupChatId || groupChatId,
              participants: details.participants || prev.participants,
            }));
          }
        })
        .catch((error) => {
          console.error('Failed to fetch group details:', error);
        });

      // Fetch order status
      getOrderStatus(groupChatId)
        .then((status) => {
          if (status) {
            setGroupOrderStatus(status);
            setSelectedUser((prev: any) => ({
              ...prev,
              orderStatus: status.orderStatus,
              inputDisabled: status.inputDisabled,
            }));
          }
        })
        .catch((error) => {
          console.error('Failed to fetch order status:', error);
        });

    }
  }, [isGroupChat, selectedUser?.groupChatId, selectedUser?.id]);

  // Listen for group presence updates from socket
  useEffect(() => {
    if (!Messagesocket) return;

    const handleGroupPresence = (incoming: any) => {
      const payload = Array.isArray(incoming) ? (incoming[1] ?? incoming[0]) : incoming;
      const data = payload?.data ?? payload;
      const onlineCount = Number(data?.onlineCount ?? data?.count ?? 0);

      if (!Number.isFinite(onlineCount)) return;
      
      // Update dedicated online count state
      setGroupChatOnlineCount(onlineCount);
    };

    Messagesocket.on('groupChat:presenceData', handleGroupPresence);

    return () => {
      try {
        Messagesocket.off('groupChat:presenceData', handleGroupPresence);
      } catch {}
    };
  }, [Messagesocket]);

  // Listen for group messages via WebSocket
  useEffect(() => {
    if (!Messagesocket || !isGroupChat) return;

    const handleGroupMessage = (payload: any) => {
      console.log("🚀 ~ Message ~ group socket message (raw):", payload);
      const { data, groupId, unreadCount } = payload || {};
      
      if (!data || !groupId) return;

      // If this is the current group chat, add message to list
      const currentGroupId = selectedUser?.groupChatId || selectedUser?.id;
      if (groupId === currentGroupId) {
        const transformedMessage = transformMessageData(data);
        setMessageList((prev: any[]) => {
          // Check if message already exists
          const exists = prev.some((msg) => msg.id === transformedMessage.id);
          if (exists) return prev;
          return [...prev, transformedMessage];
        });
      }

      // Update unread count in groups tab
      if (unreadCount !== undefined) {
        setGroupsTabData((prev: any[]) =>
          prev.map((po: any) => ({
            ...po,
            groups: po.groups?.map((group: any) =>
              group.groupChatId === groupId
                ? { ...group, unreadCount }
                : group
            ),
          }))
        );
      }
    };

    Messagesocket.on('groupMessage', handleGroupMessage);

    // Per GROUP_CHAT_API: message delivery/read status for group chats
    const currentGroupId = selectedUser?.groupChatId || selectedUser?.id;
    const handleDelivered = (payload: any) => {
      const list = payload?.data;
      if (!Array.isArray(list)) return;
      const ids = new Set<string>();
      list.forEach((m: any) => {
        if (m.groupChatId === currentGroupId) ids.add(m.id || m._id);
      });
      if (ids.size === 0) return;
      setMessageList((prev: any[]) =>
        prev.map((m: any) =>
          ids.has(m.id) ? { ...m, status: { ...(m.status || {}), status: 'delivered', timestamp: new Date().toISOString() } } : m
        )
      );
    };
    const handleRead = (payload: any) => {
      const list = payload?.data;
      if (!Array.isArray(list)) return;
      const ids = new Set<string>();
      list.forEach((m: any) => {
        if (m.groupChatId === currentGroupId) ids.add(m.id || m._id);
      });
      if (ids.size === 0) return;
      setMessageList((prev: any[]) =>
        prev.map((m: any) =>
          ids.has(m.id) ? { ...m, status: { ...(m.status || {}), status: 'read', timestamp: new Date().toISOString() } } : m
        )
      );
    };
    Messagesocket.on('GroupChat_Message_Delivered', handleDelivered);
    Messagesocket.on('GroupChat_Message_Read', handleRead);

    return () => {
      try {
        Messagesocket.off('groupMessage', handleGroupMessage);
        Messagesocket.off('GroupChat_Message_Delivered', handleDelivered);
        Messagesocket.off('GroupChat_Message_Read', handleRead);
      } catch {}
    };
  }, [Messagesocket, isGroupChat, selectedUser?.groupChatId, selectedUser?.id]);

  useEffect(() => {
    if (!prefetchedSeller || prefetchHandledRef.current) {
      return;
    }
    prefetchHandledRef.current = true;
    try {
      const current = searchParams?.toString?.() ?? '';
      const cleaned = new URLSearchParams(current);
      cleaned.delete('sellerId');
      cleaned.delete('businessName');
      const nextQuery = cleaned.toString();
      router.replace(nextQuery ? `/app/message?${nextQuery}` : '/app/message');
    } catch (error) {
      console.warn('Unable to normalize message query params', error);
    }
  }, [prefetchedSeller, router, searchParams]);

  useEffect(() => {
    if (!prefetchedPpd || prefetchPpdHandledRef.current) {
      return;
    }
    prefetchPpdHandledRef.current = true;
    const ppdId = prefetchedPpd.ppdId;
    const name = prefetchedPpd.name || 'PPD';
    const image = prefetchedPpd.image || '';
    const existingIndex = chatList.findIndex((chat: any) => chat?.ppdId === ppdId);
    if (existingIndex !== -1) {
      setmesssageLoading(true);
      setSelectedUser(chatList[existingIndex]);
      setActiveChatIndex(existingIndex);
      setIsChatOpen(true);
    } else if (ppdId) {
      const newUser = {
        id: '',
        buyerId: null,
        sellerId: null,
        ppdId: ppdId || null,
        transxId: null,
        updatedAt: '',
        chatMessageId: '',
        receiverUser: { image, fullName: name },
        muted: { buyer: false, seller: false, ppd: false, transx: false },
        lastMessage: {},
        unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 },
      };
      setChatList((prev: any[]) => {
        const exists = prev.some((chat) => chat?.ppdId === ppdId);
        return exists ? prev : [newUser, ...prev];
      });
      setSelectedUser(newUser);
      setActiveChatIndex(0);
      setIsChatOpen(true);
      setmesssageLoading(false);
    }
    try {
      const current = searchParams?.toString?.() ?? '';
      const cleaned = new URLSearchParams(current);
      cleaned.delete('ppdId');
      cleaned.delete('name');
      cleaned.delete('image');
      const nextQuery = cleaned.toString();
      router.replace(nextQuery ? `/app/message?${nextQuery}` : '/app/message');
    } catch (error) {
      console.warn('Unable to normalize message query params', error);
    }
  }, [prefetchedPpd, router, searchParams, chatList]);

  // Listen for typing events from the other user for current chat
  // Listen for typing events (direct chat: 'typing'; group chat: 'groupChatTyping' per GROUP_CHAT_API)
  useEffect(() => {
    if (!Messagesocket) return;
    const handleTyping = (payload: any) => {
      const data = Array.isArray(payload) ? payload[1] : payload;
      const status = data?.status;
      if (data?.success && status) {
        if (status === 'typing') {
          setIsOtherTyping(true);
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
          typingTimerRef.current = setTimeout(() => setIsOtherTyping(false), 3000);
        } else if (status === 'stopTyping') {
          setIsOtherTyping(false);
          if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        }
      }
    };
    const handleGroupChatTyping = (payload: any) => {
      const { status, data: payloadData } = payload || {};
      const currentGroupId = selectedUser?.groupChatId || selectedUser?.id;
      if (payloadData?.groupId !== currentGroupId) return;
      if (status === 'typing') {
        setIsOtherTyping(true);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
        typingTimerRef.current = setTimeout(() => setIsOtherTyping(false), 3000);
      } else if (status === 'stopTyping') {
        setIsOtherTyping(false);
        if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      }
    };
    Messagesocket.on('typing', handleTyping);
    Messagesocket.on('groupChatTyping', handleGroupChatTyping);
    return () => {
      try {
        Messagesocket.off('typing', handleTyping);
        Messagesocket.off('groupChatTyping', handleGroupChatTyping);
      } catch {}
    };
  }, [Messagesocket, selectedUser?.id, selectedUser?.groupChatId]);

  // Initialize socket event handler for message status
  useEffect(() => {
    if (Messagesocket) {
      socketEventHandler.setSocket(Messagesocket);
    }
    return () => {
      socketEventHandler.cleanup(Messagesocket);
    };
  }, [Messagesocket]);

  // Handle message status updates from backend
  useEffect(() => {
    const handleMessageStatusUpdate = (event: CustomEvent) => {
      const { messageId, status, readBy } = event.detail;
      
      // Update the specific message in the list
      setMessageList((prevMessages: any) => 
        prevMessages.map((message: any) => 
          message.id === messageId 
            ? { 
                ...message, 
                status: {
                  status: status,
                  timestamp: new Date().toISOString(),
                  readBy: readBy
                }
              }
            : message
        )
      );
    };

    window.addEventListener('messageStatusUpdate', handleMessageStatusUpdate as EventListener);

    return () => {
      window.removeEventListener('messageStatusUpdate', handleMessageStatusUpdate as EventListener);
    };
  }, []);

  // Listen for delivered/read status events from socket (handles array payloads and batches)
  useEffect(() => {
    if (!Messagesocket) return;

    const extractBatch = (incoming: any): { ids: Set<string>; chatId?: string } => {
      let payload = incoming;
      if (Array.isArray(incoming)) {
        payload = incoming[1] ?? incoming[0];
      }
      const ids = new Set<string>();
      let chatId: string | undefined;
      if (payload?.data && Array.isArray(payload.data)) {
        payload.data.forEach((item: any) => {
          // Prefer 'id' from server items; fallback to '_id' if present
          const messageId = item?.id || item?._id;
          if (messageId) ids.add(messageId);
          if (!chatId && item?.chatId) chatId = item.chatId;
        });
      } else if (payload?.messageId || payload?.id) {
        ids.add(payload?.messageId || payload?.id);
        chatId = payload.chatId;
      }
      return { ids, chatId };
    };

    const handleDelivered = (incoming: any) => {
      const { ids, chatId } = extractBatch(incoming);
      if (ids.size === 0) return;
      // If chatId provided, ensure it matches current chat
      if (chatId && selectedUser?.id && chatId !== selectedUser.id) return;
      setMessageList((prev: any[]) =>
        prev.map((m: any) =>
          ids.has(m.id)
            ? {
                ...m,
                status: {
                  ...(m.status || {}),
                  status: 'delivered',
                  timestamp: new Date().toISOString(),
                },
              }
            : m
        )
      );
    };

    const handleRead = (incoming: any) => {
      const { ids, chatId } = extractBatch(incoming);
      if (ids.size === 0) return;
      if (chatId && selectedUser?.id && chatId !== selectedUser.id) return;
      setMessageList((prev: any[]) =>
        prev.map((m: any) =>
          ids.has(m.id)
            ? {
                ...m,
                status: {
                  ...(m.status || {}),
                  status: 'read',
                  timestamp: new Date().toISOString(),
                },
              }
            : m
        )
      );
    };

    Messagesocket.on('User_Online_Message_Delivered', handleDelivered);
    Messagesocket.on('User_Online_Message_Read', handleRead);

    // Handle User_Online and User_Offline events to update user status
    const handleUserStatus = (eventData: any) => {      
      // Extract data from the new payload structure
      const statusData = eventData?.success && eventData?.data ? eventData.data : eventData;
      const { chatId, isOnline, lastSeen } = statusData || {};
      
      if (chatId) {
        setChatList((prev: any[]) =>
          prev.map((chat) => {
            if (chat.id === chatId) {
              return {
                ...chat,
                receiverUser: {
                  ...chat.receiverUser,
                  isOnline: isOnline !== undefined ? isOnline : false,
                  lastSeen: lastSeen || chat.receiverUser?.lastSeen
                }
              };
            }
            return chat;
          })
        );

        // Update selectedUser if it matches the chatId
        if (selectedUser?.id === chatId) {
          setSelectedUser((prev: any) => ({
            ...prev,
            receiverUser: {
              ...prev.receiverUser,
              isOnline: isOnline !== undefined ? isOnline : false,
              lastSeen: lastSeen || prev.receiverUser?.lastSeen
            }
          }));
        }
      }
    };

    Messagesocket.on('User_Online', handleUserStatus);
    Messagesocket.on('User_Offline', handleUserStatus);

    return () => {
      Messagesocket.off('User_Online_Message_Delivered', handleDelivered);
      Messagesocket.off('User_Online_Message_Read', handleRead);
      Messagesocket.off('User_Online', handleUserStatus);
      Messagesocket.off('User_Offline', handleUserStatus);
    };
  }, [Messagesocket, selectedUser?.id]);
  // Scroll to the bottom of the chat container ONLY when selectedUser changes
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
        name: selectedUser?.receiverUser?.fullName || 'N/A',
        index: activeChatIndex,
      });
    }
  }, [selectedUser, activeChatIndex]);

  const selectChat = async (user: any, index: number) => {
    // Check if this is a group chat
    const isGroupmain = user.groupChatId || user.isGroupChat;
    
    // Only reset online count for non-group chats
    // For group chats, the socket will update the count after joining
    if (!isGroupmain) {
      setGroupChatOnlineCount(0);
    }
    setSelectedUser(user);
    setActiveChatIndex(index);
    setIsChatOpen(true);
    setmesssageLoading(true);
    
    // Check if this is a group chat
    const isGroup = user.groupChatId || user.isGroupChat;
    
    if (isGroup) {
      // Fetch real messages for group chat
      const groupChatId = user.groupChatId || user.id;
      try {
        const messages = await getGroupMessages(groupChatId);
        console.log("🚀 ~ Message ~ group message list (raw):", messages);
        const transformedMessages = messages
          .map((msg: any) => transformMessageData(msg))
          .sort((a: any, b: any) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
        setMessageList(transformedMessages);
        setmesssageLoading(false);
      } catch (error) {
        console.error('Failed to fetch group messages:', error);
        setMessageList([]);
        setmesssageLoading(false);
      }
    }
  };

  // Listen Socket on Chat List event Data
  useEffect(() => {
    let successHandler: ((response: any) => void) | undefined;
    let errorHandler: ((error: any) => void) | undefined;

    const mDetails = localStorage.getItem('mDetails');
    if (mDetails) {
      const parsedDetails = JSON.parse(mDetails);
      const { buyerId, sellerId, ppdId, transxId, image, name } = parsedDetails;

      const findUser = (item: any) =>
        (buyerId && item.buyerId === buyerId) ||
        (sellerId && item.sellerId === sellerId) ||
        (ppdId && item.ppdId === ppdId) ||
        (transxId && item.transxId === transxId);

      const existingUser = chatList.find(findUser);

      if (existingUser && !loading) {
        setmesssageLoading(true);
        selectChat(existingUser, chatList.findIndex(findUser));
        localStorage.removeItem('mDetails');
      } else {
        // Add new user and set pendingMDetails
        const newUser = {
          id: '',
          buyerId: buyerId || null,
          sellerId: sellerId || null,
          ppdId: ppdId || null,
          transxId: transxId || null,
          updatedAt: '',
          chatMessageId: '',
          receiverUser: { image, fullName: name },
          muted: { buyer: false, seller: false, ppd: false, transx: false },
          lastMessage: {},
          unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 },
        };
        setChatList([newUser, ...chatList]);
        setSelectedUser(newUser);
        setActiveChatIndex(0);
        setIsChatOpen(true);
        setmesssageLoading(false);
      }
    }
    // Don't auto-select any chat - let user click to open
    // else if (!prefetchedSeller && !selectedUser && chatList.length > 0) {
    //   // Avoid auto-selecting first chat if productDetails or mDetails redirect is pending
    //   const hasRedirectData = !!localStorage.getItem('productDetails') || !!localStorage.getItem('mDetails');
    //   if (!hasRedirectData) {
    //     setmesssageLoading(true);
    //     selectChat(chatList[0], 0);
    //   }
    // }

    if (prefetchedSeller && !loading) {
      const existingIndex = chatList.findIndex(
        (chat: any) => chat?.sellerId === prefetchedSeller.sellerId
      );

      if (existingIndex !== -1) {
        setSelectedUser(chatList[existingIndex]);
        setActiveChatIndex(existingIndex);
        prefetchChatAttemptedRef.current = true;
      } else if (!prefetchChatAttemptedRef.current) {
        const buyerId = Cookies.get('userId');
        if (buyerId) {
          prefetchChatAttemptedRef.current = true;
          const payload: Record<string, any> = {
            buyerId,
            sellerId: prefetchedSeller.sellerId,
          };

          successHandler = (response: any) => {
            if (response?.success && response?.data) {
              const enrichedChat = {
                ...response.data,
                sellerId:
                  response.data?.sellerId ?? prefetchedSeller.sellerId,
                receiverUser: response.data?.receiverUser ?? {
                  fullName: prefetchedSeller.businessName || 'Supplier',
                },
              };
              setChatList((prev: any[]) => {
                const exists = prev.some((chat) => chat.id === enrichedChat.id);
                return exists ? prev : [enrichedChat, ...prev];
              });
              setSelectedUser(enrichedChat);
              setActiveChatIndex(0);
              setIsChatOpen(true);
              setmesssageLoading(true);
            }
            if (successHandler) {
              Messagesocket.off(
                SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
                successHandler
              );
            }
            if (errorHandler) {
              Messagesocket.off(
                SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
                errorHandler
              );
            }
          };

          errorHandler = (error: any) => {
            console.error('Failed to create chat with supplier', error);
            prefetchChatAttemptedRef.current = false;
            if (successHandler) {
              Messagesocket.off(
                SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
                successHandler
              );
            }
            if (errorHandler) {
              Messagesocket.off(
                SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
                errorHandler
              );
            }
          };

          Messagesocket.on(
            SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
            successHandler
          );
          Messagesocket.on(
            SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
            errorHandler
          );
          Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, payload);
        }
      }
    }

    return () => {
      if (successHandler) {
        Messagesocket.off(
          SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
          successHandler
        );
      }
      if (errorHandler) {
        Messagesocket.off(
          SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
          errorHandler
        );
      }
    };
  }, [chatList, loading, prefetchedSeller, selectedUser]);

  // Handle product details from localStorage (similar to mDetails)
  useEffect(() => {
    const productDetails = localStorage.getItem('productDetails');
    if (productDetails) {
      try {
        const parsedProductDetails = JSON.parse(productDetails);
        const { productId, productName, productPrice, productMinQuantity, productImage, sellerId, sellerName, sellerImage, timestamp } = parsedProductDetails;
        
        // Check if data is fresh (within last 5 minutes)
        const isDataFresh = timestamp && (Date.now() - timestamp) < 5 * 60 * 1000;
        
        if (isDataFresh && productId && productName && productPrice && productMinQuantity) {
          setTaggedProduct({
            productId,
            productName,
            productPrice,
            productMinQuantity,
            productImage,
            sellerId,
            sellerName,
            sellerImage
          });

          // If sellerId is provided, try to find and select the seller chat
          if (sellerId) {
            const findSeller = (item: any) =>
              item.sellerId === sellerId ||
              item.ppdId === sellerId ||
              item.transxId === sellerId;

            const existingSeller = chatList.find(findSeller);

            if (existingSeller && !loading) {
              setmesssageLoading(true);
              selectChat(existingSeller, chatList.findIndex(findSeller));
            } else if (!existingSeller && !loading) {
              // No existing chat with this seller: create chat immediately via socket
              setmesssageLoading(true);
              setIsCreatingChat(true);
              setUserName({ name: sellerName || 'Seller', index: 0 });

              const CreateChatBody = {
                buyerId: Cookies.get('userId'),
                sellerId: sellerId,
              };

              const successHandler = (data: any) => {                
                if (data?.success && data?.data) {
                  const createdChat = data.data;
                  const enrichedChat = {
                    ...createdChat,
                    id: createdChat.id,
                    buyerId: Cookies.get('userId'),
                    sellerId: sellerId,
                    receiverUser: {
                      ...createdChat.receiverUser,
                      fullName: sellerName || createdChat.receiverUser?.fullName || 'Seller',
                      image: sellerImage || createdChat.receiverUser?.image || ''
                    },
                    muted: { buyer: false, seller: false, ppd: false, transx: false },
                    lastMessage: {},
                    unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 }
                  };

                  setChatList((prev: any[]) => {
                    const exists = prev.some((chat) => chat.id === enrichedChat.id);
                    return exists ? prev : [enrichedChat, ...prev];
                  });
                  setSelectedUser(enrichedChat);
                  setActiveChatIndex(0);
                  setIsChatOpen(true);
                  setMessageList([]);
                  toast.success(`Chat started with ${sellerName || 'Seller'}`);
                }
                setIsCreatingChat(false);
                Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
                Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
              };

              const errorHandler = (err: any) => {
                console.error('[productDetails] Failed to create chat:', err);
                toast.error(err?.message || 'Failed to create chat');
                setmesssageLoading(false);
                setIsCreatingChat(false);
                Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
                Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
              };
              Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
              Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
              Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
            }
          }
        } else if (!isDataFresh) {
          // Clear stale data
          localStorage.removeItem('productDetails');
        }
      } catch (error) {
        console.error('Error parsing product details:', error);
        localStorage.removeItem('productDetails');
      }
    }
  }, [chatList, loading]);

  // Handle message user data from order details page
  useEffect(() => {
    // Prefer mDetails flow when both keys exist to avoid duplicate temp chats.
    const mDetails = localStorage.getItem('mDetails');
    if (mDetails) return;

    const messageUserData = localStorage.getItem('messageUserData');
    if (messageUserData) {
      try {
        const parsedMessageUserData = JSON.parse(messageUserData);
        const { userType, userId, userName, userImage, userInfo } = parsedMessageUserData;
        
        if (userId && userName && userType) {
          const findUser = (item: any) => {
            if (userType === 'seller') {
              return item.sellerId === userId;
            } else if (userType === 'ppd') {
              return item.ppdId === userId;
            } else if (userType === 'transx') {
              return item.transxId === userId;
            }
            return false;
          };
          
          const existingUser = chatList.find(findUser);
          
          if (existingUser && !loading) {
            // Select existing chat
            setmesssageLoading(true);
            selectChat(existingUser, chatList.findIndex(findUser));
            localStorage.removeItem('messageUserData');
          } else {
            // Create new chat
            const newUser = {
              id: '',
              buyerId: Cookies.get('userId'),
              ...(userType === 'seller' && { sellerId: userId }),
              ...(userType === 'ppd' && { ppdId: userId }),
              ...(userType === 'transx' && { transxId: userId }),
              receiverUser: { 
                fullName: userName || 'User', 
                image: userImage || ''
              },
              updatedAt: '',
              chatMessageId: '',
              status: 'offline',
              lastMessage: {},
              unreadCount: { buyer: 0, seller: 0, ppd: 0, transx: 0 },
              muted: { buyer: false, seller: false, ppd: false, transx: false }
            };
            
            const updatedChatList = [newUser, ...chatList];
            setChatList(updatedChatList);
            setSelectedUser(newUser);
            setActiveChatIndex(0);
            setIsChatOpen(true);
            setmesssageLoading(false); // Don't show loading for new chat
            setMessageList([]);
            setUserName({ name: userName || 'User', index: 0 });
            localStorage.removeItem('messageUserData');
          }
        }
      } catch (error) {
        console.error('Error parsing message user data:', error);
        localStorage.removeItem('messageUserData');
      }
    }
  }, [chatList, loading]);

  // Update selectedUser when chatList changes and we have a matching chat
  useEffect(() => {
    if (selectedUser && chatList.length > 0) {
      // Do not overwrite selected group chat from direct chat list sync.
      const selectedIsGroup =
        !!selectedUser.groupChatId ||
        !!selectedUser.isGroupChat;
      if (selectedIsGroup) {
        return;
      }

      // If it's a new chat with no id, ensure loader is not shown indefinitely
      if (selectedUser.id === '') {
        setmesssageLoading(false);
      }
      // Find the chat that matches our selected user (by user IDs)
      const matchingChat = chatList.find((chat: any) => {
        if (selectedUser.sellerId && chat.sellerId === selectedUser.sellerId) return true;
        if (selectedUser.ppdId && chat.ppdId === selectedUser.ppdId) return true;
        if (selectedUser.transxId && chat.transxId === selectedUser.transxId) return true;
        return false;
      });

      if (matchingChat && matchingChat.id !== '') {
        // Update selectedUser with the real chat data
        const wasTemp = selectedUser.id === '';
        setSelectedUser(matchingChat);
        const chatIndex = chatList.findIndex((chat: any) => chat.id === matchingChat.id);
        setActiveChatIndex(chatIndex);
        setmesssageLoading(false); // Stop loading when real chat is found
        // Joining is centralized in a separate effect
        // Show success message ONLY when we upgraded a temp chat to a real chat
        if (wasTemp) {
          toast.success('Chat created successfully!');
        }
      }
    }
  }, [chatList, selectedUser]);

  // Leave group room when navigating away (per GROUP_CHAT_API: groupChat:leave)
  const leaveGroupRoomRef = useRef<string | null>(null);

  // Join group exactly once when selectedUser becomes a real chat with id
  // Per GROUP_CHAT_API: use groupChat:join for group chats, JOIN_GROUP for direct
  useEffect(() => {
    if (!selectedUser?.id || !Messagesocket) return;
    if (selectedUserIdRef.current === selectedUser.id) return;
    selectedUserIdRef.current = selectedUser.id;

    const isGroup = selectedUser.groupChatId || selectedUser.isGroupChat;
    const groupId = selectedUser.groupChatId || selectedUser.id;

    if (isGroup) {
      leaveGroupRoomRef.current = groupId;
      Messagesocket.emit('groupChat:join', { groupId });
      // Ask server to send current presence for this group
      try {
        Messagesocket.emit('groupChat:presence', { groupId });
      } catch {}
      joinTimeoutRef.current = setTimeout(() => {
        setmesssageLoading(false);
        joinTimeoutRef.current = null;
      }, 2000);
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

  // When user clicks on particular chat
  const handleUserClick = (user: any, index: number) => {
    // Reset for next group chat
    if (selectedUser && (selectedUser.groupChatId || selectedUser.isGroupChat)) {
      selectedUserIdRef.current = null;
    }
    setmesssageLoading(true);
    setUserName({ name: user?.receiverUser?.fullName, index });
    selectChat(user, index);
    setMentionedPoList([]);
    setMentionedRfqList([]);
    // Draft text clears automatically: ChatBox remounts when selectedUser changes.
  };

  // Handle back button click - return to chat list
  const handleBackToList = () => {
    const isGroupSelection = !!selectedUser && (
      selectedUser.groupChatId ||
      selectedUser.isGroupChat
    );
    // Per GROUP_CHAT_API: emit groupChat:leave when leaving group chat
    if (Messagesocket && isGroupSelection) {
      const groupId = selectedUser.groupChatId || selectedUser.id;
      Messagesocket.emit('groupChat:leave', { groupId });
      leaveGroupRoomRef.current = null;
    }
    const shouldRefreshGroups = activeTab === 'groups' && isGroupSelection;
    const shouldRefreshDirectChats = activeTab === 'direct' && !!selectedUser && !isGroupSelection;
    // Reset selectedUserIdRef to allow fresh join when selecting new group
    selectedUserIdRef.current = null;
    setSelectedUser(null);
    setIsChatOpen(false);
    setActiveChatIndex(0);
    if (shouldRefreshGroups) {
      fetchGroupsTabData();
    }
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
    //  setmesssageLoading(true)
    const handleUserMessage = (data: any) => {
      const updatedList = [...(data?.items || [])]?.sort(
        (a: any, b: any) =>
          new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()
      );

      // Add status from backend data and handle reply messages
      const messagesWithStatus = updatedList.map((message: any) => ({
        ...message,
        status: createMessageStatus(message),
        replyMessageId: message.replyMessageId || null,
      }));

      setMessageList(messagesWithStatus || []);

      // Sync block state from the userMessages response.
      // Prefer the `blocked` object (more reliable) over the `isBlockedByMe` flag.
      const derivedIsBlockedByMe = data?.blocked
        ? !!data.blocked.buyer
        : data?.isBlockedByMe;
      const derivedIsBlockedByOther = data?.blocked
        ? !!(data.blocked.seller || data.blocked.ppd || data.blocked.transx)
        : data?.isBlockedByOther;
      if (derivedIsBlockedByMe !== undefined) {
        setSelectedUser((prev: Record<string, unknown> | null) =>
          prev
            ? { ...prev, isBlockedByMe: !!derivedIsBlockedByMe, isBlockedByOther: !!derivedIsBlockedByOther }
            : prev
        );
      }

      setmesssageLoading(false);
      if (joinTimeoutRef.current) {
        clearTimeout(joinTimeoutRef.current);
        joinTimeoutRef.current = null;
      }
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
      const clearBuyerUnread = (chats: any[]) =>
        chats.map((chat) =>
          chat.id === Id
            ? {
                ...chat,
                unreadCount: {
                  ...chat.unreadCount,
                  buyer: 0,
                },
              }
            : chat
        );
      setChatList((prev: any[]) => clearBuyerUnread(prev));
      setDirectChats((prev: any[]) => clearBuyerUnread(prev));
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, {
        chatId: Id,
      });
      if (joinTimeoutRef.current) {
        clearTimeout(joinTimeoutRef.current);
      }
      // Fallback: stop message loader if server doesn't respond in time
      joinTimeoutRef.current = setTimeout(() => {
        setmesssageLoading(false);
        joinTimeoutRef.current = null;
      }, 2000);
    } catch (err: any) {
      console.log(err.message);
    }
  };

  // Clear Chat Socket emit
  const clearChatHandler = async () => {
    try {
      // Use group chat API for group chats
      if (isGroupChat && selectedUser?.groupChatId) {
        const groupChatId = selectedUser.groupChatId || selectedUser.id;
        const success = await clearGroupChat(groupChatId);
        
        if (success) {
          setMessageList([]);
          setReplyToMessage(null);
          toast.success('Chat cleared successfully');
        }
        return;
      }

      // Use socket for direct chats
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CLEAR_CHAT, {
        chatId: selectedUser?.id,
      });
      setmesssageLoading(true);
      setReplyToMessage(null); // Clear reply when clearing chat
      const clearChatMessageHandler = (data: any) => {
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, clearChatMessageHandler);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, clearChatErrorHandler);
        if (!isMountedRef.current) return;
        const updatedList = [...(data?.items || [])]?.sort(
          (a: any, b: any) =>
            new Date(a?.createdAt).getTime() - new Date(b?.createdAt).getTime()
        );
        setMessageList(updatedList || []);
        setmesssageLoading(false);
      };
      const clearChatErrorHandler = (response: any) => {
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, clearChatMessageHandler);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, clearChatErrorHandler);
        if (!isMountedRef.current) return;
        handleMessageResponse(response);
        setmesssageLoading(false);
      };
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, clearChatMessageHandler);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, clearChatErrorHandler);
    } catch (err: any) {
      console.log('Error:', err.message);
    }
  };

  // Reply functionality
  const handleReply = (message: any) => {
    // The buyer's own messages show "You" in the reply preview (WhatsApp-style);
    // otherwise fall back to the counterpart's / sender's name.
    const senderName =
      message?.sender === 'buyer'
        ? 'You'
        : message?.senderName || selectedUser?.receiverUser?.fullName || userName?.name || 'User';
    const messageWithSenderName = {
      ...message,
      senderName,
    };
    setReplyToMessage(messageWithSenderName);
    // Scroll to chat input
    setTimeout(() => {
      const chatInput = document.querySelector('.chat-textbox') as HTMLInputElement;
      if (chatInput) {
        chatInput.focus();
      }
    }, 100);
  };

  const handleClearReply = () => {
    setReplyToMessage(null);
  };

  // New Chat Handlers
  const handleNewChat = () => {
    setShowRFQOrdersModal(true);
  };

  const handleRFQOrdersSelect = (item: any) => {
    if (item.type === 'rfq' && item.data.userType) {
      // For RFQ with known user type, create/select chat directly
      handleRFQWithUserType(item.data);
    } else if (item.type === 'order' && item.data.userType) {
      // For orders with known user type, create/select chat directly
      handleOrderWithUserType(item.data);
    } else if (item.type === 'orders') {
      // For orders without user type, show user selection
      setSelectedRFQPO(item);
      setPreSelectedUserType(undefined); // No pre-selection for orders
      setShowRFQOrdersModal(false);
      setShowUserTypeModal(true);
    } else {
      // For RFQ without user type, show user selection
      setSelectedRFQPO(item);
      setPreSelectedUserType(undefined);
      setShowRFQOrdersModal(false);
      setShowUserTypeModal(true);
    }
  };

  const handleRFQWithUserType = (rfqData: any) => {
    const { userType, userId, userName, userImage, userInfo, id: rfqId, productName } = rfqData;

    // Create chat user object based on user type
    const chatUser: any = {
      id: '',
      buyerId: Cookies.get('userId'),
      receiverUser: {
        fullName: userName || 'User',
        image: userImage || ''
      }
    };

    // Set the appropriate user ID based on type using userInfo
    if (userType === 'seller' && userInfo?.sellerId) {
      chatUser.sellerId = userInfo.sellerId;
    } else if (userType === 'ppd' && userInfo?.ppdId) {
      chatUser.ppdId = userInfo.ppdId;
    } else if (userType === 'transx' && userInfo?.transxId) {
      chatUser.transxId = userInfo.transxId;
    }

    // Create chat immediately via socket
    const createNewChat = () => {
      return new Promise<any>((resolve, reject) => {
        const CreateChatBody = {
          buyerId: Cookies.get('userId'),
          ...(userType === 'seller' && userInfo?.sellerId && { sellerId: userInfo.sellerId }),
          ...(userType === 'ppd' && userInfo?.ppdId && { ppdId: userInfo.ppdId }),
          ...(userType === 'transx' && userInfo?.transxId && { transxId: userInfo.transxId }),
        };

        const successHandler = (data: any) => {
          if (data?.success && data?.data) {
            resolve(data.data);
          } else {
            reject(new Error(data?.message || 'Failed to create chat'));
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
        };

        const errorHandler = (err: any) => {
          console.error('[createNewChat] Received error response:', err);
          reject(new Error(err?.message || 'Failed to create chat'));
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        };

        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
      });
    };

    // Show loading state
    setmesssageLoading(true);
    setShowRFQOrdersModal(false);
    setUserName({ name: userName || 'User', index: 0 });

    // Create chat via socket and open it
    createNewChat()
      .then((createdChat) => {
        // Enrich the created chat with user info
        const enrichedChat = {
          ...createdChat,
          ...chatUser,
          id: createdChat.id,
          receiverUser: {
            ...createdChat.receiverUser,
            fullName: userName || createdChat.receiverUser?.fullName || 'User',
            image: userImage || createdChat.receiverUser?.image || ''
          }
        };

        // Add to chat list and select it
        setChatList((prev: any[]) => {
          const exists = prev.some((chat) => chat.id === enrichedChat.id);
          return exists ? prev : [enrichedChat, ...prev];
        });
        setSelectedUser(enrichedChat);
        setActiveChatIndex(0);
        setIsChatOpen(true);
        setMessageList([]);
        toast.success(`Chat started with ${userName || 'user'}`);
      })
      .catch((error) => {
        console.error('Failed to create chat:', error);
        toast.error(error.message || 'Failed to create chat');
        setmesssageLoading(false);
      });
  };

  const handleOrderWithUserType = (orderData: any) => {
    const { userType, userId, userName, userImage, userInfo, id: orderId } = orderData;

    // Create chat user object based on user type
    const chatUser: any = {
      id: '',
      buyerId: Cookies.get('userId'),
      receiverUser: {
        fullName: userName || 'User',
        image: userImage || ''
      }
    };

    // Set the appropriate user ID based on type using userInfo
    if (userType === 'seller' && userInfo?.sellerId) {
      chatUser.sellerId = userInfo.sellerId;
    } else if (userType === 'ppd' && userInfo?.ppdId) {
      chatUser.ppdId = userInfo.ppdId;
    } else if (userType === 'transx' && userInfo?.transxId) {
      chatUser.transxId = userInfo.transxId;
    }

    // Create chat immediately via socket
    const createNewChat = () => {
      return new Promise<any>((resolve, reject) => {
        const CreateChatBody = {
          buyerId: Cookies.get('userId'),
          ...(userType === 'seller' && userInfo?.sellerId && { sellerId: userInfo.sellerId }),
          ...(userType === 'ppd' && userInfo?.ppdId && { ppdId: userInfo.ppdId }),
          ...(userType === 'transx' && userInfo?.transxId && { transxId: userInfo.transxId }),
        };

        const successHandler = (data: any) => {
          if (data?.success && data?.data) {
            resolve(data.data);
          } else {
            reject(new Error(data?.message || 'Failed to create chat'));
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
        };

        const errorHandler = (err: any) => {
          console.error('[createNewChat] Received error response:', err);
          reject(new Error(err?.message || 'Failed to create chat'));
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        };

        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, successHandler);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, errorHandler);
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
      });
    };

    // Show loading state
    setmesssageLoading(true);
    setShowRFQOrdersModal(false);
    setUserName({ name: userName || 'User', index: 0 });

    // Create chat via socket and open it
    createNewChat()
      .then((createdChat) => {
        // Enrich the created chat with user info
        const enrichedChat = {
          ...createdChat,
          ...chatUser,
          id: createdChat.id,
          receiverUser: {
            ...createdChat.receiverUser,
            fullName: userName || createdChat.receiverUser?.fullName || 'User',
            image: userImage || createdChat.receiverUser?.image || ''
          }
        };

        // Add to chat list and select it
        setChatList((prev: any[]) => {
          const exists = prev.some((chat) => chat.id === enrichedChat.id);
          return exists ? prev : [enrichedChat, ...prev];
        });
        setSelectedUser(enrichedChat);
        setActiveChatIndex(0);
        setIsChatOpen(true);
        setMessageList([]);
        toast.success(`Chat started with ${userName || 'user'}`);
      })
      .catch((error) => {
        console.error('Failed to create chat:', error);
        toast.error(error.message || 'Failed to create chat');
        setmesssageLoading(false);
      });
  };

  const handleUserTypeSelect = (userType: any) => {
    // TODO: Implement logic to create new chat with selected RFQ/PO and user type
    // This will involve calling your backend API to create a new conversation
    toast.success(`Starting new chat with ${userType.type} about ${selectedRFQPO.id}`);

    // Close modals
    setShowUserTypeModal(false);
    setSelectedRFQPO(null);
  };

  // Handle chat selection from the order participants modal
  const handleChatSelect = async (userData: any) => {
    try {
      const { userId, userName, userType, userImage, isOnline } = userData;

      if (!userId) {
        toast.error('Missing user information');
        return;
      }

      const currentBuyerId = Cookies.get('userId');

      // Close modal immediately
      handleCloseModals();
      setmesssageLoading(true);

      const userTypeMapping: Record<string, string> = {
        Seller: 'sellerId',
        PPD: 'ppdId',
        GoX: 'transxId',
        seller: 'sellerId',
        ppd: 'ppdId',
        transx: 'transxId',
      };
      const userTypeField = userTypeMapping[userType] || 'sellerId';

      const createdChat = await new Promise<any>((resolve, reject) => {
        const CreateChatBody: any = {
          buyerId: currentBuyerId,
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

      const chatWithName = {
        ...createdChat,
        receiverUser: {
          ...createdChat.receiverUser,
          fullName: userName,
          image: userImage || createdChat.receiverUser?.image,
          isOnline: isOnline !== undefined ? isOnline : createdChat.receiverUser?.isOnline,
        }
      };

      setChatList((prev: any[]) => {
        const exists = prev.some((chat: any) => chat.id === chatWithName.id);
        if (exists) return prev;
        return [chatWithName, ...prev];
      });

      setSelectedUser(chatWithName);
      setActiveChatIndex(0);
      setUserName({ name: userName, index: 0 });
      setIsChatOpen(true);
      setMessageList([]);
      toast.success(`Chat started with ${userName || 'user'}`);
    } catch (error: any) {
      console.error('Failed to create chat:', error);
      toast.error(error.message || 'Failed to create chat');
    } finally {
      setmesssageLoading(false);
    }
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


  // Mute Unmute chat socket emit
  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      // Use group chat API for group chats
      if (isGroupChat && selectedUser?.groupChatId) {
        const groupChatId = selectedUser.groupChatId || selectedUser.id;
        const newMuteStatus = await setMuteStatus(groupChatId, mute);
        
        // Update local state
        setSelectedUser((prev: any) =>
          prev
            ? {
                ...prev,
                muted: {
                  ...prev.muted,
                  buyer: newMuteStatus,
                },
              }
            : prev
        );
        
        // Update groups tab data
        setGroupsTabData((prev: any[]) =>
          prev.map((po: any) => ({
            ...po,
            groups: po.groups?.map((group: any) =>
              group.groupChatId === groupChatId
                ? { ...group, muted: newMuteStatus }
                : group
            ),
          }))
        );
        
        toast.success(newMuteStatus ? 'Group muted' : 'Group unmuted');
        return;
      }

      // Use socket for direct chats
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.MUTE_CHAT, {
        chatId: selectedUser?.id,
        muteSeller: selectedUser?.sellerId ? mute : false,
        mutePPD: selectedUser?.ppdId ? mute : false,
        muteTransx: selectedUser?.transxId ? mute : false,
      });
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
        (response: any) => {
          handleMessageResponse(response);
          // Update local state for mute/unmute instantly
          setChatList((prev: any[]) =>
            prev.map((chat) =>
              chat.id === selectedUser?.id
                ? {
                    ...chat,
                    muted: {
                      ...chat.muted,
                      seller: selectedUser?.sellerId ? mute : chat.muted.seller,
                      ppd: selectedUser?.ppdId ? mute : chat.muted.ppd,
                      transx: selectedUser?.transxId ? mute : chat.muted.transx,
                    },
                  }
                : chat
            )
          );
          setSelectedUser((prev: any) =>
            prev
              ? {
                  ...prev,
                  muted: {
                    ...prev.muted,
                    seller: prev?.sellerId ? mute : prev.muted.seller,
                    ppd: prev?.ppdId ? mute : prev.muted.ppd,
                    transx: prev?.transxId ? mute : prev.muted.transx,
                  },
                }
              : prev
          );

          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
        }
      );
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );
    } catch (err: any) {
      console.log(err.message);
    }
  };

  // Block/Unblock chat socket emit
  const blockUnblockChatHandler = async (block: boolean) => {
    try {
      // `blocked[role]` marks the role that initiated the block. As the buyer,
      // we set our own flag (blockBuyer) so the block is visible to every
      // client, including the Flutter app and the server's isBlockedByMe.
      const payload = {
        chatId: selectedUser?.id,
        blockBuyer: block,
        blockSeller: false,
        blockPPD: false,
        blockTransx: false,
      };
      // One-shot ack listener, removed by reference so pending listeners from
      // other flows (send message, mute, create chat) are left untouched.
      const onBlockAck = (response: any) => {
        if (response?.success) {
          toast.success(response?.message);
          setChatList((prev: any[]) =>
            prev.map((chat) =>
              chat.id === selectedUser?.id
                ? { ...chat, isBlockedByMe: block }
                : chat
            )
          );
          setDirectChats((prev: any[]) =>
            prev.map((chat) =>
              chat.id === selectedUser?.id
                ? { ...chat, isBlockedByMe: block }
                : chat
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

  const createChatHandler = async () => {
    const myBuyerId = Cookies.get('userId');

    return new Promise<string | undefined>((resolve, reject) => {
      const CreateChatBody = {
        buyerId: myBuyerId,
        ...(selectedUser?.ppdId && { ppdId: selectedUser?.ppdId }),
        ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
        ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
      };
      try {
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, (data: any) => {
          if (data?.success) {
            toast.success(data?.message);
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

  // Create Message Socket Emit
  const createMessageHandler = async (Id?: any, text = '') => {
    const CreateMessageBody = {
      chatId: Id ? Id : selectedUser?.id,
      ...(text?.length && {
        content: {
          text,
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
      ...(taggedProduct && {
        productData: {
          productId: taggedProduct.productId,
          productName: taggedProduct.productName,
          productPrice: taggedProduct.productPrice,
          productMinQuantity: taggedProduct.productMinQuantity,
          productImage: taggedProduct.productImage,
          sellerId: taggedProduct.sellerId,
          sellerName: taggedProduct.sellerName,
          sellerImage: taggedProduct.sellerImage
        }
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
      console.log(err.message);
    }
  };
  // Create Message & Create Chat socket emit function call based on chat Id Existence
  // Returns true when the message was accepted/sent so ChatBox can clear its
  // own draft input. `text` is supplied by ChatBox (it owns the draft state).
  const sendMessageHandler = async (text = ''): Promise<boolean> => {
    try {
      // Use group chat API for group chats
      if (isGroupChat && selectedUser?.groupChatId) {

        const groupChatId = selectedUser.groupChatId || selectedUser.id;

        if (!text.trim() && media.length === 0) {
          return false; // Don't send empty messages
        }

        // Stop typing when sending (per GROUP_CHAT_API: groupChat:typing)
        try {
          Messagesocket.emit('groupChat:typing', { groupId: groupChatId, type: 'stopTyping' });
        } catch {}

        const message = await sendGroupMessage(
          groupChatId,
          text,
          media.length > 0 ? media : undefined,
          replyToMessage?._id || replyToMessage?.id,
          mentionedRfqList?.length ? mentionedRfqList.map((r: any) => ({ id: r.id || r, type: r.type || 'RFQ' })) : undefined,
          mentionedPoList?.length ? mentionedPoList.map((p: any) => ({ id: p.id || p, type: p.type || 'PO' })) : undefined
        );

        if (message) {
          // Add message to list optimistically
          const transformedMessage = transformMessageData(message);
          setMessageList((prevMessages: any) => {
            // Check if message already exists
            const exists = prevMessages.some((msg: any) => msg.id === transformedMessage.id);
            if (exists) return prevMessages;
            return [...prevMessages, transformedMessage];
          });
        }

        // Clear input fields
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        setReplyToMessage(null);
        setTaggedProduct(null);
        localStorage.removeItem('productDetails');
        return true;
      }

      // Use socket for direct chats
      let chatId = selectedUser?.id;
      if (!chatId) {
        chatId = await createChatHandler();
      }
      // Stop typing when sending
      try {
        Messagesocket.emit('typing', { chatId: chatId || selectedUser?.id, type: 'stopTyping' });
      } catch {}
      if (chatId?.length) {
        await createMessageHandler(chatId, text);
        // refetch();
        setActiveChatIndex(0);
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        setReplyToMessage(null); // Clear reply after sending
        setTaggedProduct(null); // Clear tagged product after sending
        localStorage.removeItem('productDetails'); // Clear localStorage data
        if (messageId) {
          setMessageId('');
        }
        return true;
      }
      return false;
    } catch {
      console.log('error');
      return false;
    }
  };

  // Emit typing events (per GROUP_CHAT_API: groupChat:typing for groups, 'typing' for direct)
  const emitTyping = (type: 'typing' | 'stopTyping') => {
    if (!Messagesocket || !selectedUser?.id) return;
    try {
      if (isGroupChat) {
        const groupId = selectedUser.groupChatId || selectedUser.id;
        Messagesocket.emit('groupChat:typing', { groupId, type });
      } else {
        Messagesocket.emit('typing', { chatId: selectedUser.id, type });
      }
    } catch {}
  };

  const selectedUserForHeader = selectedUser;

  return (
    <>
      {/* Modals always rendered outside the shell so they work during load */}
      <RFQOrdersSelectionModal
        isOpen={showRFQOrdersModal}
        onClose={handleCloseModals}
        onSelect={handleRFQOrdersSelect}
        onBack={() => {}}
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

      <div className="">
        <div className="row h-100">
          <div className="col-sm-12 col-md-12 h-100">
            <div className="card chat-fixed-height p-0 pe-2" style={{ border: 'none' }}>
              <div className="card-body">
                <div className="container-fluid h-100">

                  {/* ── LOADING SHELL — renders instantly, never a blank page ── */}
                  {loading && (
                    <motion.div
                      className="msg-shell-skeleton"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="msg-shell-sidebar">
                        {/* Search bar + tab ghost */}
                        <div className="msg-shell-header">
                          <div className="msg-shell-search-bar" />
                          <div className="msg-shell-tab-row">
                            <div className="msg-shell-tab msg-shell-tab--wide" />
                            <div className="msg-shell-tab msg-shell-tab--narrow" />
                          </div>
                        </div>
                        {/* Chat row skeletons — top to bottom progressive */}
                        <div className="msg-shell-list">
                          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                            <motion.div
                              key={i}
                              className="chat-skeleton-item"
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.18, delay: i * 0.055, ease: [0.0, 0.0, 0.2, 1] }}
                            >
                              <div className="chat-skeleton-avatar" />
                              <div className="chat-skeleton-lines">
                                <div className="chat-skeleton-line chat-skeleton-line--name" />
                                <div className="chat-skeleton-line chat-skeleton-line--msg" />
                              </div>
                            </motion.div>
                          ))}
                          <div className="chat-dot-loader" style={{ marginTop: 6 }}>
                            <span /><span /><span />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* ── REAL CONTENT ── */}
                  {!loading && (
                  <motion.div
                    className="row h-100"
                    style={{ position: 'relative', overflow: 'hidden' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22, ease: [0.0, 0.0, 0.2, 1] }}
                  >
                    {(chatList?.length > 0 || activeTab === 'groups') ? (
                      <>
                      {/* Chat List - Full Screen when no chat selected */}
                      <AnimatePresence mode="wait" initial={false}>
                      {!selectedUser && !isCreatingChat && (
                        <motion.div
                          key="chat-list-panel"
                          className="chat-listing-page col-12 bg-white chat-fixed-height"
                          style={{ padding: 0 }}
                          initial={{ opacity: 0, x: -18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -18 }}
                          transition={{ duration: 0.22, ease: [0.0, 0.0, 0.2, 1] }}
                        >
                          {/* Chat Sidebar Search */}
                          <ChatSidebarSearch
                            chatList={chatList}
                            setSearchChatList={setSearchChatList}
                            setSearchChat={setSearchChat}
                            groupSearch={groupSearch}
                            setGroupSearch={setGroupSearch}
                            onNewChat={handleNewChat}
                            activeTab={activeTab}
                            onTabChange={setActiveTab}
                            onDirectSearch={(query) => {
                              fetchDirectChatsFromAPI(1, query);
                            }}
                            directChatsUnread={unreadMessageCount}
                            groupsUnread={groupsUnread}
                          />
                          {/* Chat side bar */}
                          {activeTab === 'direct' ? (
                            <div key="direct-chats-list" className="direct-chats-list">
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
                                  <CustomPagination
                                    totalItems={directChatsTotal}
                                    currentPage={directChatsCurrentPage}
                                    pageSize={10}
                                    onPageChange={(page) => fetchDirectChatsFromAPI(page + 1, searchChat)}
                                  />
                                </div>
                              )}
                            </div>
                          ) : (
                            <div key="groups-list" className="groups-list">
                              <GroupsSidebar
                                groupsByPO={filteredGroupsByPO}
                                selectedUser={selectedUser}
                                hoveredUser={hoveredUser}
                                setHoveredUser={setHoveredUser}
                                handleUserClick={handleUserClick}
                                formatDate={formatDate}
                                loading={loadingGroups}
                              />
                            </div>
                          )}
                        </motion.div>
                      )}

                      {/* Chat Conversation - Full Screen when chat selected */}
                      {(selectedUser || isCreatingChat) && (
                        <motion.div
                          key="chat-conversation-panel"
                          className={`col-12 chat chat-fixed-height user-chat${isGroupChat ? ' has-order-banner' : ''}`}
                          initial={{ opacity: 0, x: 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 18 }}
                          transition={{ duration: 0.22, ease: [0.0, 0.0, 0.2, 1] }}
                        >
                          {isCreatingChat ? (
                            <div className="d-flex align-items-center justify-content-center h-100">
                              <div className="text-center">
                                <div className="spinner-border text-primary mb-2" role="status">
                                  <span className="visually-hidden">Loading...</span>
                                </div>
                                <p className="text-muted mb-0">Opening chat...</p>
                              </div>
                            </div>
                          ) : (
                            <div
                              key={selectedUser?.groupChatId || selectedUser?.id || 'chat'}
                              className="chat-conversation-enter"
                            >
                          {/* Main Chat Header*/}
                          <ChatHeader
                            selectedUser={selectedUserForHeader}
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
                            onGroupDetailsOpen={() => setIsGroupDetailsOpen(true)}
                            groupChatOnlineCount={groupChatOnlineCount}
                          />
                          {/* Sticky Order Status Banner for Group Chats */}
                          {isGroupChat && (
                            <OrderStatusBanner
                              orderStatus={groupOrderStatus?.orderStatus || selectedUser?.orderStatus || 'Pickup Scheduled'}
                              isGroupChat={isGroupChat}
                            />
                          )}
                          {/* Main Chat Component */}
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                              key={selectedUser?.id || selectedUser?.groupChatId || 'chat'}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.18, ease: [0.0, 0.0, 0.2, 1] }}
                              style={{ display: 'contents' }}
                            >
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
                            isOtherTyping={isOtherTyping}
                            onReply={handleReply}
                            replyToMessage={replyToMessage}
                            taggedProduct={taggedProduct}
                            isGroupChat={isGroupChat}
                            selectedUser={selectedUser}
                          />
                            </motion.div>
                          </AnimatePresence>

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
                              taggedProduct={taggedProduct}
                              onRemoveProduct={() => setTaggedProduct(null)}
                              sendMessageHandler={sendMessageHandler}
                              setOpenMessageOrder={setOpenMessageOrder}
                              setOpenRFD={setOpenRFD}
                              setMedia={setMedia}
                              replyToMessage={replyToMessage}
                              onClearReply={handleClearReply}
                              onTyping={emitTyping}
                              isGroupChat={isGroupChat}
                              orderStatus={selectedUser?.orderStatus}
                              isBlockedByMe={!!selectedUser?.isBlockedByMe}
                              groupParticipants={getGroupParticipants().map((p: GroupParticipant) => ({
                                businessName: p.businessName,
                                role: p.role,
                              }))}
                            />
                            )}
                          </div>
                            </div>
                          )}
                        </motion.div>
                      )}
                      </AnimatePresence>
                      </>
                    ) : (
                      <ChatNotFound onNewChat={handleNewChat} />
                    )}
                  </motion.div>
                  )}

                </div>
              </div>
            </div>
          </div>
        </div>

        {openRFD && (
          <RFDMessageModal
            chatId={selectedUser?.id}
            setMentionedRfqList={setMentionedRfqList}
            mentionedRfqList={mentionedRfqList}
            onClose={() => setOpenRFD(false)}
          />
        )}
        {openMessageOrder && (
          <OrderMessageModal
            mentionedPoList={mentionedPoList}
            setMentionedPoList={setMentionedPoList}
            chatId={selectedUser?.id}
            onClose={() => setOpenMessageOrder(false)}
          />
        )}
      </div>
    </>
  );
};

export default Message;



