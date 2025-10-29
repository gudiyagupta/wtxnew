export enum MessageEnum {
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  READ = 'READ',
}

export interface MessageStatus {
  status: MessageEnum;
  timestamp?: string;
  readBy?: {
    buyer?: boolean;
    seller?: boolean;
    ppd?: boolean;
    transx?: boolean;
  };
}

export interface ChatMessage {
  id: string;
  chatId: string;
  sender: string;
  content: {
    text: string;
    type: string;
  };
  messageDeliveryStatus?: string;
  readBy?: {
    buyer?: boolean;
    seller?: boolean;
    ppd?: boolean;
    transx?: boolean;
  };
  createdAt: string;
  updatedAt: string;
  mentionedRFQs?: any[];
  mentionedPOs?: any[];
  media?: any[];
  status?: MessageStatus;
}
