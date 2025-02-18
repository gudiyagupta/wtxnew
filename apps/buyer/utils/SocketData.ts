import { decryptAES256CBC, encryptAES256CBC } from './functions';
import { SOCKET_EVENTS } from './socket';
import * as crypto from 'crypto';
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
  amount: any,
  createdAt: any
) => {
  if (!socket) return;
  //  Listen Different events based on DSR Use Cases Like create ,Delete and confirm Order
  const erroHandle = (data: any) => {
    console.log('error data', data);
  };
  const handleOrderStatusUpdated = (data: any) => {
    console.log('handleorderupdated data', data);
    decryptAES256CBC(data?.data)
  };
  const requestId = uuidv4();
  const orderData = {
    orderId: OrderId,
    amount: amount,
    currency: 'USD',
    createdAt: createdAt,
  };
  console.log("orderData",orderData)
  console.log("requestId",requestId)
  // Clear existing listeners
  socket.off(SOCKET_EVENTS.PAYX_STATUS);
  socket.off(SOCKET_EVENTS.PAYX_ERROR);

  // Attach listeners
  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
  // Order create for Payx

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_EVENTS.PAYX_STATUS);
    socket.off(SOCKET_EVENTS.PAYX_ERROR);
  };
};
