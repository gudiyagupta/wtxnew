'use client';
// third party imports
import React, { useEffect, useRef, useState } from 'react';
import { useQuery } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
// static imports
import { Spinner } from '@wtx/shared/ui';
import {
  ChatBox,
  ChatComponent,
  ChatHeader,
  ChatNotFound,
  ChatSidebar,
  ChatSidebarSearch,
  OrderMessageModal,
  RFDMessageModal,
} from 'apps/seller/components';
import {
  Messagesocket,
  MessageSocketListener,
  SOCKET_MESSAGE_EVENTS,
  useMessageSocketHook,
} from 'apps/seller/utils';
// import { RFQOrdersSelectionModal, UserTypeSelectionModal } from 'apps/buyer/components/message/new-chat-modals';
// import { createMessageStatus } from 'apps/buyer/utils/messageStatus';
// import { socketEventHandler } from 'apps/buyer/utils/socketEvents';
// api
import { MENTION_PO, MENTION_RFQ } from '../../../graphql/queries/index';
// css
import './index.css';
import Cookies from 'js-cookie';
import { RFQOrdersSelectionModal, UserTypeSelectionModal } from 'apps/seller/components/message/new-chat-modals';

const Message = () => {
  const router = useRouter();
  const chatContainerRef = useRef<any>(null);
  const messageSender = 'seller';

  const [loading, setloading] = useState<boolean>(true);
  const [messsageLoading, setmesssageLoading] = useState<boolean>(false);
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchMessage, setSearchMessage] = useState<any>('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchChat, setSearchChat] = useState('');
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const [taggedProduct, setTaggedProduct] = useState<any>(null);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState<any>('');
  const [endDate, SetEndDate] = useState('');
  const selectedUserIdRef = useRef<string | null>(null);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const typingTimerRef = useRef<any>(null);
  const [showRFQOrdersModal, setShowRFQOrdersModal] = useState(false);
  const [showUserTypeModal, setShowUserTypeModal] = useState(false);
  const [selectedRFQPO, setSelectedRFQPO] = useState<any>(null);
  const [preSelectedUserType, setPreSelectedUserType] = useState<string | undefined>(undefined);
  const [replyToMessage, setReplyToMessage] = useState<any>(null);
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);

  const mainChatList = searchChat?.length > 0 ? searchChatList : chatList;

  // api - mention PO
  const { data: poData } = useQuery(MENTION_PO, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });

  // api - mention RFQ
  const { data: rfqdata } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });

  useEffect(() => {
    selectedUserIdRef.current = selectedUser?.id || null;
  }, [selectedUser]);

  // Message Socket Initialization
  useMessageSocketHook();

  // socket listener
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
      
      
      // The status field contains 'typing' or 'stopTyping'
      const status = data?.status;
      
      console.log('Status:', status, 'Success:', data?.success);
      
      // If success is true and we have a status
      if (data?.success && status) {
        if (status === 'typing') {
          setIsOtherTyping(true);
          
          // Clear existing timer
          if (typingTimerRef.current) {
            clearTimeout(typingTimerRef.current);
          }
          
          // Auto-hide after 3 seconds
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

  const selectAndJoinChat = (user: any, index: number) => {
    setSelectedUser(user);
    setActiveChatIndex(index);
    setIsChatOpen(true);
    joinGroupHandler(user.id);
  };

  // Listen Socket on Chat List event Data
  useEffect(() => {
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
        selectAndJoinChat(existingUser, chatList.findIndex(findUser));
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
      }
    } else if (!selectedUser && chatList.length > 0) {
      selectAndJoinChat(chatList[0], 0);
    }
  }, [chatList]);

  // When user clicks on particular chat
  const handleUserClick = (user: any, index: number) => {
    setmesssageLoading(true);
    setUserName({ name: user.receiverUser?.fullName, index });
    selectAndJoinChat(user, index);
    setMentionedPoList([]);
    setMentionedRfqList([]);
    setValue('');
  };

  // Handle back button click - return to chat list
  const handleBackToList = () => {
    setSelectedUser(null);
    setIsChatOpen(false);
    setActiveChatIndex(0);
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
      const updatedList = [...(data?.items || [])]
        ?.sort(
          (a: any, b: any) =>
            new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
        )
        .map((message: any) => ({
          ...message,
          // Map messageDeliveryStatus to status for UI
          status: message.messageDeliveryStatus?.toLowerCase() || 'sent',
          // Map replyMessageId to replyMessage for UI
          replyMessage: message.replyMessageId || null,
        }));
      setMessageList(updatedList || []);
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
      setChatList((prev: any[]) =>
        prev.map((chat) =>
          chat.id === Id
            ? {
                ...chat,
                unreadCount: {
                  ...chat.unreadCount,
                  seller: 0,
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

  // Clear Chat Socket emit
  const clearChatHandler = async () => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CLEAR_CHAT, {
        chatId: selectedUser?.id,
      });
      setmesssageLoading(true);
      Messagesocket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, (data: any) => {
        const updatedList = [...(data?.items || [])]
          ?.sort(
            (a: any, b: any) =>
              new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
          )
          .map((message: any) => ({
            ...message,
            // Map messageDeliveryStatus to status for UI
            status: message.messageDeliveryStatus?.toLowerCase() || 'sent',
            // Map replyMessageId to replyMessage for UI
            replyMessage: message.replyMessageId || null,
          }));
        setMessageList(updatedList || []);
        setmesssageLoading(false);
        Messagesocket.off(SOCKET_MESSAGE_EVENTS.USER_MESSAGE);
      });
      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );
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
      // Extract user data based on user type
      const { 
        buyerId, buyerName, buyerImage, 
        ppdId, ppdName, ppdImage,
        transxId, transxName, transxImage,
        fullName, image, userType, rfqData 
      } = userData;
      
      // Determine the actual user ID and name based on user type
      let userId = buyerId || ppdId || transxId;
      let userName = buyerName || ppdName || transxName || fullName || 'User';
      let userImage = buyerImage || ppdImage || transxImage || image || null;
      
      // Validate required fields
      if (!userId) {
        toast.error('Missing user information');
        return;
      }
      
      // Get current Seller user ID
      const currentSellerId = Cookies.get('userId');
      
      // Create chat user object for Seller panel
      const chatUser: any = {
        id: '', // Temporary ID for new chat
        sellerId: currentSellerId,
        receiverUser: {
          fullName: userName,
          image: userImage
        }
      };
      
      // Add the appropriate user ID field
      if (buyerId) {
        chatUser.buyerId = buyerId;
      } else if (ppdId) {
        chatUser.ppdId = ppdId;
      } else if (transxId) {
        chatUser.transxId = transxId;
      }

      // Check if chat already exists
      const existingChat = chatList.find((chat: any) => {
        // Check for buyer chat
        if (buyerId && chat.buyerId === buyerId && chat.sellerId === currentSellerId) {
          return true;
        }
        // Check for PPD chat
        if (ppdId && chat.ppdId === ppdId && chat.sellerId === currentSellerId) {
          return true;
        }
        // Check for transx chat
        if (transxId && chat.transxId === transxId && chat.sellerId === currentSellerId) {
          return true;
        }
        return false;
      });

      if (existingChat) {
        // Select existing chat
        setSelectedUser(existingChat);
        setActiveChatIndex(chatList.indexOf(existingChat));
        setUserName({ name: userName, index: chatList.indexOf(existingChat) });
        setIsChatOpen(true);
        setMessageList([]); // Clear existing messages
        
        // Join the chat group to load messages
        joinGroupHandler(existingChat.id);
        
        // Close modal
        handleCloseModals();
        toast.success(`Chat opened with ${userName}`);
      } else {
        // Create new chat entry locally first
        const newChat = {
          ...chatUser,
          lastMessage: null,
          unreadCount: 0,
          isOnline: false,
          lastSeen: null,
        };
        
        // Set as selected user
        setSelectedUser(newChat);
        setUserName({ name: userName, index: -1 });
        setMessageList([]); // Clear any existing messages
        
        // Close modal
        handleCloseModals();
        
        // Create chat in backend
        const CreateChatBody: any = {
          sellerId: currentSellerId,
        };
        
        // Add the appropriate user ID field to create chat body
        if (buyerId) {
          CreateChatBody.buyerId = buyerId;
        } else if (ppdId) {
          CreateChatBody.ppdId = ppdId;
        } else if (transxId) {
          CreateChatBody.transxId = transxId;
        }
        
        Messagesocket.emit(SOCKET_MESSAGE_EVENTS.CREATE_CHAT, CreateChatBody);
        
        // Listen for chat creation success
        const handleChatCreated = (data: any) => {
          if (data?.success && data?.data?.id) {
            const createdChatId = data.data.id;
            
            // Update the chat with real ID
            const updatedChat = {
              ...newChat,
              id: createdChatId,
              ...data.data
            };
            
            // Add to chat list
            const updatedChatList = [updatedChat, ...chatList];
            setChatList(updatedChatList);
            setSelectedUser(updatedChat);
            setActiveChatIndex(0);
            setUserName({ name: userName, index: 0 });
            
            toast.success(`Chat created with ${userName}`);
            
            // Clean up listeners
            Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleChatCreated);
            Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleChatError);
          }
        };
        
        const handleChatError = (err: any) => {
          toast.error(err?.message || 'Failed to create chat');
          
          // Clean up listeners
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleChatCreated);
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleChatError);
        };
        
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS, handleChatCreated);
        Messagesocket.on(SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR, handleChatError);
      }
      
    } catch (error) {
      console.error('Error handling chat selection:', error);
      toast.error('Failed to open chat');
    }
  };

  // Mute Unmute chat socket emit
  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      Messagesocket.emit(SOCKET_MESSAGE_EVENTS.MUTE_CHAT, {
        chatId: selectedUser?.id,
        muteBuyer: selectedUser?.buyerId ? mute : false,
        mutePpd: selectedUser?.ppdId ? mute : false,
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
                      buyer: selectedUser?.buyerId ? mute : chat.muted.buyer,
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
                    buyer: prev?.buyerId ? mute : prev.muted.buyer,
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

  // Emit typing indicator
  const emitTyping = (type: 'typing' | 'stopTyping') => {
    if (!selectedUser?.id) return;
    
    const typingData = {
      chatId: selectedUser.id,
      type: type,
      senderId: Cookies.get('userId')
    };
    
    Messagesocket.emit(SOCKET_MESSAGE_EVENTS.EMIT_TYPING, typingData);
  };

  // Create chat Socket Emit
  const createChatHandler = async () => {
    const mySellerId = Cookies.get('userId');
    return new Promise<string | undefined>((resolve, reject) => {
      const CreateChatBody = {
        sellerId: mySellerId,
        ...(selectedUser?.ppdId && { ppdId: selectedUser?.ppdId }),
        ...(selectedUser?.buyerId && { buyerId: selectedUser?.buyerId }),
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
  const createMessageHandler = async (Id?: any) => {
    const CreateMessageBody = {
      chatId: Id ? Id : selectedUser?.id,
      ...(value?.length && {
        content: {
          text: value,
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
      ...(replyToMessage?._id && {
        replyMessageId: replyToMessage._id,
      }),
    };

    const tempMessage = {
      sender: messageSender, // Assuming sender is seller, update as needed
      __typename: 'Message',
      content: CreateMessageBody.content || null,
      mentionedRFQs: CreateMessageBody.mentionedRFQs || null,
      mentionedPOs: CreateMessageBody.mentionedPOs || null,
      replyMessage: replyToMessage || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      id: crypto.randomUUID(), // Temporary ID before server response
      chatId: CreateMessageBody.chatId,
      media: CreateMessageBody.media || null,
      status: 'sent', // Initial status
      messageDeliveryStatus: 'SENT',
    };

    try {
      Messagesocket.emit(
        SOCKET_MESSAGE_EVENTS.CREATE_MESSAGE,
        CreateMessageBody
      );

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_ERROR,
        handleMessageResponse
      );

      Messagesocket.on(
        SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS,
        (serverMessage: any) => {
          if (serverMessage?.success && serverMessage?.data) {
            // Replace temp message with actual server message
            setMessageList((prevMessages: any) => {
              const filteredMessages = prevMessages.filter((msg: any) => msg.id !== tempMessage.id);
              return [...filteredMessages, {
                ...serverMessage.data,
                status: serverMessage.data.messageDeliveryStatus?.toLowerCase() || 'sent',
                replyMessage: serverMessage.data.replyMessageId || null,
              }];
            });
          }
          Messagesocket.off(SOCKET_MESSAGE_EVENTS.MESSAGE_SUCCESS);
        }
      );
      
      // Add temp message immediately for optimistic UI
      setMessageList((prevMessages: any) => [...prevMessages, tempMessage]);
    } catch (err: any) {
      console.log(err.message);
    }
  };

  // Create Message & Create Chat socket emit function call based on chat Id Existence
  const sendMessageHandler = async () => {
    try {
      let chatId = selectedUser?.id;
      if (!chatId) {
        chatId = await createChatHandler();
      }
      if (chatId?.length) {
        await createMessageHandler(chatId);
        // refetch();
        setActiveChatIndex(0);
        setValue('');
        setMedia([]);
        setMentionedPoList([]);
        setMentionedRfqList([]);
        setReplyToMessage(null); // Clear reply after sending
        if (messageId) {
          setMessageId('');
        }
      }
    } catch {
      console.log('error');
    }
  };

  return (
    <Spinner show={loading}>
      {!loading && chatList?.length > 0 ? (
        <div className="container-fluid">
          <div className="row h-100">
            <div className="col-sm-12 col-md-12 mt-1 mt-md-5 h-100">
              <div className="card chat-fixed-height p-0 pe-2 chat-card mb-4 mb-md-0" style={{border:'none'}}>
                <div className="card-body">
                  <div className="container-fluid h-100">
                    <div className="row h-100">
                      {/* Chat List - Full Screen when no chat selected */}
                      {!selectedUser && (
                        <div className="col-12 bg-white chat-fixed-height" style={{ padding: 0 }}>
                          {/* Chat Sidebar Search */}
                          <ChatSidebarSearch
                            chatList={chatList}
                            setSearchChatList={setSearchChatList}
                            setSearchChat={setSearchChat}
                            onNewChat={handleNewChat}
                          />
                          {/* Chat side bar */}
                          <ChatSidebar
                            mainChatList={mainChatList}
                            selectedUser={selectedUser}
                            hoveredUser={hoveredUser}
                            setHoveredUser={setHoveredUser}
                            handleUserClick={handleUserClick}
                          />
                        </div>
                      )}

                      {/* Chat Conversation - Full Screen when chat selected */}
                      {selectedUser && (
                        <div className="col-12 chat chat-fixed-height">
                          {/* Main Chat Header*/}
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
                          setIsChatOpen={handleBackToList}
                        />
                        {/* Main Chat Component */}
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
                        />

                          <div>
                            {/* Main Chat Box Bottom */}
                            <ChatBox
                            media={media}
                            mentionedPoList={mentionedPoList}
                            mentionedRfqList={mentionedRfqList}
                            value={value}
                            setValue={setValue}
                            sendMessageHandler={sendMessageHandler}
                            setOpenMessageOrder={setOpenMessageOrder}
                            setOpenRFD={setOpenRFD}
                            setMedia={setMedia}
                            replyToMessage={replyToMessage}
                            setReplyToMessage={setReplyToMessage}
                            selectedUser={selectedUser}
                            emitTyping={emitTyping}
                          />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* mention RFQ */}
            {openRFD && (
              <RFDMessageModal
                data={rfqdata}
                setMentionedRfqList={setMentionedRfqList}
                mentionedRfqList={mentionedRfqList}
                onClose={() => setOpenRFD(false)}
              />
            )}

            {/* mention PO */}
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
    </Spinner>
  );
};

export default Message;
