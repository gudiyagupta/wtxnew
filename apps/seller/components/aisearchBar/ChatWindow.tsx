'use client';
// third-party
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Copy, Headphones, ArrowRight, Mic, MicOff, ExternalLink, FileText } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import parse from 'html-react-parser';
// query
import { fetchAiQuery, formatSummary, GetAiHistory } from 'apps/seller/utils';
// route config
import { getRouteConfig, VOICE_NAVIGATION_ROUTES } from 'apps/seller/utils/voiceNavigationRoutes';
import AnalyzingIndicator from 'apps/seller/components/analyzer-loader/AnalyzingIndicator';
// css
import './searchBar.css';
import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

interface ZendeskArticle {
  title: string;
  score: number;
  url: string;
  snippet: string;
}

interface NavigationData {
  escalation: boolean;
  message: string;
  instructions: {
    redirect: boolean;
    redirect_path?: string;
  };
  matched_route?: string;
}

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  response?: any;
  source?: 'gpt' | 'rag';
  intent?: any;
  prompts?: string[];
  navigation?: NavigationData;
  sessionId?: string;
  // API sends this as a JSON-encoded string or an array, at the top level of the
  // message — NOT under navigation.zendesk_articles (that field is never populated).
  zendesk?: string | ZendeskArticle[] | null;
}

// The API sends `zendesk` as a JSON-encoded string; normalize to an array either way.
const parseZendeskArticles = (raw: Message['zendesk']): ZendeskArticle[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

interface ChatWindowProps {
  initialMessage: string;
  onClose: () => void;
  setsearchQuery: (query: string) => void;
  showHistoryOnly?: boolean;
  forceBottomRight?: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  initialMessage,
  onClose,
  setsearchQuery,
  showHistoryOnly = false,
  forceBottomRight = false,
}) => {
  const CHAT_HISTORY_FLAG = 'seller_ai_has_conversation';
  const pathname = usePathname();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [loadingResponseFor, setLoadingResponseFor] = useState<string | null>(
    null
  );
  const [currentPrompts, setCurrentPrompts] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasScrolledInitiallyRef = useRef(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const baseMessageRef = useRef<string>(''); // Store message before speech started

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
    if (pathname === '/' && !forceBottomRight) {
      // Home page: top-left with margin
      return { x: marginLeft, y: marginTop * 4 };
    } else {
      // Other pages (or forced): bottom-right with margin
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

  const screenW = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const screenH = typeof window !== 'undefined' ? window.innerHeight : 768;
  const responsiveWidth = Math.min(chatWindowWidth, screenW - 20);
  const responsiveHeight = Math.min(chatWindowHeight, screenH - marginBottom - 20);

  const chatStyle: any = forceBottomRight
    ? {
        position: 'fixed',
        right: 10,
        bottom: marginBottom,
        width: responsiveWidth,
        height: responsiveHeight,
        zIndex: 9999,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: isDragging ? 'none' : 'auto',
      }
    : {
        position: 'fixed',
        left: position.x,
        top: position.y,
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: isDragging ? 'none' : 'auto',
        zIndex: 9999,
      };

  useEffect(() => {
    if (!historyLoaded) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: hasScrolledInitiallyRef.current ? 'smooth' : 'auto',
    });
    hasScrolledInitiallyRef.current = true;
  }, [messages, historyLoaded]);

  // Fetch history on mount if user is logged in
  useEffect(() => {
    const authToken =
      typeof window !== 'undefined' ? Cookies.get('accessToken') : '';
    if (authToken) {
      GetAiHistory().then((history) => {
        setMessages(history);
        if (history?.length && typeof window !== 'undefined') {
          localStorage.setItem(CHAT_HISTORY_FLAG, '1');
        }
        setHistoryLoaded(true);
      });
    } else {
      setHistoryLoaded(true);
    }
  }, []);

  // Set initial message in the chat and trigger a query to fetch data
  useEffect(() => {
    if (historyLoaded && !showHistoryOnly && initialMessage) {
      handleSendMessage(initialMessage);
      setsearchQuery('');
    } else if (historyLoaded && showHistoryOnly) {
      // Just clear the search query if showing history only
      setsearchQuery('');
    }
    // eslint-disable-next-line
  }, [historyLoaded, initialMessage, setsearchQuery, showHistoryOnly]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          // Store the current message before speech starts
          setNewMessage((prev) => {
            baseMessageRef.current = prev;
            return prev;
          });
        };

        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          // Process all results
          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          // Combine base message with new transcript
          const speechText = (finalTranscript || interimTranscript).trim();
          const baseText = baseMessageRef.current.trim();
          const combinedText = baseText 
            ? `${baseText} ${speechText}`
            : speechText;

          setNewMessage(combinedText);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          baseMessageRef.current = '';
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            toast.error('Microphone access denied. Please enable microphone permissions.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
          baseMessageRef.current = '';
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
        console.warn('Speech recognition not supported in this browser');
      }
    }
  }, []);

  const handleCopy = (htmlString: string, index: number) => {
    // Create a temporary DOM element to extract text content
    const tempElement = document.createElement('div');
    tempElement.innerHTML = htmlString;

    const plainText = tempElement.innerText; // This removes HTML tags

    navigator.clipboard.writeText(plainText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  // Function to get route key from pathname
  const getRouteKeyFromPathname = (path: string): string | undefined => {
    // Find the route key that matches the current pathname
    const routes = Object.entries(VOICE_NAVIGATION_ROUTES);
    const matchedRoute = routes.find(([_, config]) => config.path === path);
    return matchedRoute?.[0];
  };

  // Function to call the ai query and fetch data (GPT only)
  const handleQuery = async (query: string) => {
    setLoadingResponseFor(query);
    try {
      // Get the route key from pathname (e.g., /app/rfq -> rfq_dashboard)
      const currentPage = getRouteKeyFromPathname(pathname);
      
      const res = await fetchAiQuery(query, currentPage);
      
      // Update current prompts if they exist in the response
      if (res.prompts && res.prompts.length > 0) {
        setCurrentPrompts(res.prompts);
      }
      
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          text: res.response,
          sender: 'ai',
          response: res.response,
          source: res.source,
          intent: res.intent,
          prompts: res.prompts,
          navigation: res.navigation,
          sessionId: res.sessionId,
          zendesk: res.zendesk,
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

    if (typeof window !== 'undefined') {
      localStorage.setItem(CHAT_HISTORY_FLAG, '1');
    }

    const message: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
    };

    setMessages((prev) => [...prev, message]);
    await handleQuery(messageText);
    if (!msg) setNewMessage('');
  };

  // Handle suggestion prompt click
  const handlePromptClick = (prompt: string) => {
    setCurrentPrompts([]); // Clear prompts when one is clicked
    handleSendMessage(prompt);
  };

  // Handle Connect with Support button click
  const handleSupportClick = () => {
    // Navigate to support/disputes page or open support modal
    router.push('/app/disputes');
  };

  // Handle redirect button click
  const handleRedirectClick = (redirectPath: string) => {
    const routeConfig = getRouteConfig(redirectPath);
    if (routeConfig) {
      // Check if user is logged in
      const authToken =
        typeof window !== 'undefined' ? Cookies.get('accessToken') : '';
      
      if (!authToken) {
        // Store redirect path in sessionStorage for post-login redirect
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('aiRedirectPath', routeConfig.path);
        }
        onClose()
        // Redirect to login
        router.push('/login');
      } else {
        // User is logged in, proceed with redirect
        router.push(routeConfig.path);
        onClose()
      }
    }
  };

  // Handle microphone button click
  const handleMicClick = () => {
    if (!speechSupported) {
      toast.error('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      // Stop listening
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      // Start listening
      try {
        recognitionRef.current?.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
      }
    }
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
          {parse(msg.response || '')}
          
          {/* Zendesk help article thumbnails - only for non-escalated responses */}
          {!msg?.navigation?.escalation && parseZendeskArticles(msg?.zendesk).length > 0 && (
            <div className="zendesk-thumbnail-section">
              <div className="zendesk-thumbnail-grid">
                {parseZendeskArticles(msg?.zendesk).map((article, idx) => (
                  <a
                    key={idx}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zendesk-thumbnail-card"
                  >
                    <div className="zendesk-thumbnail-media">
                      <div className="zendesk-thumbnail-icon">
                        <FileText size={20} />
                      </div>
                    </div>
                    <div className="zendesk-thumbnail-body">
                      <h6 className="zendesk-thumbnail-title">{article.title}</h6>
                      <p className="zendesk-thumbnail-snippet">{article.snippet}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
          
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

    if (msg.source === 'gpt' || msg.source === 'rag') {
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
          {parse(msg.response || '')}
          
          {/* Zendesk help article thumbnails - only for non-escalated responses */}
          {!msg?.navigation?.escalation && parseZendeskArticles(msg?.zendesk).length > 0 && (
            <div className="zendesk-thumbnail-section">
              <div className="zendesk-thumbnail-grid">
                {parseZendeskArticles(msg?.zendesk).map((article, idx) => (
                  <a
                    key={idx}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="zendesk-thumbnail-card"
                  >
                    <div className="zendesk-thumbnail-media">
                      <div className="zendesk-thumbnail-icon">
                        <FileText size={20} />
                      </div>
                    </div>
                    <div className="zendesk-thumbnail-body">
                      <h6 className="zendesk-thumbnail-title">{article.title}</h6>
                      <p className="zendesk-thumbnail-snippet">{article.snippet}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
          
          {/* Connect with Support Button - Show when escalation is true */}
          {msg.navigation?.escalation && (
            <button 
              className="support-button"
              onClick={handleSupportClick}
            >
              <Headphones className="support-icon" />
              Connect with Support
            </button>
          )}
          
          {/* Redirect Button - Show only if redirect is true and route exists in voiceNavigationRoutes */}
          {msg.navigation?.instructions?.redirect && 
           msg.navigation?.instructions?.redirect_path && 
           getRouteConfig(msg.navigation.instructions.redirect_path) && (
            <button 
              className="redirect-button"
              onClick={() => handleRedirectClick(msg.navigation!.instructions.redirect_path!)}
            >
              Go to {msg.navigation.instructions.redirect_path.replace(/_/g, ' ')}
              <ArrowRight size={18} />
            </button>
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

  // We'll handle dragging only on header (drag handle)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (forceBottomRight && typeof window !== 'undefined' && window.innerWidth <= 480) return;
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
        {!historyLoaded && (
          <div className="chat-history-skeleton" aria-hidden="true">
            <div className="skeleton-bubble skeleton-bubble--ai" />
            <div className="skeleton-bubble skeleton-bubble--user" />
            <div className="skeleton-bubble skeleton-bubble--ai" />
          </div>
        )}
        {historyLoaded && messages.map((msg, index) => (
          <React.Fragment key={msg.id}>
            {msg.sender === 'user' ? (
              <div className="message user-message" translate="no">
                <div className="message-content">{msg.text}</div>
              </div>
            ) : msg.source === 'gpt' || msg.source === 'rag' || msg.intent ? (
              <div className="message ai-message">
                {renderMessageContent(msg, index)}
              </div>
            ) : (
              <div className="message ai-message">
                <div className="message-content">{msg.text}</div>
              </div>
            )}
            {loadingResponseFor === msg.text && (
              <div className="message ai-message ai-analyzing-message">
                <div className="message-content">
                  <AnalyzingIndicator />
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestion Prompts Section - Above Input Field */}
      {currentPrompts.length > 0 && (
        <div className="suggestion-prompts-container">
          {currentPrompts.map((prompt, idx) => (
            <button
              key={idx}
              className="suggestion-prompt-btn"
              onClick={() => handlePromptClick(prompt)}
              disabled={!!loadingResponseFor}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder={isListening ? 'Listening...' : 'Type your message...'}
          className="form-control"
          disabled={!!loadingResponseFor}
        />
        <button
          className={`mic-btn ${isListening ? 'listening' : ''}`}
          onClick={handleMicClick}
          disabled={!!loadingResponseFor}
          title={isListening ? 'Stop recording' : 'Start voice input'}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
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
