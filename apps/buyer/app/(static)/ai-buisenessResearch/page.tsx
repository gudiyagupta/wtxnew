'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Package,
  Building2,
  Search,
  Link as LinkIcon,
  Send,
} from 'lucide-react';
import '../ai-product/productStyle.css';
import './buisnessResearch.css';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAiQuery } from 'apps/buyer/utils/functions';

const BusinessResearch = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [searchInput, setSearchInput] = useState('');
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [researchContent, setResearchContent] = useState<string[]>([]);
  const [researchData, setResearchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const AiData = useSelector((state: any) => state?.AiQueryData);
  console.log('AiData', AiData);
  const formatSummary = (text: string) => {
    // Split text by newlines
    const lines = text?.split('\n');

    return lines?.map((line, index) => {
      // Check if line contains a URL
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

  //   const fetchData = async () => {
  //     const query = getAiQuery();

  //     if (!query) {
  //       router.push('/ai-source');
  //       return;
  //     }

  //     setLoading(true);

  //     try {
  //       const response = await fetchAiQuery(query);
  //       console.log('buisness', response);
  //       if (response?.type === 'buisness-research') {
  //         setResearchData(response.data);
  //         // Clear query after successful data fetch
  //         clearAiQuery();
  //       } else {
  //         // If response is not business research type, redirect to product
  //         router.push('/ai-product');
  //         return;
  //       }
  //     } catch (error) {
  //       console.error('Error fetching research data:', error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchData();
  // }, [router]);
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpQuestion.trim()) {
      setLoading(true);
      try {
        const response = await fetchAiQuery(followUpQuestion, dispatch);
        if (response?.source === 'elasticsearch')
          window.location.href = '/ai-product';
        console.log('respo', response);
      } catch (error) {
        console.error('Error fetching data', error);
        setLoading(false);
      }
    }
  };
  const navigateToProductSearch = () => {
    router.push('/ai-product');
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

          {/* Search Input */}
          <div className="search-input-container mb-4">
            {/* <form>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for business research..."
              />
              <button type="submit" className="text-dark">
                <Search size={20} />
              </button>
            </form> */}
          </div>

          {/* {loading && (
            <CenteredLoader message="Analyzing business research data..." />
          )} */}
          {/* Research Content */}

          <div className="research-page">
            {AiData?.length > 0 &&
              AiData?.map((item: any, index: any) => {
                return (
                  item?.source === 'gpt' && (
                    <>
                      <h1 className="research-title">{item?.query}</h1>
                      <div className="research-content" key={index}>
                        {formatSummary(item?.response)}

                        {researchContent.length === 0 && (
                          <div className="research-paragraph">
                            Please enter a search term to get business research
                            results.
                          </div>
                        )}
                      </div>
                    </>
                  )
                );
              })}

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
      </div>
    </>
  );
};

export default BusinessResearch;
