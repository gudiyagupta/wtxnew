'use-client';
import io, { Socket } from 'socket.io-client';
import { SOCKET_MESSAGE_EVENTS } from '../constants/socket_constant';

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
  const token = localStorage.getItem('accessToken');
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
  selectedChatId: any
) => {
  if (!socket) return;
  // Function to handle list chat event
  const handleListChat = (data: any) => {
    const updatedList = [...(data?.items || [])].sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessage?.createdAt || 0).getTime();
      const dateB = new Date(b.lastMessage?.createdAt || 0).getTime();
      return dateB - dateA; // Sort descending (latest first)
    });

    setChatList(updatedList || []);
    setloading(false);
  };
  // Function to handle New Message event
  const handleNewMessae = (data: any) => {
    console.log('New Message data', data);
    const newMsg = data?.data;
    // if (!selectedChatId) return;
    setChatList((prevChats: any[]) => {
      // Find the chat to update
      const updatedChats = prevChats?.map((chat) =>
        chat?.id === newMsg?.chatId ? { ...chat, lastMessage: newMsg } : chat
      );
      // Move the updated chat to the top
      const updatedChat = updatedChats?.find(
        (chat) => chat?.id === newMsg?.chatId
      );
      const otherChats = updatedChats?.filter(
        (chat) => chat?.id !== newMsg?.chatId
      );
      return updatedChat ? [updatedChat, ...otherChats] : updatedChats;
    });
    if (newMsg?.chatId === selectedChatId) {
      setMessageList((prevMessages: any[]) => [...prevMessages, newMsg]);
    }
    // setMessageList((prevMessages: any) => [...prevMessages, data?.data]);
  };
  // Function to handle Unread COunt
  const handleUnReadCount = (data: any) => {
    console.log('Unread count data', data);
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

export const UnReadCountListener = (socket: any, setUnreadCount: any) => {
  if (!socket) return;
  console.log('unread socket connected', socket);
  //function to handle Unread COunt
  const handleUnReadCount = (data: any) => {
    console.log('Unread count data', data);
    if (data?.success) {
      setUnreadCount(data?.total);
    }
  };
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  // Return a cleanup function
  return () => {
    socket.off(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  };
};
