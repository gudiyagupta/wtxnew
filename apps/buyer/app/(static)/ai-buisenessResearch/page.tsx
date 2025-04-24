'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Package, Building2, Link as LinkIcon, Send } from 'lucide-react';
import '../ai-product/productStyle.css';
import './buisnessResearch.css';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { Copy } from 'lucide-react'; // or any other icon lib

const BusinessResearch = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [businessData, setBusinessData] = useState<any>([]);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [loading, setLoading] = useState(true);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  const data: any = sessionStorage.getItem('LocalAiData');
  const LocalAiData = data && JSON?.parse(data);
  const getLoggedUser = () => {
    return window.localStorage.getItem('accessToken') || '';
  };

  useEffect(() => {
    const token = getLoggedUser();
    if (token) {
      if (AiData?.length > 0) {
        setBusinessData(AiData);
      }
    } else {
      setBusinessData(LocalAiData || []);
    }
  }, [AiData, data]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  //   // Split text by newlines
  //   const lines = text?.split('\n');

  //   return lines?.map((line, index) => {
  //     // Check if line contains a URL
  //     const urlMatch = line?.match(/\(([^)]+)\)/);

  //     if (urlMatch) {
  //       const url = urlMatch[1];
  //       const parts = line?.split(urlMatch[0]);

  //       return (
  //         <div key={index} className="mb-2">
  //           {parts[0]}
  //           <a
  //             href={url}
  //             target="_blank"
  //             rel="noopener noreferrer"
  //             className="text-primary hover:underline"
  //           >
  //             {url}
  //           </a>
  //           {parts[1]}
  //         </div>
  //       );
  //     }

  //     return (
  //       <div key={index} className="mb-2">
  //         {line}
  //       </div>
  //     );
  //   });
  // };
  const formatSummary:any = (text: string) => {
    const lines = text?.split('\n');
  
    return lines?.map((line, index) => {
      // Match [text](url) style
      const mdLinkMatch = line.match(/\[([^\]]+)\]\(([^)]+)\)/);
  
      if (mdLinkMatch) {
        const linkText = mdLinkMatch[1];
        let rawUrl = mdLinkMatch[2].trim();
  
        // Fix malformed scheme like "https:/"
        if (/^https?:\/[^/]/i.test(rawUrl)) {
          rawUrl = rawUrl.replace(/^https?:\//, (match) => match + '/');
        }
  
        // Ensure URL is valid
        try {
          new URL(rawUrl);
        } catch {
          return <div key={index} className="mb-2">{line}</div>;
        }
  
        const parts = line.split(mdLinkMatch[0]);
  
        return (
          <div key={index} className="mb-2">
            {parts[0]}
            <a
              href={rawUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {linkText}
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
  
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpQuestion.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(followUpQuestion, dispatch);
        if (response?.source === 'elasticsearch')
          window.location.href = '/ai-product';
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };

  const navigateToProductSearch = () => {
    router.push('/ai-product');
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500); // Hide "Copied!" after 1.5s
  };


  return (
    <>
      <div className="mt-14">
        <div className="container py-4">
          {/* Search Tabs */}
          <div className="search-tabs">
            <div className="search-tab" onClick={navigateToProductSearch}>
              <Package size={20} /> Product search
            </div>
            <div className="search-tab active">
              <Building2 size={20} /> Business research
            </div>
          </div>

          {loading && (
            <CenteredLoader message="Analyzing business research data..." />
          )}

          <div className="research-page">
            {businessData?.length > 0 &&
              !loading &&
              businessData?.map((item: any, index: any) => {
                return (
                  (item?.source === 'gpt' || item?.source === 'user') && (
                    <>
                      <h1 className="research-title">{item?.query}</h1>
                      <div className="relative research-content">
                      <div className='d-flex justify-content-end mb-3 gap-2'>
                      {copiedIndex === index && (
                    <div className="mr-2">
                    <p> Text Copied!</p>
                    </div>
                  
                  )}
                    <Copy size={22} 
                    onClick={() => handleCopy(item?.response, index)} />
                  
                      </div>


                  {formatSummary(item?.response)}
                </div>
                    </>
                  )
                );
              })}
          </div>
          <div className="research-input-container">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                className="research-input"
                value={followUpQuestion}
                onChange={(e) => setFollowUpQuestion(e.target.value)}
                placeholder="Ask a follow-up question..."
              />
              <button type="submit" className="microphone-btn">
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default BusinessResearch;
