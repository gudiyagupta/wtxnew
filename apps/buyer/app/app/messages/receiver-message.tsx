import React from 'react';

interface ReceiverMessageProps {
  messages: { msg: string }[];
}

const ReceiverMessage: React.FC<ReceiverMessageProps> = ({ messages }) => {
  return (
    <div className="receiver-msg">
      {messages.map((item, index) => (
        <p key={index} className="d-flex justify-content-end mb-4">
          {item.msg}
        </p>
      ))}
    </div>
  );
};

export default ReceiverMessage;
