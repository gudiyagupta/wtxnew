'use client';
// third-party
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, ExternalLink, Star, Eye, Copy, Mic, MicOff, Headphones, ArrowRight, FileText } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import parse from 'html-react-parser';
import { usePathname, useRouter } from 'next/navigation';
// custom
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import BusinessCard from '../buisnessCard/BusinessCard';
import PackageDetailCard from '../buisnessCard/PackageDetailCard';
import SupplierMatchingCard from '../cards/supplier-matching-card';
import { WTX_NO_IMAGE } from 'apps/buyer/constants/error_constants';
import { getRouteConfig, VOICE_NAVIGATION_ROUTES } from 'apps/buyer/utils/voiceNavigationRoutes';
import AnalyzingIndicator from 'apps/buyer/components/analyzer-loader/AnalyzingIndicator';
// css
import './searchBar.css';
import Cookies from 'js-cookie';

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
  source?: 'elasticsearch' | 'gpt' | 'rag' | 'dynamodb' | 'supplier-matching';
  intent?: any;
  sessionId?: string;
  matched_suppliers?: any[];
  current_step?: string;
  suggestions?: string[];
  extract_text?: any;
  prompts?: string[];
  navigation?: NavigationData;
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
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  initialMessage,
  onClose,
  setsearchQuery,
}) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const router = useRouter();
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
  const [currentPrompts, setCurrentPrompts] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(!!Cookies.get('accessToken'));
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasScrolledInitiallyRef = useRef(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const baseMessageRef = useRef<string>('');
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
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
    if (isHistoryLoading) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: hasScrolledInitiallyRef.current ? 'smooth' : 'auto',
    });
    hasScrolledInitiallyRef.current = true;
  }, [messages, isHistoryLoading]);

  useEffect(() => {
    if (token && AiData?.length > 0) {
      setBusinessData(AiData);
    }
  }, [AiData]);

  useEffect(() => {
    if (!token) {
      const data = sessionStorage.getItem('LocalAiData');
      const LocalAiData = data ? JSON.parse(data) : [];
      if (LocalAiData?.length > 0) {
        setBusinessData(LocalAiData);
      }
    }
  }, [token]);

  // Ensure logged-in user chat history API is hit when chat window opens
  useEffect(() => {
    if (!token) return;
    setIsHistoryLoading(true);
    (async () => {
      try {
        await GetAiHistory(dispatch);
      } finally {
        setIsHistoryLoading(false);
      }
    })();
  }, [token, dispatch]);

  // This effect runs when the component mounts or when the initialMessage prop changes
  // It sets the initial message in the chat and triggers a query to fetch data
  useEffect(() => {
    if (initialMessage) {
      const initialUserMessage: Message = {
        id: Date.now().toString(),
        text: initialMessage,
        sender: 'user',
      };
      setMessages((prevMessages) => [...prevMessages, initialUserMessage]);
      handleQuery(initialMessage);
      setsearchQuery('');
    }
  }, [initialMessage]);

  const startRecordingTimer = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
    }
    setRecordingSeconds(0);
    recordingTimerRef.current = setInterval(() => {
      setRecordingSeconds((s) => s + 1);
    }, 1000);
  }, []);

  const stopRecordingTimer = useCallback(() => {
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    setRecordingSeconds(0);
  }, []);

  // Keep stable refs so recognition event handlers always call the latest version
  const startTimerRef = useRef(startRecordingTimer);
  const stopTimerRef = useRef(stopRecordingTimer);
  useEffect(() => { startTimerRef.current = startRecordingTimer; }, [startRecordingTimer]);
  useEffect(() => { stopTimerRef.current = stopRecordingTimer; }, [stopRecordingTimer]);

  // Tracks whether the user explicitly stopped (to prevent auto-restart on stop)
  const manualStopRef = useRef(false);
  // Tracks accumulated final transcript across restarts
  const accumulatedTranscriptRef = useRef('');

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setIsListening(true);
          // Only start the timer on the very first start, not on restarts
          if (!recordingTimerRef.current) {
            startTimerRef.current();
          }
          if (!baseMessageRef.current) {
            setNewMessage((prev) => {
              baseMessageRef.current = prev;
              return prev;
            });
          }
        };

        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          if (finalTranscript) {
            accumulatedTranscriptRef.current += (accumulatedTranscriptRef.current ? ' ' : '') + finalTranscript.trim();
          }

          const liveText = (accumulatedTranscriptRef.current + (interimTranscript ? ' ' + interimTranscript : '')).trim();
          const baseText = baseMessageRef.current.trim();
          const combinedText = baseText ? `${baseText} ${liveText}` : liveText;

          setNewMessage(combinedText);
        };

        recognition.onerror = (event: any) => {
          // 'no-speech' is non-fatal — we restart below in onend
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            console.error('Microphone access denied:', event.error);
            manualStopRef.current = true;
            setIsListening(false);
            stopTimerRef.current();
            baseMessageRef.current = '';
            accumulatedTranscriptRef.current = '';
            alert('Microphone access denied. Please enable microphone permissions.');
          }
        };

        // onend fires when the browser auto-stops (silence/timeout).
        // If the user has NOT manually stopped, restart immediately to keep recording alive.
        recognition.onend = () => {
          if (manualStopRef.current) {
            // User explicitly stopped — clean up fully
            manualStopRef.current = false;
            setIsListening(false);
            stopTimerRef.current();
            baseMessageRef.current = '';
            accumulatedTranscriptRef.current = '';
          } else {
            // Auto-stopped by browser — restart to keep WhatsApp-style continuous recording
            try {
              recognition.start();
            } catch {
              // If restart fails (already started race), just leave it
            }
          }
        };

        recognitionRef.current = recognition;
      } else {
        setSpeechSupported(false);
        console.warn('Speech recognition not supported in this browser');
      }
    }
  }, []);

  useEffect(() => {
    if (!businessData || businessData?.length === 0) return;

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
                suggestions: match?.suggestions,
                extract_text: match?.extract_text,
                prompts: match?.prompts,
                navigation: match?.navigation,
                zendesk: match?.zendesk,
              };
            }
            return msg;
          });
        }
      }

      return prevMessages;
    });

    // Show all previous businessData for loggedIn user
    if (token) {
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
            suggestions: item?.suggestions,
            extract_text: item?.extract_text,
            prompts: item?.prompts,
            navigation: item?.navigation,
            zendesk: item?.zendesk,
          }));

        return [...restored, ...prevMessages];
      });
    }
  }, [businessData]);

  // function to call the ai query and fetch data
  // Function to get route key from pathname
  const getRouteKeyFromPathname = (path: string): string | undefined => {
    const routes = Object.entries(VOICE_NAVIGATION_ROUTES);
    const matchedRoute = routes.find(([_, config]) => config.path === path);
    return matchedRoute?.[0];
  };

  const handleQuery = async (query: string) => {
    setLoadingResponseFor(query);
    const currentPage = getRouteKeyFromPathname(pathname);
    const response = await fetchAiQuery(query, dispatch, currentPage);
    
    // Update current prompts if they exist in the response
    if (response?.prompts && response.prompts.length > 0) {
      setCurrentPrompts(response.prompts);
    }
    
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

  // Handle suggestion prompt click
  const handlePromptClick = (prompt: string) => {
    setCurrentPrompts([]); // Clear prompts when one is clicked
    setNewMessage(prompt);
    const message: Message = {
      id: Date.now().toString(),
      text: prompt,
      sender: 'user',
    };
    setMessages((prev) => [...prev, message]);
    handleQuery(prompt);
  };

  // Handle Connect with Support button click
  const handleSupportClick = () => {
    router.push('/app/disputes');
  };

  // Handle redirect button click
  const handleRedirectClick = (redirectPath: string) => {
    const routeConfig = getRouteConfig(redirectPath);
    if (routeConfig) {
      router.push(routeConfig.path);
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Handle microphone button click
  const handleMicClick = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      // Mark as manual stop so onend does not restart
      manualStopRef.current = true;
      recognitionRef.current?.stop();
    } else {
      // Reset accumulated state before a fresh recording session
      accumulatedTranscriptRef.current = '';
      baseMessageRef.current = '';
      manualStopRef.current = false;
      try {
        recognitionRef.current?.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
        stopTimerRef.current();
      }
    }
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

  // Handle suggestion clicks
  const handleSuggestionClick = async (suggestion: string) => {
    // Add the suggestion as a new chat item
    const message: Message = {
      id: Date.now().toString(),
      text: suggestion,
      sender: 'user',
    };

    setMessages((prev) => [...prev, message]);
    await handleQuery(suggestion);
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

    // Supplier Matching Response
    if (msg.intent === 'Supplier-Matching') {      
      return (
        <div className="message-content max-width">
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
          
          {/* Show suggestions if available from suggestions array */}
          {Array.isArray(msg?.suggestions) && msg.suggestions.length > 0 && (
            <div className="suggestions-container">
              {msg.suggestions.map((suggestion, suggestionIdx) => (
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

    // GPT Response (Generic - checked after specific intents)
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
          {parse(msg?.response || '')}
          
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
        {isHistoryLoading && (
          <div className="chat-history-skeleton" aria-hidden="true">
            <div className="skeleton-bubble skeleton-bubble--ai" />
            <div className="skeleton-bubble skeleton-bubble--user" />
            <div className="skeleton-bubble skeleton-bubble--ai" />
          </div>
        )}
        {!isHistoryLoading && messages.map((msg, index) => (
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
              <div className="message ai-message ai-analyzing-message">
                <div className="message-content">
                  <AnalyzingIndicator />
                </div>
              </div>
            ) : null}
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

      <div className={`chat-input${isListening ? ' chat-input--recording' : ''}`}>
        {isListening ? (
          <>
            <div className="recording-indicator">
              <span className="recording-dot" />
              <span className="recording-timer">{formatRecordingTime(recordingSeconds)}</span>
              <div className="recording-waveform" aria-hidden="true">
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
                <span className="wv-bar" />
              </div>
            </div>
            <button
              className="mic-btn listening"
              onClick={handleMicClick}
              title="Stop recording"
            >
              <MicOff size={20} />
            </button>
          </>
        ) : (
          <>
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
              className="mic-btn"
              onClick={handleMicClick}
              disabled={!!loadingResponseFor}
              title="Start voice input"
            >
              <Mic size={20} />
            </button>
            <button
              className="send-btn"
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || !!loadingResponseFor}
            >
              <Send size={20} />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatWindow;
