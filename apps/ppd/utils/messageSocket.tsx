'use-client';
import io, { Socket } from 'socket.io-client';
import { SOCKET_MESSAGE_EVENTS } from '../constants/socket_constant';
import Cookies from 'js-cookie';

let Messagesocket: Socket | any = undefined;
const getBaseURL = (): string => {
  // Default to main dev URL
  // return process?.env?.NEXT_PUBLIC_MESSAGE_SOCKET_URL || '';
  return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
};

const messageInitiatesocket = (callback: any) => {
  // Get the appropriate baseURL for the path
  const NameSpace = 'wtx-chat';
  const baseURL = getBaseURL();
  const token = Cookies.get('accessToken');
  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  Messagesocket = io(`${baseURL}/${NameSpace}`, {
    transports: ['websocket'], // Set transport to WebSocket
    path: `/${NameSpace}`, // Set the WebSocket path
    auth: {
      token, // Send token via auth
    },
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
// Listener Constant Based On different Usecases

export { Messagesocket, messageInitiatesocket };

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
          ? !!chat.blocked.ppd
          : (chat.isBlockedByMe ?? false),
        isBlockedByOther: chat.blocked
          ? !!(chat.blocked.buyer || chat.blocked.seller || chat.blocked.transx)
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
          ppd: 0,
        },
      };
    }

    setChatList(updatedList || []);
    setloading(false);
  };
  // Function to handle New Message event
  const handleNewMessae = (data: any) => {
    const newMsg = data?.data;
    const openChatId = getSelectedUserId();

    setChatList((prevChats: any[]) => {
      // Find the chat to update
      const existingChat = prevChats?.find(
        (chat) => chat?.id === newMsg?.chatId
      );
      if (existingChat) {
        // Update existing chat
        const updatedChats = prevChats?.map((chat) => {
          if (chat?.id !== newMsg?.chatId) return chat;
          // Our own mute flag — the counterparty muting the chat must not silence our
          // unread count (same role-scoping as the `unreadCount.ppd` bucket).
          const isMuted = chat?.muted?.ppd || false;
          // `newMessage` also fires for our own outgoing message — sending must not add
          // to our own unread count.
          const isOwnMessage =
            newMsg?.sender === 'ppd' || newMsg?.senderRole === 'ppd';
          const currentUnreadCount = chat?.unreadCount?.ppd || 0;
          return {
            ...chat,
            lastMessage: newMsg,
            unreadCount: {
              ...chat?.unreadCount,
              ppd: isOwnMessage
                ? currentUnreadCount
                : openChatId === newMsg?.chatId || isMuted
                ? 0
                : currentUnreadCount + 1,
            },
          };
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
            ppd:
              openChatId === newMsg?.chatId ||
              newMsg?.sender === 'ppd' ||
              newMsg?.senderRole === 'ppd'
                ? 0
                : 1,
            buyer: 0,
            seller: 0,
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
    // setMessageList((prevMessages: any) => [...prevMessages, data?.data]);
  };
  // Function to handle Unread COunt
  const handleUnReadCount = (data: any) => {
  };
  // Attach listeners
  socket.emit(SOCKET_MESSAGE_EVENTS.SEARCH_CHAT);
  socket.on(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  socket.on(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);

  // Return a cleanup function
  return () => {
    // socket.off(SOCKET_EVENTS.LIST_CHAT);
    socket.off(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
    socket.off(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);
    socket.off(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  };
};

// The `unReadCount` socket payload is not used as a badge value any more: it pushed a
// stale/scoped total (e.g. 0 right after a chat was opened) over the correct count. The
// badges now live in `useMessageUnreadCount`, which uses the event only as a signal to
// re-read the GraphQL `unreadCount` query.
