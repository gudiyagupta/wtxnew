'use client';
// third party
import React, { useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Package, Building2, Send, Copy, Mic, MicOff, Headphones, ArrowRight, FileText } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import parse from 'html-react-parser';
// custom
import { fetchAiQuery, GetAiHistory } from 'apps/buyer/utils/functions';
import AnalyzingIndicator from 'apps/buyer/components/analyzer-loader/AnalyzingIndicator';
import BusinessCard from 'apps/buyer/components/buisnessCard/BusinessCard';
import PackageDetailCard from 'apps/buyer/components/buisnessCard/PackageDetailCard';
import SupplierMatchingCard from 'apps/buyer/components/cards/supplier-matching-card';
import { getRouteConfig, VOICE_NAVIGATION_ROUTES } from 'apps/buyer/utils/voiceNavigationRoutes';
// css
import '../ai-product/productStyle.css';
import './businessResearch.css';
import 'apps/buyer/components/searchbar/searchBar.css';
import Cookies from 'js-cookie';

interface NavigationData {
  escalation: boolean;
  message: string;
  instructions: {
    redirect: boolean;
    redirect_path?: string;
  };
  matched_route?: string;
}

interface ZendeskArticle {
  title: string;
  score: number;
  url: string;
  snippet: string;
}

type ChatItem = {
  query: string;
  response: any;
  source: string;
  loading?: boolean;
  intent?: string;
  sessionId?: string;
  matched_suppliers?: any[];
  current_step?: string;
  suggestions?: string[];
  extract_text?: any;
  prompts?: string[];
  navigation?: NavigationData;
  zendesk?: string | ZendeskArticle[] | null;
};

// The API sends `zendesk` as a JSON-encoded string; normalize to an array either way.
const parseZendeskArticles = (raw: ChatItem['zendesk']): ZendeskArticle[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const AiBuisness = () => {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useDispatch();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const [chatHistory, setChatHistory] = useState<ChatItem[]>([]);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [isPending, setIsPending] = useState<boolean>(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const latestRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const baseMessageRef = useRef<string>('');
  const isInitialLoadRef = useRef<boolean>(true);
  const isLoadingHistoryRef = useRef<boolean>(false);
  const buisnessSearch = chatHistory?.filter(
    (item: any) =>
      item?.source === 'gpt' ||
      item?.source === 'rag' ||
      item?.intent === 'Supplier-Matching'
  );

  const getToken = () => typeof window !== 'undefined' ? Cookies.get('accessToken') || '' : '';

  useEffect(() => {
    const token = getToken();
    const localData = JSON.parse(
      sessionStorage.getItem('LocalAiData') || 'null'
    );
    const initial = token ? AiData : localData;

    if (initial?.length > 0) {
      isLoadingHistoryRef.current = true;
      setChatHistory(initial);
    }

    setInitialLoading(false);
    isInitialLoadRef.current = false;
  }, [AiData]);

  useEffect(() => {
    if (isLoadingHistoryRef.current) {
      isLoadingHistoryRef.current = false;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    if (isInitialLoadRef.current) {
      return;
    }

    if (latestRef?.current) {
      latestRef?.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [chatHistory, isPending]);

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
          setFollowUpQuestion((prev) => {
            baseMessageRef.current = prev;
            return prev;
          });
        };

        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';

          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              interimTranscript += transcript;
            }
          }

          const speechText = (finalTranscript || interimTranscript).trim();
          const baseText = baseMessageRef.current.trim();
          const combinedText = baseText ? `${baseText} ${speechText}` : speechText;

          setFollowUpQuestion(combinedText);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          baseMessageRef.current = '';
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            alert('Microphone access denied. Please enable microphone permissions.');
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

  // Function to get route key from pathname
  const getRouteKeyFromPathname = (path: string): string | undefined => {
    const routes = Object.entries(VOICE_NAVIGATION_ROUTES);
    const matchedRoute = routes.find(([_, config]) => config.path === path);
    return matchedRoute?.[0];
  };

  useEffect(() => {
    GetAiHistory(dispatch);
  }, [dispatch]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followUpQuestion?.trim();
    if (!q) return;
    setFollowUpQuestion('');

    const placeholder: ChatItem = {
      query: q,
      response: [],
      source: 'gpt',
      loading: true,
    };
    setChatHistory((prev) => [...prev, placeholder]);
    setIsPending(true);

    try {
      const currentPage = getRouteKeyFromPathname(pathname);
      const res = await fetchAiQuery(q, dispatch, currentPage);
      
      if (res?.source === 'elasticsearch') return router.push('/ai-product');
      setChatHistory((prev) => {
        const arr = [...prev];
        arr[arr?.length - 1] = { ...res, query: q };
        return arr;
      });
    } catch {
      setChatHistory((prev) => {
        const arr = [...prev];
        arr[arr?.length - 1] = { query: q, response: [], source: 'gpt' };
        return arr;
      });
    } finally {
      setIsPending(false);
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

  const goToProduct = () => router.push('/ai-product');


  // Handle suggestion clicks
  const handleSuggestionClick = async (suggestion: string) => {
    // Clear the input and set loading state
    setFollowUpQuestion('');
    setIsPending(true);

    // Add the suggestion as a new chat item
    const placeholder: ChatItem = {
      query: suggestion,
      response: [],
      source: 'gpt',
      loading: true,
    };
    setChatHistory((prev) => [...prev, placeholder]);

    try {
      const currentPage = getRouteKeyFromPathname(pathname);
      const res = await fetchAiQuery(suggestion, dispatch, currentPage);
      
      if (res?.source === 'elasticsearch') return router.push('/ai-product');
      setChatHistory((prev) => {
        const arr = [...prev];
        arr[arr?.length - 1] = { ...res, query: suggestion };
        return arr;
      });
    } catch {
      setChatHistory((prev) => {
        const arr = [...prev];
        arr[arr?.length - 1] = { query: suggestion, response: [], source: 'gpt' };
        return arr;
      });
    } finally {
      setIsPending(false);
    }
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

  // Handle microphone button click
  const handleMicClick = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current?.start();
      } catch (error) {
        console.error('Error starting speech recognition:', error);
        setIsListening(false);
      }
    }
  };

  return (
    <div className="mt-16 mt-md-14 container py-4">
      <div className="search-tabs">
        <div className="search-tab" onClick={goToProduct}>
          <Package size={20} /> Product search
        </div>
        <div className="search-tab active">
          <Building2 size={20} /> Business research
        </div>
      </div>

      {!initialLoading && buisnessSearch?.length === 0 && !isPending && (
        <h2 className="text-center">No business has been searched yet</h2>
      )}

      <div className="research-page">
        {initialLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i}>
              <div className="ai-skeleton-title" />
              <div className="research-content">
                <div className="ai-skeleton-line w-100" />
                <div className="ai-skeleton-line w-75" />
                <div className="ai-skeleton-line w-50" />
              </div>
            </div>
          ))}
        {!initialLoading && chatHistory?.map((it, idx) => {
          const isLast = idx === chatHistory?.length - 1;
          if (it?.loading) {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                <div className="research-content">
                  <AnalyzingIndicator />
                  <div className="ai-skeleton-line w-100 mt-3" />
                  <div className="ai-skeleton-line w-75" />
                  <div className="ai-skeleton-line w-50" />
                </div>
              </div>
            );
          }

          if (it?.intent === 'Limit-exhausted') {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                <div className="research-content">
                  <div className="copy-row">
                    {copiedIndex === idx && <span>Copied!</span>}
                    <Copy
                      className="copy-icon"
                      size={20}
                      onClick={() => handleCopy(it?.response, idx)}
                    />
                  </div>
                  {parse(it?.response)}
                  
                  {/* Show login button */}
                  <div className='text-center mt-4'>
                    <button
                      onClick={() => {
                        // Store redirect path for after login
                        const token = getToken();
                        if (!token) {
                          // Generate or get visitorTempId
                          let visitorTempId = sessionStorage.getItem('visitorTempId');
                          if (!visitorTempId) {
                            visitorTempId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                            sessionStorage.setItem('visitorTempId', visitorTempId);
                            // Set cookie with same ID
                            document.cookie = `visitorTempId=${visitorTempId}; path=/; max-age=3600`; // 1 hour expiry
                          }
                          
                          // Store current path as redirect path
                          sessionStorage.setItem('redirectPath', pathname);
                        }
                        router.push('/login');
                      }}
                      className="btn btn-dark btn-sm btn-lg"
                    >
                      Login to Continue
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (
            it?.source === 'gpt' ||
            it?.source === 'rag' ||
            it?.intent === 'Supplier-Matching'
          ) {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                <div className="research-content">
                  <div className="copy-row">
                    {copiedIndex === idx && <span>Copied!</span>}
                    <Copy
                      className="copy-icon"
                      size={20}
                      onClick={() => handleCopy(it?.response, idx)}
                    />
                  </div>
                  {parse(it?.response)}

                  {/* Show suggestions if available from suggestions array */}
                  {Array.isArray(it?.suggestions) && it.suggestions.length > 0 && (
                    <div className="suggestions-container">
                      {it.suggestions.map((suggestion, suggestionIdx) => (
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

                  {/* Zendesk help article thumbnails - only for non-escalated responses */}
                  {!it?.navigation?.escalation && parseZendeskArticles(it?.zendesk).length > 0 && (
                    <div className="zendesk-thumbnail-section">
                      <div className="zendesk-thumbnail-grid">
                        {parseZendeskArticles(it?.zendesk).map((article, articleIdx) => (
                          <a
                            key={articleIdx}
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
                  {it?.navigation?.escalation && (
                    <button 
                      className="support-button"
                      onClick={handleSupportClick}
                    >
                      <Headphones className="support-icon" />
                      Connect with Support
                    </button>
                  )}
                  
                  {/* Redirect Button - Show only if redirect is true and route exists */}
                  {it?.navigation?.instructions?.redirect && 
                   it?.navigation?.instructions?.redirect_path && 
                   getRouteConfig(it.navigation.instructions.redirect_path) && (
                    <button 
                      className="redirect-button"
                      onClick={() => handleRedirectClick(it.navigation!.instructions.redirect_path!)}
                    >
                      Go to {it.navigation.instructions.redirect_path.replace(/_/g, ' ')}
                      <ArrowRight size={18} />
                    </button>
                  )}
                  
                  {/* Show supplier cards if matched_suppliers exist */}
                  {it?.matched_suppliers && it.matched_suppliers.length > 0 && (
                    <div className="suppliers-container">
                      {it.matched_suppliers.map((supplier: any, supplierIdx: number) => (
                        <SupplierMatchingCard key={supplierIdx} supplier={supplier} index={supplierIdx} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          if (
            (it?.intent === 'Gox' || it?.intent === 'ppd') &&
            it?.source === 'dynamodb'
          ) {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                <div className="dyno-container">
                  {it?.response?.map((d: any, i: number) => (
                    <div
                      key={i}
                      onClick={() => {
                        const token = getToken();
                        if (it?.intent === 'ppd') {
                          window.location.href = token
                            ? '/app/rfq/raise-rfq-ppd'
                            : '/login';
                        }
                      }}
                    >
                      <BusinessCard
                        name={d?.businessName}
                        rating={d?.averageRating}
                        phone={it?.intent === 'Gox' ? d?.phoneNo : d?.phone}
                      />
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          if (
            (it?.intent === 'price-comparison' ||
              it?.intent === 'price-comparison-product') &&
            it?.source === 'dynamodb'
          ) {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                {Array.isArray(it?.response) ? (
                  <div className="dyno-container">
                    {it?.response?.map((pkg: any, i: number) => (
                      <PackageDetailCard
                        key={i}
                        packageName={pkg?.packageName}
                        dimensions={
                          pkg?.packageDimensions
                            ? `${pkg?.packageDimensions?.length}×${pkg?.packageDimensions?.width}×${pkg?.packageDimensions?.height} ${pkg?.packageDimensions?.dimensionUnit}`
                            : ''
                        }
                        weightRange={`${pkg?.minWeight}–${pkg?.maxWeight}`}
                        pricePerWeight={pkg?.pricePerWeight}
                        transitTime={pkg?.transitEstimatedDays}
                        shipmentType={pkg?.shipmentType}
                        fuelCharge={pkg?.fuelCharge}
                        flightType={pkg?.flightType}
                        truckType={pkg?.truckType}
                        freightType={pkg?.frieghtType}
                        priority={pkg?.priority}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="research-content">
                    <div className="copy-row">
                      {copiedIndex === idx && <span>Copied!</span>}
                      <Copy
                        className="copy-icon"
                        size={20}
                        onClick={() => handleCopy(it?.response, idx)}
                      />
                    </div>
                    {parse(it?.response)}
                  </div>
                )}
              </div>
            );
          }
          return null;
        })}
      </div>

      <form className="research-input-container" onSubmit={handleSearch}>
        <input
          type="text"
          className="research-input"
          value={followUpQuestion}
          onChange={(e) => setFollowUpQuestion(e.target.value)}
          placeholder={isListening ? 'Listening...' : 'Ask a follow-up question...'}
        />
        <button 
          type="button"
          className={`microphone-btn ${isListening ? 'listening' : ''}`}
          onClick={handleMicClick}
          disabled={isPending}
          title={isListening ? 'Stop recording' : 'Start voice input'}
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        <button type="submit" className="microphone-btn">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default AiBuisness;
