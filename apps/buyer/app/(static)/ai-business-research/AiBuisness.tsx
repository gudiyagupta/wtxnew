'use client';
// third party
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Building2, Send, Copy, ExternalLink } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import parse from 'html-react-parser';
// custom
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import BusinessCard from 'apps/buyer/components/buisnessCard/BusinessCard';
import PackageDetailCard from 'apps/buyer/components/buisnessCard/PackageDetailCard';
import SupplierMatchingCard from 'apps/buyer/components/cards/supplier-matching-card';
// css
import '../ai-product/productStyle.css';
import './businessResearch.css';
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
  zendesk_articles?: ZendeskArticle[];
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
  navigation?: NavigationData;
};

const AiBuisness = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const [chatHistory, setChatHistory] = useState<ChatItem[]>([]);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [isPending, setIsPending] = useState<boolean>(false);
  const latestRef = useRef<HTMLDivElement | null>(null);
  const buisnessSearch = chatHistory?.filter(
    (item: any) => item?.source === 'gpt' || item?.intent === 'Supplier-Matching'
  );

  const getToken = () => typeof window !== 'undefined' ? Cookies.get('accessToken') || '' : '';

  useEffect(() => {
    const token = getToken();
    const localData = JSON.parse(
      sessionStorage.getItem('LocalAiData') || 'null'
    );
    const initial = token ? AiData : localData;

    if (initial?.length > 0) {
      setChatHistory(initial);
    }

    setInitialLoading(false);
  }, [AiData]);

  useEffect(() => {
    if (latestRef?.current) {
      latestRef?.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, [chatHistory, isPending]);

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
      const res = await fetchAiQuery(q, dispatch);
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
      const res = await fetchAiQuery(suggestion, dispatch);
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

  if (initialLoading) {
    return <CenteredLoader message="Loading..." />;
  }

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

      {buisnessSearch?.length === 0 && !isPending && (
        <h2 className="text-center">No business has been searched yet</h2>
      )}

      <div className="research-page">
        {chatHistory?.map((it, idx) => {
          const isLast = idx === chatHistory?.length - 1;
          if (it?.loading) {
            return (
              <div key={idx} ref={isLast ? latestRef : null}>
                <h1 className="research-title">{it?.query}</h1>
                <div className="research-content text-muted">Analyzing...</div>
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
                      onClick={() => router.push('/login')}
                      className="btn btn-dark btn-sm btn-lg"
                    >
                      Login to Continue
                    </button>
                  </div>
                </div>
              </div>
            );
          }

          if (it?.source === 'gpt' || it?.intent === 'Supplier-Matching') {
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
                  
                  {/* Zendesk Articles Section */}
                  {it?.navigation?.zendesk_articles && it.navigation.zendesk_articles.length > 0 && (
                    <div className="zendesk-articles-section">
                      <h6 className="zendesk-articles-title">Related help articles</h6>
                      {it.navigation.zendesk_articles.map((article, articleIdx) => (
                        <div key={articleIdx} className="zendesk-article-card">
                          <div className="zendesk-article-content">
                            <h6 className="zendesk-article-title">{article.title}</h6>
                            <p className="zendesk-article-snippet">{article.snippet}</p>
                          </div>
                          <a 
                            href={article.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="zendesk-article-link"
                          >
                            <ExternalLink size={18} />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Show suggestions if available from suggestions array */}
                  {it?.suggestions && it.suggestions.length > 0 && (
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
          className="research-input "
          value={followUpQuestion}
          onChange={(e) => setFollowUpQuestion(e.target.value)}
          placeholder="Ask a follow-up question..."
        />
        <button type="submit" className="microphone-btn">
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default AiBuisness;
