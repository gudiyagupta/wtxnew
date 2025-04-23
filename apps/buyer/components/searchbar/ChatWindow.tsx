'use client';
import React, { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import './searchBar.css';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { usePathname } from 'next/navigation';
 
interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  response?: string;
  source?: 'elasticsearch' | 'gpt';
}
 
interface ChatWindowProps {
  initialMessage: string;
  onClose: () => void;
}
 
const ChatWindow: React.FC<ChatWindowProps> = ({ initialMessage, onClose }) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [businessData,setBusinessData]=useState<any>([])
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [position, setPosition] = useState({ x: 50, y: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
 
  const [loadingResponseFor, setLoadingResponseFor] = useState<string | null>(
    null
  );
  const AiData = useSelector((state: any) => state?.AiQueryData);
 
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
 
  const chatStyle = isHome
    ? { left: `${position.x}px`, top: `${position.y}px` }
    : { right: `${position.x}px`, bottom: `${position.y}px` };
 
  useEffect(() => {
    if (pathname !== '/') {
      setPosition({ x: 30, y: 94 });
    }
  }, [pathname]);
 
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
    useEffect(() => {
      const token =window.localStorage.getItem('accessToken') || '';
      if (token) {
        if (AiData?.length>0) {
          setBusinessData(AiData);
        }
      } 
    }, [AiData]);
    console.log("businessdata",businessData)
 
  useEffect(() => {
    if (initialMessage) {
      const initialUserMessage: Message = {
        id: Date.now().toString(),
        text: initialMessage,
        sender: 'user',
      };
      setMessages([initialUserMessage]);
      handleQuery(initialMessage);
    }
  }, [initialMessage]);
 
  useEffect(() => {
    if (!businessData || businessData.length === 0) return;
 
    setMessages((prevMessages) =>
      prevMessages.map((msg) => {
        const match = businessData?.find(
          (item: any) =>
            item.query.trim().toLowerCase() === msg.text.trim().toLowerCase() &&
            msg.sender === 'user' &&
            !msg.response
        );
        if (match) {
          setLoadingResponseFor(null);
          return {
            ...msg,
            response: match.response,
            source: match.source,
          };
        }
        return msg;
      })
    );
 
    // Show all previous businessData
    const restored = businessData.map((item: any, i: number) => ({
      id: `restored-${i}`,
      text: item.query,
      sender: 'user',
      response: item.response,
      source: item.source,
    }));
    setMessages((prev) => [...restored, ...prev]);
  }, [businessData]);
 
  const handleQuery = async (query: string) => {
    setLoadingResponseFor(query);
    await fetchAiQuery(query, dispatch);
    const token =window.localStorage.getItem('accessToken') || '';
    if(!token){
      const data: any = sessionStorage.getItem('LocalAiData');
      const LocalAiData = data && JSON?.parse(data);
      setBusinessData(LocalAiData)
    }

  };
 
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;
 
    const message: Message = {
      id: Date.now().toString(),
      text: newMessage.trim(),
      sender: 'user',
    };
 
    setMessages((prev) => [...prev, message]);
    await handleQuery(newMessage.trim());
    setNewMessage('');
  };
 
  const formatSummary = (text: string) => {
    const lines = text?.split('\n');
    return lines?.map((line, index) => {
      const urlMatch = line?.match(/\(([^)]+)\)/);
      if (urlMatch) {
        const url = urlMatch[1];
        const parts = line?.split(urlMatch[0]);
        return (
          <div key={index} className="mb-2">
            {parts[0]}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
              style={{ overflowWrap: 'anywhere' }}
            >
              {url}
            </a>
            {parts[1]}
          </div>
        );
      }
      return (
        <div key={index} className="mb-2">
          {line}
        </div>
      );
    });
  };
 
  const renderMessageContent = (msg: Message) => {
    if (msg.source === 'elasticsearch' && Array.isArray(msg.response)) {
      const maxDisplay = 5;
      const visibleProducts:any = msg.response.slice(0, maxDisplay);
      return (
        <div className="message-content">
          {visibleProducts?.map((product: any, index: number) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                borderBottom: '1px solid #ccc',
                padding: '6px 0',
              }}
            >
              {/* Product Image */}
              {product._source?.image && (
                <img
                  src={product._source.image}
                  alt={product._source.name || 'Product Image'}
                  style={{
                    width: 40,
                    height: 40,
                    objectFit: 'cover',
                    marginRight: 8,
                    borderRadius: 4,
                  }}
                />
              )}
 
              <div>
                {/* Product Name */}
                <a
                  href={`/product/${product._id}`}
                  className="product-link"
                  style={{
                    textDecoration: 'underline',
                    color: '#007bff',
                    display: 'block',
                  }}
                >
                  {product._source?.name || 'Unnamed Product'}
                </a>
 
                {/* Unit Price */}
                {product._source?.unitPrice && (
                  <span style={{ fontSize: 12, color: '#555' }}>
                    ${product._source.unitPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
          ))}
          {msg.response.length > maxDisplay && (
            <div style={{ marginTop: '10px', textAlign: 'center' }}>
              <a
                href="/ai-product"
                style={{ textDecoration: 'underline', color: 'black' }}
              >
                See more
              </a>
            </div>
          )}
        </div>
      );
    } else if (msg.source === 'gpt') {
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
            <div
              className={`message ${
                msg.sender === 'user' ? 'user-message' : 'ai-message'
              }`}
            >
              <div className="message-content">{msg.text}</div>
            </div>
            {msg.response ? (
              <div className="message ai-message">
                {renderMessageContent(msg)}
              </div>
            ) : loadingResponseFor === msg.text ? (
              <div className="message ai-message italic text-muted">
                <div className="message-content">Thinking...</div>
              </div>
            ) : null}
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
          onClick={handleSendMessage}
          disabled={!newMessage.trim()}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};
 
export default ChatWindow;