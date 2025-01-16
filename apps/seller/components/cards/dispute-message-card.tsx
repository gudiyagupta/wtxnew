// third-party
import React from 'react';
// css
import './disputeCard.css';

interface MessageCardProps {
  from: 'Admin' | 'User';
  content: string;
}

// reusable message card
const DisputeMessageCard: React.FC<MessageCardProps> = ({ from, content }) => {
  return (
    <div className={`message-block ${from === 'Admin' ? 'admin' : 'user'}`}>
      <div className="message-header">
        <div className="d-flex gap-2">
          <strong>{from === 'Admin' ? 'To:' : 'From:'}</strong>
          <p>{from === 'Admin' ? 'Prashant Kumar' : 'You'}</p>
        </div>
        <span>prashantk@solulab.co</span>
      </div>
      <p>{content}</p>
    </div>
  );
};

export default DisputeMessageCard;
