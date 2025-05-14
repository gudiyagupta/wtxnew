import React from 'react';
import { Bot } from 'lucide-react';
import './chatbotbutton.css';

interface ChatbotButtonProps {
  targetId: string;
}

const ChatbotButton: React.FC<ChatbotButtonProps> = ({ targetId }) => {
  const scrollToTarget = () => {
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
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
        setTimeout(() => {
          document.documentElement.classList.remove('smooth-scroll');
        }, 1000);
      }, 800);
    }
  };

  return (
    <button
      className="chatbot-btn chatbot-btn-pulse"
      onClick={scrollToTarget}
      aria-label="Chat with AI Assistant"
    >
      <Bot size={28} />
    </button>
  );
};

export default ChatbotButton;
