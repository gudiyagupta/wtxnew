'use client';
// third-party
import React, { useState } from 'react';
// custom
import { Spinner } from '@wtx/shared/ui';
import { DisputeMessageCard, ReplyModal } from 'apps/seller/components';

// message interface
interface Message {
  id: number;
  from: 'Admin' | 'User';
  content: string;
}

const DetailPage: React.FC = () => {
  // states
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, from: 'Admin', content: "I'm having an issue with my order." },
    { id: 2, from: 'User', content: 'Can you please elaborate?' },
    { id: 3, from: 'Admin', content: 'The smoke is very colorful.' },
    { id: 4, from: 'User', content: 'The smoke is colorful.' },
    { id: 5, from: 'Admin', content: 'The smoke is very colorful.' },
  ]);
  const [showReplyModal, setShowReplyModal] = useState<boolean>(false);
  const [currentMessageId, setCurrentMessageId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // opens reply modal
  const openReplyModal = (id: number) => {
    setCurrentMessageId(id);
    setShowReplyModal(true);
  };

  // adding current message to the previous messages
  const handleReplySubmit = (replyContent: string) => {
    if (currentMessageId !== null) {
      setMessages((prevMessages) => [
        ...prevMessages,
        { id: prevMessages.length + 1, from: 'User', content: replyContent },
      ]);
      setShowReplyModal(false);
    }
  };

  return (
    <>
      <div className="mb-2 d-flex justify-content-end">
        <button className="btn btn-dark">Back</button>
      </div>
      <div className="col-xl-12 col-12 mb-5">
        <Spinner show={isLoading}>
          {messages?.map((message) => (
            <DisputeMessageCard
              key={message?.id}
              from={message?.from}
              content={message?.content}
            />
          ))}
          {messages[messages?.length - 1].from === 'Admin' && (
            <button
              className="btn btn-dark mt-2"
              onClick={() => openReplyModal(messages[messages.length - 1].id)}
            >
              Reply
            </button>
          )}
        </Spinner>
      </div>
      {/* reply modal */}
      {showReplyModal && (
        <ReplyModal
          onClose={() => setShowReplyModal(false)}
          onSubmit={(replyContent: string) => handleReplySubmit(replyContent)}
        />
      )}
    </>
  );
};

export default DetailPage;
