'use client';
// third party
import React, { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { usePathname } from 'next/navigation';
// query
import { fetchAiQuery, GetAiHistory } from 'apps/ppd/utils/functions';
import { formatSummary } from 'apps/ppd/utils';
// css
import './searchBar.css';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  response?: any;
  source?: 'gpt';
}

interface ChatWindowProps {
  initialMessage: string;
  onClose: () => void;
  setsearchQuery: (query: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  initialMessage,
  onClose,
  setsearchQuery,
}) => {
  const pathname = usePathname();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [loadingResponseFor, setLoadingResponseFor] = useState<string | null>(
    null
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const chatWindowWidth = 350;
  const chatWindowHeight = 500;
  const marginTop = 40;
  const marginLeft = 80;
  const marginBottom = 90;
  const marginRight = 40;
  const [position, setPosition] = useState(() => {
    if (typeof window === 'undefined') {
      return { x: marginLeft, y: marginTop };
    }
    if (pathname === '/') {
      // Home page: top-left with margin
      return { x: marginLeft, y: marginTop * 4 };
    } else {
      // Other pages: bottom-right with margin
      return {
        x: Math.max(
          window.innerWidth - chatWindowWidth - marginRight,
          marginLeft
        ),
        y: Math.max(
          window.innerHeight - chatWindowHeight - marginBottom,
          marginTop
        ),
      };
    }
  });

  const chatStyle = { left: `${position.x}px`, top: `${position.y}px` };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch history on mount if user is logged in
  useEffect(() => {
    const authToken =
      typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';
    if (authToken) {
      GetAiHistory().then((history) => {
        setMessages(history);
        setHistoryLoaded(true);
      });
    } else {
      setHistoryLoaded(true);
    }
  }, []);

  // Set initial message in the chat and trigger a query to fetch data
  useEffect(() => {
    if (historyLoaded && initialMessage) {
      handleSendMessage(initialMessage);
      setsearchQuery('');
    }
    // eslint-disable-next-line
  }, [historyLoaded, initialMessage, setsearchQuery]);

  // Function to call the ai query and fetch data (GPT only)
  const handleQuery = async (query: string) => {
    setLoadingResponseFor(query);
    try {
      const res = await fetchAiQuery(query);
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: res.response,
          sender: 'ai',
          response: res.response,
          source: res.source,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          text: 'Sorry, something went wrong.',
          sender: 'ai',
        },
      ]);
    }
    setLoadingResponseFor(null);
  };

  const handleSendMessage = async (msg?: string) => {
    const messageText = (msg ?? newMessage).trim();
    if (!messageText) return;

    const message: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
    };

    setMessages((prev) => [...prev, message]);
    await handleQuery(messageText);
    if (!msg) setNewMessage('');
  };

  // render GPT responses
  const renderMessageContent = (msg: Message) => {
    if (msg.source === 'gpt') {
      return (
        <div className="message-content">
          {formatSummary(msg.response || '')}
        </div>
      );
    }
    return null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const rect = chatWindowRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setIsDragging(true);
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    }
  };

  return (
    <div
      ref={chatWindowRef}
      className="chat-window"
      style={chatStyle}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseUp}
    >
      <div className="chat-header-2">
        <h5 className="m-0 text-white">WorldTradeX AI Assistant</h5>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <React.Fragment key={msg.id}>
            {msg.sender === 'user' ? (
              <div className="message user-message">
                <div className="message-content">{msg.text}</div>
              </div>
            ) : msg.source === 'gpt' ? (
              <div className="message ai-message">
                {renderMessageContent(msg)}
              </div>
            ) : (
              <div className="message ai-message">
                <div className="message-content">{msg.text}</div>
              </div>
            )}
            {loadingResponseFor === msg.text && (
              <div className="message ai-message italic text-muted">
                <div className="message-content">Thinking...</div>
              </div>
            )}
          </React.Fragment>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type your message..."
          className="form-control"
        />
        <button
          className="send-btn"
          onClick={() => handleSendMessage()}
          disabled={!newMessage.trim()}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
