'use client';
// third-party
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Copy } from 'lucide-react';
import { usePathname } from 'next/navigation';
import parse from 'html-react-parser';
// query
import { fetchAiQuery, GetAiHistory } from 'apps/ppd/utils/functions';
import { formatSummary } from 'apps/ppd/utils';
// css
import './searchBar.css';
import Cookies from 'js-cookie';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  response?: any;
  source?: 'gpt';
  intent?: any;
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
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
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

  const chatStyle: any = {
    left: position.x,
    top: position.y,
    position: 'fixed',
    cursor: isDragging ? 'grabbing' : 'grab',
    userSelect: isDragging ? 'none' : 'auto',
    zIndex: 9999,
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Fetch history on mount if user is logged in
  useEffect(() => {
    const authToken =
      typeof window !== 'undefined' ? Cookies.get('accessToken') : '';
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

  const handleCopy = (htmlString: string, index: number) => {
    // Create a temporary DOM element to extract text content
    const tempElement = document.createElement('div');
    tempElement.innerHTML = htmlString;

    const plainText = tempElement.innerText; // This removes HTML tags

    navigator.clipboard.writeText(plainText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };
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
          intent: res.intent,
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
  const renderMessageContent = (msg: Message, index: any) => {
    // Limit Exhausted Response (Check intent-based conditions FIRST)
    if (msg.intent === 'Limit-exhausted') {
      return (
        <div className="message-content">
          <div className="d-flex justify-content-end mb-3 gap-2">
            {copiedIndex === index && (
              <div className="mr-2">
                <p>Text Copied!</p>
              </div>
            )}
            <Copy
              size={22}
              className="cursor-pointer"
              onClick={() => handleCopy(msg?.response, index)}
            />
          </div>
          {parse(msg?.response || '')}
          
          {/* Show login button */}
          <div className='text-center mt-4'>
            <button
              onClick={() => window.location.href = '/login'}
              className='btn btn-dark btn-sm'
            >
              Login to Continue
            </button>
          </div>
        </div>
      );
    }

    if (msg?.source === 'gpt') {
      return (
        <div className="message-content">
          <div className="d-flex justify-content-end mb-3 gap-2">
            {copiedIndex === index && (
              <div className="mr-2">
                <p>Text Copied!</p>
              </div>
            )}
            <Copy
              size={22}
              className="cursor-pointer"
              onClick={() => handleCopy(msg?.response, index)}
            />
          </div>
          {parse(msg?.response || '')}
        </div>
      );
    }
    return null;
  };

  // DRAG LOGIC BELOW

  // Clamp function allows dragging offscreen within some margin
  const clampPosition = (x: number, y: number) => {
    const margin = 200;

    const minX = -margin;
    const minY = 10;

    const maxX = (window.innerWidth ?? 0) - 50;
    const maxY = (window.innerHeight ?? 0) - 50;

    return {
      x: Math.min(Math.max(x, minX), maxX),
      y: Math.min(Math.max(y, minY), maxY),
    };
  };

  // We'll handle dragging only on header (drag handle)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only start drag if clicking header area
    if ((e.target as HTMLElement).closest('.chat-header-2')) {
      const rect = chatWindowRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
        setIsDragging(true);
      }
    }
  };

  // Use global mousemove and mouseup handlers for smoother dragging (even outside div)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      e.preventDefault();
      const newPos = clampPosition(
        e.clientX - dragOffset.x,
        e.clientY - dragOffset.y
      );
      setPosition(newPos);
    };

    const handleMouseUp = () => {
      if (isDragging) setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('mouseleave', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseleave', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={chatWindowRef}
      className="chat-window"
      style={chatStyle}
      onMouseDown={handleMouseDown}
    >
      <div className="chat-header-2">
        <h5 className="m-0 text-white">World TradeX AI Assistant</h5>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((msg, index) => (
          <React.Fragment key={msg.id}>
            {msg.sender === 'user' ? (
              <div className="message user-message" translate="no">
                <div className="message-content">{msg.text}</div>
              </div>
            ) : msg.source === 'gpt' || msg.intent ? (
              <div className="message ai-message">
                {renderMessageContent(msg, index)}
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
          disabled={!!loadingResponseFor}
        />
        <button
          className="send-btn"
          onClick={() => handleSendMessage()}
          disabled={!newMessage.trim() || !!loadingResponseFor}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
