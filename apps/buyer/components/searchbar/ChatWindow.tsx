'use client';
// third-party
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, ExternalLink, Star, Eye } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import parse from 'html-react-parser';
import { usePathname } from 'next/navigation';
import { Copy } from 'lucide-react';
// custom
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import BusinessCard from '../buisnessCard/BusinessCard';
import PackageDetailCard from '../buisnessCard/PackageDetailCard';
import SupplierMatchingCard from '../cards/supplier-matching-card';
import { WTX_NO_IMAGE } from 'apps/buyer/constants/error_constants';
// css
import './searchBar.css';
import Cookies from 'js-cookie';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  response?: any;
  source?: 'elasticsearch' | 'gpt' | 'dynamodb' | 'supplier-matching';
  intent?: any;
  sessionId?: string;
  matched_suppliers?: any[];
  current_step?: string;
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
  const dispatch = useDispatch();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [businessData, setBusinessData] = useState<any>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [loadingResponseFor, setLoadingResponseFor] = useState<string | null>(
    null
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const token = Cookies.get('accessToken') || '';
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

  useEffect(() => {
    if (token && AiData?.length > 0) {
      setBusinessData(AiData);
    }
  }, [AiData]);

  // This effect runs when the component mounts or when the initialMessage prop changes
  // It sets the initial message in the chat and triggers a query to fetch data
  useEffect(() => {
    if (initialMessage) {
      const initialUserMessage: Message = {
        id: Date.now().toString(),
        text: initialMessage,
        sender: 'user',
      };
      setMessages([initialUserMessage]);
      handleQuery(initialMessage);
      setsearchQuery('');
    }
  }, [initialMessage]);

  useEffect(() => {
    if (!businessData || businessData?.length === 0) return;

    console.log('BusinessData updated:', businessData);

    setMessages((prevMessages) => {
      // Find the most recent message without a response
      const lastMessageWithoutResponse = prevMessages
        .filter(msg => msg.sender === 'user' && !msg.response)
        .pop();


      if (lastMessageWithoutResponse) {
        // Find the most recent business data item that matches the last query
        const match = businessData
          .filter((item: any) => 
            item?.query?.trim().toLowerCase() === lastMessageWithoutResponse.text?.trim().toLowerCase()
          )
          .pop(); // Get the most recent match


        if (match) {
          setLoadingResponseFor(null);
          return prevMessages.map((msg) => {
            if (msg.id === lastMessageWithoutResponse.id) {
              return {
                ...msg,
                response: match?.response,
                source: match?.source,
                intent: match?.intent,
                sessionId: match?.sessionId,
                matched_suppliers: match?.matched_suppliers,
                current_step: match?.current_step,
              };
            }
            return msg;
          });
        }
      }

      return prevMessages;
    });

    // Show all previous businessData for loggedIn user (only on initial load)
    if (token && messages.length === 0) {
      setMessages((prevMessages) => {
        const existingTexts = new Set(
          prevMessages?.map((msg) => msg?.text?.trim().toLowerCase())
        );
        const restored = businessData
          .filter(
            (item: any) => !existingTexts?.has(item?.query.trim().toLowerCase())
          )
          .map((item: any, i: number) => ({
            id: `restored-${i}`,
            text: item?.query,
            sender: 'user',
            response: item?.response,
            source: item?.source,
            intent: item?.intent,
            sessionId: item?.sessionId,
            matched_suppliers: item?.matched_suppliers,
            current_step: item?.current_step,
          }));

        return [...restored, ...prevMessages];
      });
    }
  }, [businessData]);

  // function to call the ai query and fetch data
  const handleQuery = async (query: string) => {
    setLoadingResponseFor(query);
    await fetchAiQuery(query, dispatch);
    if (!token) {
      const data: any = sessionStorage.getItem('LocalAiData');
      const LocalAiData = data && JSON?.parse(data);
      setBusinessData(LocalAiData);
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

  const handleCopy = (htmlString: string, index: number) => {
    // Create a temporary DOM element to extract text content
    const tempElement = document.createElement('div');
    tempElement.innerHTML = htmlString;

    const plainText = tempElement.innerText; // This removes HTML tags

    navigator.clipboard.writeText(plainText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  // Extract suggestions from response content
  const extractSuggestionsFromResponse = (response: string) => {
    const emRegex = /<em>(.*?)<\/em>/g;
    const suggestions: string[] = [];
    let match;
    
    while ((match = emRegex.exec(response)) !== null) {
      let suggestion = match[1].trim();
      
      // Remove "Example:" prefix if present
      if (suggestion.toLowerCase().startsWith('example:')) {
        suggestion = suggestion.substring(8).trim();
      }
      
      // Remove quotes if present
      suggestion = suggestion.replace(/^['"]|['"]$/g, '');
      
      if (suggestion) {
        // Handle Yes/No cases - split into separate buttons
        if (suggestion.toLowerCase().includes('reply') && suggestion.toLowerCase().includes('yes') && suggestion.toLowerCase().includes('no')) {
          suggestions.push('Yes');
          suggestions.push('No');
        } else {
          suggestions.push(suggestion);
        }
      }
    }
    
    return suggestions;
  };

  // Get clean query value for suggestion click
  const getCleanSuggestionValue = (suggestion: string) => {
    // Handle Yes/No cases specially
    if (suggestion.toLowerCase() === 'yes') {
      return 'yes';
    }
    if (suggestion.toLowerCase() === 'no') {
      return 'no';
    }
    
    // For other suggestions, extract the actual value
    let cleanValue = suggestion.trim();
    
    // Remove "Example:" prefix if present
    if (cleanValue.toLowerCase().startsWith('example:')) {
      cleanValue = cleanValue.substring(8).trim();
    }
    
    // Remove quotes if present
    cleanValue = cleanValue.replace(/^['"]|['"]$/g, '');
    
    return cleanValue;
  };

  // Handle suggestion clicks
  const handleSuggestionClick = async (suggestion: string) => {
    const cleanValue = getCleanSuggestionValue(suggestion);
    
    // Add the suggestion as a new chat item
    const message: Message = {
      id: Date.now().toString(),
      text: cleanValue,
      sender: 'user',
    };

    setMessages((prev) => [...prev, message]);
    await handleQuery(cleanValue);
  };

  // this function renders the message content based on the source of the response
  // if the source is elasticsearch, it displays product details, otherwise it formats the summary from gpt
  const renderMessageContent = (msg: Message, index: any) => {
    const maxDisplay = 5;

    // ElasticSearch Products
    if (msg?.source === 'elasticsearch' && Array.isArray(msg?.response)) {
      const visibleProducts: any = msg.response.slice(0, maxDisplay);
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
              {/* {product._source?.image && ( */}
              <img
                src={
                  product?._source?.image
                    ? product?._source?.image
                    : WTX_NO_IMAGE
                }
                alt={product?._source?.name || 'Product Image'}
                style={{
                  width: 40,
                  height: 40,
                  objectFit: 'cover',
                  marginRight: 8,
                  borderRadius: 4,
                }}
              />
              {/* )} */}

              <div>
                {/* Product Name */}
                <a
                  href={`/product/${product?._id}`}
                  className="product-link"
                  style={{
                    textDecoration: 'underline',
                    color: '#007bff',
                    display: 'block',
                  }}
                >
                  {product?._source?.name || 'Unnamed Product'}
                </a>
                Unit Price
                {!isNaN(Number(product?._source?.unitPrice)) && (
                  <span style={{ fontSize: 12, color: '#555' }}>
                    ${Number(product?._source.unitPrice).toFixed(2)}
                  </span>
                )}
                {/* {product._source?.unitPrice && (
                  <span style={{ fontSize: 12, color: '#555' }}>
                    ${product._source?.unitPrice&& product._source?.unitPrice?.toFixed(2)}
                  </span>
                )} */}
              </div>
            </div>
          ))}
          {msg?.response?.length > maxDisplay && (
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
    }

    // GPT Response
    if (msg.source === 'gpt') {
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

    // Supplier Matching Response
    if (msg.source === 'supplier-matching') {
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
          
          {/* Show suggestions if available */}
          {extractSuggestionsFromResponse(msg?.response).length > 0 && (
            <div className="suggestions-container">
              {extractSuggestionsFromResponse(msg?.response).map((suggestion, suggestionIdx) => (
                <button
                  key={suggestionIdx}
                  className="suggestion-button"
                  onClick={() => handleSuggestionClick(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          
          {/* Show supplier cards if matched_suppliers exist */}
          {msg?.matched_suppliers && msg.matched_suppliers.length > 0 && (
            <div className="suppliers-container">
              {msg.matched_suppliers.map((supplier: any, supplierIdx: number) => (
                <SupplierMatchingCard key={`${msg.id}-${supplier.id}-${supplierIdx}`} supplier={supplier} index={supplierIdx} />
              ))}
            </div>
          )}
        </div>
      );
    }

    // DynamoDB Business Cards
    if (
      (msg?.intent === 'Gox' || msg?.intent === 'ppd') &&
      msg?.source === 'dynamodb'
    ) {
      return (
        <div
          className="message-content bg-light p-3 rounded mt-2"
          style={{ maxHeight: '300px', overflowY: 'auto' }}
        >
          {msg?.response?.map((business: any, index: number) => {
            return (
              <>
                <div
                  key={`dynamo-${index}`}
                  className="mb-3"
                  onClick={() => {
                    if (msg?.intent === 'ppd' && msg?.source === 'dynamodb') {
                      if (token) {
                        window.location.href = '/app/rfq/raise-rfq-ppd';
                      } else {
                        window.location.href = '/login';
                      }
                    }
                  }}
                >
                  <BusinessCard
                    name={business?.businessName}
                    rating={business?.averageRating}
                    phone={
                      msg.intent === 'Gox' ? business?.phoneNo : business?.phone
                    }
                  />
                </div>
              </>
            );
          })}
        </div>
      );
    }
    if (
      (msg?.intent === 'price-comparison-product' ||
        msg?.intent === 'price-comparison') &&
      msg?.source === 'dynamodb'
    ) {
      return (
        <div
          className="message-content bg-light p-3 rounded mt-2"
          style={{ maxHeight: '300px', overflowY: 'auto' }}
        >
          {Array.isArray(msg?.response) ? (
            msg.response.map((PackageData: any, index: number) => (
              <div key={`dynamo-${index}`} className="mb-3">
                <PackageDetailCard
                  packageName={PackageData?.packageName}
                  dimensions={
                    PackageData?.packageDimensions
                      ? `${PackageData?.packageDimensions?.length}x${PackageData?.packageDimensions?.width}x${PackageData?.packageDimensions?.height} ${PackageData?.packageDimensions?.dimensionUnit}`
                      : ''
                  }
                  weightRange={`${PackageData?.minWeight} - ${PackageData?.maxWeight}`}
                  pricePerWeight={PackageData?.pricePerWeight}
                  transitTime={PackageData?.transitEstimatedDays}
                  shipmentType={PackageData?.shipmentType}
                  fuelCharge={PackageData?.fuelCharge}
                  flightType={PackageData?.flightType}
                  priority={PackageData?.priority}
                  truckType={PackageData?.truckType}
                  freightType={PackageData?.frieghtType}
                />
              </div>
            ))
          ) : (
            <p>{msg.response}</p>
          )}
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

  // handle dragging only on header (drag handle)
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
            <div
              className={`message ${
                msg.sender === 'user' ? 'user-message' : 'ai-message'
              }`}
            >
              <div className="message-content" translate="no">
                {msg.text}
              </div>
            </div>
            {msg.response ? (
              <div className="message ai-message">
                {renderMessageContent(msg, index)}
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
          disabled={!!loadingResponseFor}
        />
        <button
          className="send-btn"
          onClick={handleSendMessage}
          disabled={!newMessage.trim() || !!loadingResponseFor}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
