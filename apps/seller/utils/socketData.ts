// third party
import { v4 as uuidv4 } from 'uuid';
// custom
import { SOCKET_EVENTS } from './socket';
import { decryptAES256CBC, encryptAES256CBC } from './socketFunctions';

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
