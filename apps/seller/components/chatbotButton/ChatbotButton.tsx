import React from 'react';
import { Bot } from 'lucide-react';
import './chatbotbutton.css';

interface ChatbotButtonProps {
  targetId: string;
}

const ChatbotButton: React.FC<ChatbotButtonProps> = ({ targetId }) => {
  const CHAT_OPEN_EVENT = 'seller-ai-open-chat';
  const CHAT_HISTORY_FLAG = 'seller_ai_has_conversation';

  const openChatWindow = () => {
    window.dispatchEvent(new CustomEvent(CHAT_OPEN_EVENT));
  };

  const scrollToTarget = () => {
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return false;

    // Add smooth scroll class to html
    document.documentElement.classList.add('smooth-scroll');

    // Scroll to element
    targetElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    // Focus the input after scrolling
    setTimeout(() => {
      const inputElement = targetElement.querySelector('input');
      if (inputElement) {
        inputElement.focus();
      }

      // Remove smooth scroll class after animation completes
      document.documentElement.classList.remove('smooth-scroll');
    }, 700);

    return true;
  };

  const handleButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    const hasConversation =
      typeof window !== 'undefined' &&
      localStorage.getItem(CHAT_HISTORY_FLAG) === '1';

    const hasTarget = scrollToTarget();
    if (!hasConversation) return;

    window.setTimeout(() => {
      openChatWindow();
    }, hasTarget ? 750 : 0);
  };

  return (
    <button
      type="button"
      className="chatbot-btn chatbot-btn-pulse"
      onClick={handleButtonClick}
      aria-label="Chat with AI Assistant"
    >
      <Bot size={28} />
    </button>
  );
};

export default ChatbotButton;
