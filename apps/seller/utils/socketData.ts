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
) => {
  if (!socket) return;
  const handleListChat = (data: any) => {
    setloading(true)
    const updatedList = [...(data?.items || [])].sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessage?.createdAt || 0).getTime();
      const dateB = new Date(b.lastMessage?.createdAt || 0).getTime();
      return dateB - dateA; // Sort descending (latest first)
    });
  
    setChatList(updatedList||[]);
    setloading(false)
  };
  const handleUserMessage = (data: any) => {
    const updatedList = [...(data?.items || [])]?.sort(
        (a: any, b: any) =>
          new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
      );
    setMessageList(updatedList||[])
    console.log('user message', data);
  };
  
  const handleUnreadCount = (data: any) => {
    console.log('unreadcount', data);
  };
  const handleNewMessage = (data: any) => {
    console.log('New Message', data);
  };
  // socket.off(SOCKET_EVENTS.LIST_CHAT);
  // socket.off(SOCKET_EVENTS.PAYX_ERROR);

  // Attach listeners
  console.log("socket",socket)
  socket.emit(SOCKET_MESSAGE_EVENTS.SEARCH_CHAT);
  socket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP,{
    chatId:"10882074-f44f-41fb-a4d0-8a7aa8669cd2"
  });
  // socket.emit(SOCKET_EVENTS.CREATE_CHAT, CreateChatBody);
  socket.on(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
  socket.on(SOCKET_MESSAGE_EVENTS.USER_MESSAGE, handleUserMessage);
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnreadCount);
  socket.on(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessage);
  
  // Return a cleanup function
  return () => {
    // socket.off(SOCKET_EVENTS.LIST_CHAT);
  };
};