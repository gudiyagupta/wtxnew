import { decryptAES256CBC, encryptAES256CBC } from './functions';
import {
  SOCKET_EVENTS,
  SOCKET_MESSAGE_EVENTS,
} from '../constants/socket_constant';
import { v4 as uuidv4 } from 'uuid';

export const initializeSocketListeners = (
  socket: any,
  type: any,
  setSecondaryList: React.Dispatch<React.SetStateAction<any[]>>
) => {
  if (!socket) return;
  //  Listen Different events based on DSR Use Cases Like create ,Delete and confirm Order
  const handleNewlyCreate = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList) => [data, ...prevList]);
    }
  };

  const handleAuction = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList: any) =>
        prevList?.map((item: any) => {
          if (item.id === data.orderId) {
            return {
              ...item,
              highestBid: data.bidPrice,
            };
          }
          return item;
        })
      );
    } else {
      setSecondaryList((prevList: any) => {
        // Check if the current list matches the orderId and update
        if (prevList?.id === data.orderId) {
          return {
            ...prevList,
            highestBid: data.bidPrice,
          };
        }
        // If no match, return the previous record as is
        return prevList;
      });
    }
  };

  const handleDelete = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList) =>
        prevList.filter((order) => order?.id !== data?.orderId)
      );
    }
  };
  const handleConfirmOrder = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList: any) =>
        prevList?.map((item: any) => {
          if (item.id === data.orderId) {
            return {
              ...item,
              status: data.status,
            };
          }
          return item;
        })
      );
    } else {
      setSecondaryList((prevList: any) => {
        // Check if the current list matches the orderId and update
        if (prevList?.id === data.orderId) {
          return {
            ...prevList,
            status: data.status,
          };
        }
        // If no match, return the previous record as is
        return prevList;
      });
    }
  };

  // Clear existing listeners
  socket.off(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT, handleNewlyCreate);
  socket.off(SOCKET_EVENTS.AUCTION_EVENT, handleAuction);
  socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.off(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);

  // Attach listeners
  socket.on(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT, handleNewlyCreate);
  socket.on(SOCKET_EVENTS.AUCTION_EVENT, handleAuction);
  socket.on(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.on(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);
  // Order create for Payx

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS.AUCTION_EVENT);
    socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS?.CONFIRM_SECONDARY_ORDER_EVENT);
  };
};
export const PayxSocketListeners = (
  socket: any,
  OrderId: any,
  rfqId:any,
  amount: any,
  createdAt?: any,
  PayxExtraBody?:any,
  setPayxResponse?:any
) => {
  if (!socket) return;
  console.log("payx socket connect",socket)
  //  Listen Different events based on DSR Use Cases Like create ,Delete and confirm Order
  const erroHandle = (data: any) => {
    console.log("error",data)
  };
  const handleOrderStatusUpdated = async(data: any) => {
    const orderstatusData:any=await decryptAES256CBC(data?.data,data?.iv);
    const NewData=JSON.parse(orderstatusData)
    console.log("NewData",NewData)
    setPayxResponse(NewData)
};
    const handleOrderPurchase = async(data: any) => {
    const orderstatusData:any=await decryptAES256CBC(data?.data,data?.iv);
    const NewData=JSON.parse(orderstatusData)
    setPayxResponse(NewData)
  };
  const requestId = uuidv4();
  const orderData = {
    orderId: OrderId,
    rfqId:rfqId,
    amount: amount,
    currency: 'USD',
    createdAt: createdAt,
    extraParams:PayxExtraBody

  };
  // Clear existing listeners
  socket.off(SOCKET_EVENTS.PAYX_STATUS);
  socket.off(SOCKET_EVENTS.PAYX_ERROR);
  socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE);

  // Attach listeners
  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_PURCHASE,handleOrderPurchase);

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_EVENTS.PAYX_STATUS);
    socket.off(SOCKET_EVENTS.PAYX_ERROR);
     socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE);
  };
};
export const MessageSocketListener = (
  socket: any,
  setChatList: any,
  setloading: any,
  setMessageList: any,
  getSelectedUserId: () => string | null
) => {
  if (!socket) return;

  // Function to handle list chat event
  const handleListChat = (data: any) => {
    const updatedList = [...(data?.items || [])]
      .map((chat: any) => ({
        ...chat,
        isBlockedByMe: chat.blocked
          ? !!chat.blocked.buyer
          : (chat.isBlockedByMe ?? false),
        isBlockedByOther: chat.blocked
          ? !!(chat.blocked.seller || chat.blocked.ppd || chat.blocked.transx)
          : (chat.isBlockedByOther ?? false),
      }))
      .sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessage?.createdAt || 0).getTime();
      const dateB = new Date(b.lastMessage?.createdAt || 0).getTime();
      return dateB - dateA; // Sort descending (latest first)
    });
    if (updatedList.length > 0) {
      updatedList[0] = {
        ...updatedList[0],
        unreadCount: {
          ...updatedList[0].unreadCount,
          buyer: 0,
        },
      };
    }
    setChatList(updatedList);
    setloading(false);
  };
  // Function to handle New Message event
  const handleNewMessae = (data: any) => {
    const newMsg = data?.data;
    const openChatId = getSelectedUserId();
    setChatList((prevChats: any[]) => {
      // Check if chat already exists
      const existingChat = prevChats?.find(
        (chat) => chat?.id === newMsg?.chatId
      );

      if (existingChat) {
        // Update existing chat
        const updatedChats = prevChats?.map((chat) => {
          if (chat?.id === newMsg?.chatId) {
            // Check if chat is muted for buyer
            const isMuted = chat?.muted?.buyer || false;
            // `newMessage` also fires for the buyer's own outgoing message — sending
            // must not add to our own unread count.
            const isOwnMessage =
              newMsg?.sender === 'buyer' || newMsg?.senderRole === 'buyer';
            const currentUnreadCount = chat?.unreadCount?.buyer || 0;

            return {
              ...chat,
              lastMessage: newMsg,
              unreadCount: {
                ...chat?.unreadCount,
                buyer: isOwnMessage
                  ? currentUnreadCount
                  : openChatId === newMsg?.chatId || isMuted
                  ? 0
                  : currentUnreadCount + 1,
              },
            };
          }
          return chat;
        });
        // Move the updated chat to the top
        const updatedChat = updatedChats?.find(
          (chat) => chat?.id === newMsg?.chatId
        );
        const otherChats = updatedChats?.filter(
          (chat) => chat?.id !== newMsg?.chatId
        );
        return updatedChat ? [updatedChat, ...otherChats] : updatedChats;
      } else {
        // Create new chat entry for unknown chatId
        const newChat = {
          id: newMsg?.chatId,
          buyerId: newMsg?.buyerId || null,
          sellerId: newMsg?.sellerId || null,
          ppdId: newMsg?.ppdId || null,
          transxId: newMsg?.transxId || null,
          updatedAt: newMsg?.createdAt || new Date().toISOString(),
          chatMessageId: newMsg?.id || '',
          receiverUser: {
            image:
              newMsg?.senderUser?.image ||
              'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png',
            fullName: newMsg?.senderUser?.fullName || 'Unknown User',
          },
          muted: { buyer: false, seller: false, ppd: false, transx: false },
          lastMessage: newMsg,
          unreadCount: {
            buyer:
              openChatId === newMsg?.chatId ||
              newMsg?.sender === 'buyer' ||
              newMsg?.senderRole === 'buyer'
                ? 0
                : 1,
            seller: 0,
            ppd: 0,
            transx: 0,
          },
        };
        return [newChat, ...prevChats];
      }
    });
    if (setMessageList && openChatId === newMsg?.chatId) {
      // The socket `newMessage` payload carries the server `id` (UUID) but NOT the
      // Mongo `_id`, and the reply endpoint keys `replyMessageId` on `_id`. So do
      // NOT append the id-only payload (replying to it sends a bad id the server
      // rejects); refetch the thread (joinGroup -> userMessages) so the message
      // enters the list WITH its `_id`.
      if (newMsg?.chatId) {
        socket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, { chatId: newMsg.chatId });
      }
    }
  };
  // Attach listeners
  socket.emit(SOCKET_MESSAGE_EVENTS.SEARCH_CHAT);
  socket.on(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
  socket.on(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
    socket.off(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);
  };
};
// The `unReadCount` socket payload is not used as a badge value any more: it pushed a
// stale/scoped total (e.g. 0 right after a chat was opened) over the correct count. The
// badges now live in `useMessageUnreadCount`, which uses the event only as a signal to
// re-read the GraphQL `unreadCount` query.
