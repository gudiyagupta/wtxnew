'use client'
// custom
import { formatDate } from 'apps/buyer/utils/functions';
// css
import './disputeCard.css';

interface MessageCardProps {
  from: 'api' | 'web';
  content: string;
  creationTime: string
}

// reusable message card
const DisputeMessageCard: React.FC<MessageCardProps> = ({ from, content,creationTime }) => {
  // get details from local storage
  const userEmail = typeof window !== 'undefined' ? window?.localStorage?.getItem('email') : null
  return (
    <div className={`message-block ${from === 'api' ? 'admin' : 'user'}`}>
      <div className="message-header">
        <div className="d-flex gap-2">
          <strong>{from === 'api' ? 'To:' : 'From:'}</strong>
          <p>Support Team</p>
        </div>
        {from === 'api' && <div className="d-flex gap-2">
          <strong>From: </strong>
          <p>{userEmail}</p>
        </div>}
        <div className="d-flex gap-2">
          <p>{formatDate(creationTime)}</p>
        </div>
      </div>     
      <p>{content}</p>
    </div>
  );
};

export default DisputeMessageCard;
