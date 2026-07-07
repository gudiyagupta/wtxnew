import React, { useState } from 'react';
import { Bot } from 'lucide-react';
import dynamic from 'next/dynamic';
import './chatbotbutton.css';

const ChatWindow = dynamic(() => import('../aisearchBar/ChatWindow'), { ssr: false });

interface ChatbotButtonProps {
  targetId: string;
}

const ChatbotButton: React.FC<ChatbotButtonProps> = ({ targetId }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsChatOpen(true);
  };

  const handleClose = () => {
    setIsChatOpen(false);
    setSearchQuery('');
  };

  return (
    <>
      <button
        type="button"
        className="chatbot-btn chatbot-btn-pulse"
        onClick={handleButtonClick}
        aria-label="Chat with AI Assistant"
      >
        <Bot size={28} />
      </button>

      {isChatOpen && (
        <ChatWindow
          initialMessage={searchQuery}
          onClose={handleClose}
          setsearchQuery={setSearchQuery}
          showHistoryOnly={true}
          forceBottomRight={true}
        />
      )}
    </>
  );
};

export default ChatbotButton;
