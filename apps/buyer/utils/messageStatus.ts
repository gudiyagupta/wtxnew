import { MessageEnum, MessageStatus } from 'apps/buyer/types/message';

// Simple utility to create status from backend data
export const createMessageStatus = (message: any): MessageStatus => {
  return {
    status: message.messageDeliveryStatus as MessageEnum || MessageEnum.SENT,
    timestamp: message.updatedAt,
    readBy: message.readBy
  };
};
