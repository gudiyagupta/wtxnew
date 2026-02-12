import { v4 as uuidv4 } from 'uuid';
import { decryptAES256CBC, encryptAES256CBC } from './socketFunctions';
import { SOCKET_EVENTS } from '../constants/socket_constant';

export const initializeSocketListeners = (
  socket: any,
  OrderId: any,
  rfqId: any,
  amount: any,
  createdAt?: any,
  PayxExtraBody?: any,
  setPayxResponse?: any
) => {
  if (!socket) return;

  const erroHandle = (data: any) => {
    console.log('error', data);
  };

  const handleOrderStatusUpdated = async (data: any) => {
    const orderstatusData: any = await decryptAES256CBC(data?.data, data?.iv);
    const NewData = JSON.parse(orderstatusData);
    setPayxResponse(NewData);
  };

  const handleOrderPurchase = async (data: any) => {
    const orderstatusData: any = await decryptAES256CBC(data?.data, data?.iv);
    const NewData = JSON.parse(orderstatusData);
    setPayxResponse(NewData);
  };

  const requestId = uuidv4();
  const orderData = {
    orderId: OrderId,
    rfqId: rfqId,
    amount: amount,
    currency: 'USD',
    createdAt: createdAt,
    extraParams: PayxExtraBody,
  };

  socket.off(SOCKET_EVENTS.PAYX_STATUS);
  socket.off(SOCKET_EVENTS.PAYX_ERROR);
  socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE);

  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_PURCHASE, handleOrderPurchase);

  return () => {
    socket.off(SOCKET_EVENTS.PAYX_STATUS);
    socket.off(SOCKET_EVENTS.PAYX_ERROR);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE);
  };
};
