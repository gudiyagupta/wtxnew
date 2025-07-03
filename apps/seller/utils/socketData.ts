// third party
import { v4 as uuidv4 } from 'uuid';
// custom
import { decryptAES256CBC, encryptAES256CBC } from './socketFunctions';
import { SOCKET_EVENTS, SOCKET_MESSAGE_EVENTS } from './socket_constant';

export const initializeSocketListeners = (
  socket: any,
  OrderId: any,
  amount: any,
  createdAt: any
) => {
  if (!socket) return;

  const errorHandle = (data: any) => {
    console.log('error data', data);
  };
  const handleOrderStatusUpdated = (data: any) => {
    console.log('handle order updated data', data);
    decryptAES256CBC(data?.data)
  };

  const requestId = uuidv4();
  const orderData = {
    orderId: OrderId,
    amount: amount,
    currency: 'USD', // 'USD'
    createdAt: createdAt, // YYYY-MM-DD
  };

  console.log("orderData",orderData)
  console.log("requestId",requestId)
  

  // Clear existing listeners
  // socket.off(SOCKET_EVENTS.ORDER_CREATE);
  socket.off(SOCKET_EVENTS.PAYX_STATUS);
  socket.off(SOCKET_EVENTS.PAYX_ERROR);

  // Attach listeners
  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, errorHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);

  // Return a cleanup function
  return () => {
    // socket.off(SOCKET_EVENTS.ORDER_CREATE);
    socket.off(SOCKET_EVENTS.ORDER_CREATE);
    socket.off(SOCKET_EVENTS.PAYX_STATUS);
  };
};

export const MessageSocketListener = (
  socket: any,
  setChatList:any,
  setloading:any,
  setMessageList:any,
  selectedChatId:any
) => {
  if (!socket) return;
  // Function to handle list chat event
  const handleListChat = (data: any) => {
    const updatedList = [...(data?.items || [])].sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessage?.createdAt || 0).getTime();
      const dateB = new Date(b.lastMessage?.createdAt || 0).getTime();
      return dateB - dateA; // Sort descending (latest first)
    });
  
    setChatList(updatedList||[]);
    setloading(false)
  };
    // Function to handle New Message event
  const handleNewMessae = (data: any) => {
    const newMsg = data?.data;
    // if (!selectedChatId) return; 
    setChatList((prevChats: any[]) => {
      // Find the chat to update
      const updatedChats = prevChats?.map(chat =>
        chat?.id === newMsg?.chatId
          ? { ...chat, lastMessage: newMsg }
          : chat
      );
      // Move the updated chat to the top
      const updatedChat = updatedChats?.find(chat => chat?.id === newMsg?.chatId);
      const otherChats = updatedChats?.filter(chat => chat?.id !== newMsg?.chatId);
      return updatedChat ? [updatedChat, ...otherChats] : updatedChats;
    });
    if (newMsg?.chatId === selectedChatId) {
      setMessageList((prevMessages: any[]) => [...prevMessages, newMsg]);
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
export const UnReadCountListener = (
  socket: any,
  setUnreadCount:any
) => {
  if (!socket) return;
  console.log("unread socket connected",socket)
 //function to handle Unread COunt
  const handleUnReadCount = (data: any) => {
    console.log("Unread count data",data)
    if(data?.success){
     setUnreadCount(data?.total)
    }
   };
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  // Return a cleanup function
  return () => {
    socket.off(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  };
};