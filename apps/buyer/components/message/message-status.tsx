import React from 'react';
import { MessageEnum, MessageStatus } from 'apps/buyer/types/message';
import './message-status.css';

interface MessageStatusComponentProps {
  status?: MessageStatus;
  isOwnMessage?: boolean;
  showTimestamp?: boolean;
  timestamp?: string;
}

const MessageStatusComponent: React.FC<MessageStatusComponentProps> = ({
  status,
  isOwnMessage = false,
  showTimestamp = true,
  timestamp
}) => {
  if (!isOwnMessage || !status) {
    return null;
  }

  const getStatusIcon = () => {
    switch (status.status) {
      case MessageEnum.SENT:
        return <i className="bi bi-check message-status-sent"></i>;
      case MessageEnum.DELIVERED:
        return (
          <div className="message-status-delivered">
            <i className="bi bi-check"></i>
            <i className="bi bi-check"></i>
          </div>
        );
      case MessageEnum.READ:
        return (
          <div className="message-status-read">
            <i className="bi bi-check"></i>
            <i className="bi bi-check"></i>
          </div>
        );
      default:
        return <i className="bi bi-check message-status-sent"></i>;
    }
  };

  const getStatusText = () => {
    switch (status.status) {
      case MessageEnum.SENT:
        return 'Sent';
      case MessageEnum.DELIVERED:
        return 'Delivered';
      case MessageEnum.READ:
        return 'Read';
      default:
        return 'Sent';
    }
  };

  return (
    <div className="message-status-container">
      <div className="message-status-icon" title={getStatusText()}>
        {getStatusIcon()}
      </div>
      {showTimestamp && timestamp && (
        <small className="message-status-timestamp text-muted">
          {timestamp}
        </small>
      )}
    </div>
  );
};

export default MessageStatusComponent;
