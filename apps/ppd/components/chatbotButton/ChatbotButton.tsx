import React from 'react';
import { Bot } from 'lucide-react';
import './chatbotbutton.css';

interface ChatbotButtonProps {
  targetId: string;
}

const ChatbotButton: React.FC<ChatbotButtonProps> = ({ targetId }) => {
  const CHAT_OPEN_EVENT = 'ppd-ai-open-chat';
  const CHAT_HISTORY_FLAG = 'ppd_ai_has_conversation';

  const openChatWindow = () => {
    window.dispatchEvent(new CustomEvent(CHAT_OPEN_EVENT));
  };

  const scrollToTarget = () => {
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return false;

    document.documentElement.classList.add('smooth-scroll');
    targetElement.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });

    setTimeout(() => {
      const inputElement = targetElement.querySelector('input');
      if (inputElement) {
        inputElement.focus();
      }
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
