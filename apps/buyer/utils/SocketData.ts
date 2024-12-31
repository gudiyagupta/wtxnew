import { SOCKET_EVENTS } from './socket';

export const initializeSocketListeners = (
  socket: any,
  type: any,
  setSecondaryList: React.Dispatch<React.SetStateAction<any[]>>
) => {
  if (!socket) return;
//  Listen Different events based on DSR Use Cases Like create ,Delete and confirm Order
  const handleNewlyCreate = (data: any) => {
    console.log('CreateEvent successful:', data);
    if (type === 'List') {
      setSecondaryList((prevList) => [data, ...prevList]);
    }
  };

  const handleAuction = (data: any) => {
    console.log('Auction Event successful:', data);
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

  const handleAuctionEnd = (data: any) => {
    console.log('End Auction Event Successful', data);
  };

  const handleDelete = (data: any) => {
    console.log('DeleteEvent successful:', data);
    if (type === 'List') {
      setSecondaryList((prevList) =>
        prevList.filter((order) => order?.id !== data?.orderId)
      );
    }
  };
  const handleConfirmOrder = (data: any) => {
    console.log('Confirm Order Event successful:', data);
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
  socket.off(SOCKET_EVENTS.AUCTION_END_EVENT, handleAuctionEnd);
  socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.off(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);

  // Attach listeners
  socket.on(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT, handleNewlyCreate);
  socket.on(SOCKET_EVENTS.AUCTION_EVENT, handleAuction);
  socket.on(SOCKET_EVENTS.AUCTION_END_EVENT, handleAuctionEnd);
  socket.on(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.on(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);
  // Return a cleanup function
  return () => {
    socket.off(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS.AUCTION_EVENT);
    socket.off(SOCKET_EVENTS.AUCTION_END_EVENT);
    socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS?.CONFIRM_SECONDARY_ORDER_EVENT);
  };
};
