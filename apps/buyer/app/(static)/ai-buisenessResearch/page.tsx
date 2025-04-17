'use client';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Package,
  Building2,
  Search,
  Link as LinkIcon,
  Send,
} from 'lucide-react';
import '../ai-product/productStyle.css';
import './buisnessResearch.css';
import { clearAiQuery, getAiQuery } from 'apps/buyer/utils/storage';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import CenteredLoader from 'apps/buyer/components/analyzer-loader/CenteredLoader';

const BusinessResearch = () => {
  // const params = useParams();
  // const query = params?.id;
  const router = useRouter();
  const [searchInput, setSearchInput] = useState('');
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [researchContent, setResearchContent] = useState<string[]>([]);
  const [researchData, setResearchData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  console.log('research', researchData);
  // Format query for display
  // const formattedQuery = query ? query : '';
  // const researchTitle = formattedQuery
  //   ? formattedQuery.charAt(0).toUpperCase() + formattedQuery.slice(1)
  //   : 'Business Research Results';

  // Mock research data based on the query
  // const getResearchContent = (q: string) => {
  //   if (!q) return [];

  //   const defaultContent = [
  //     `I've researched several sources about ${q} and compiled the findings.`,
  //     `The global market for ${q} is expected to grow at a CAGR of 12.3% from 2023 to 2028, reaching USD 45 billion by the end of the forecast period.`,
  //     `Key market drivers include increasing demand in emerging economies, technological advancements, and growing awareness about benefits.`,
  //   ];

  //   const specificContent: Record<string, string[]> = {
  //     'smart watches': [
  //       'The smart watches market is projected to grow at a CAGR of 14.5% from 2023 to 2028.',
  //       'Key trends include extended battery life, health and fitness tracking capabilities, and integration with IoT ecosystems.',
  //       'Asia-Pacific region leads the market followed by North America, with China and India showing the highest growth rates.',
  //     ],
  //     'market trends': [
  //       'Current market trends show a shift towards sustainability and ethical sourcing across industries.',
  //       'Digital transformation is accelerating with AI and machine learning adoption increasing by 35% year-over-year.',
  //       'Consumer behavior is evolving with 65% of B2B buyers preferring remote interactions or self-service options.',
  //     ],
  //     'trade regulations': [
  //       'Recent changes in international trade regulations include stricter compliance requirements for importers.',
  //       'Tariff adjustments in major economies are affecting global supply chains, with an average increase of 3.2% on industrial goods.',
  //       'New environmental regulations require enhanced reporting and certification for cross-border shipments.',
  //     ],
  //     'industry analysis': [
  //       'Industry analysis reveals significant structural changes across multiple sectors due to digital transformation.',
  //       'Companies are increasingly focusing on sustainability and ESG metrics as key performance indicators.',
  //       'Consolidation through mergers and acquisitions is accelerating, with a 22% increase in M&A activity compared to previous years.',
  //     ],
  //   };

  //   // Check if we have specific content for the query
  //   for (const key in specificContent) {
  //     if (q.toLowerCase().includes(key)) {
  //       return specificContent[key];
  //     }
  //   }

  //   return defaultContent;
  // };

  // useEffect(() => {
  //   // Update research content when query changes
  //   setResearchContent(getResearchContent(formattedQuery));

  //   // Update search input when URL parameter changes
  //   setSearchInput(query || '');
  // }, [query, formattedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // if (searchInput.trim()) {
    //   router.push(`/ai-buisenessResearch/${searchInput}`);
    // }
  };

  const formatSummary = (text: string) => {
    // Split text by newlines
    const lines = text.split('\n');

    return lines.map((line, index) => {
      // Check if line contains a URL
      const urlMatch = line.match(/\(([^)]+)\)/);

      if (urlMatch) {
        const url = urlMatch[1];
        const parts = line.split(urlMatch[0]);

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

  useEffect(() => {
    const fetchData = async () => {
      const query = getAiQuery();

      if (!query) {
        router.push('/ai-source');
        return;
      }

      setLoading(true);

      try {
        const response = await fetchAiQuery(query);
        console.log('buisness', response);
        if (response?.type === 'buisness-research') {
          setResearchData(response.data);
          // Clear query after successful data fetch
          clearAiQuery();
        } else {
          // If response is not business research type, redirect to product
          router.push('/ai-product');
          return;
        }
      } catch (error) {
        console.error('Error fetching research data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleFollowUpQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (followUpQuestion.trim()) {
      // Add the follow-up question to the research content
      setResearchContent((prev) => [
        ...prev,
        `Q: ${followUpQuestion}`,
        `Based on your question about "${followUpQuestion}", here's additional information:`,
        `Further analysis shows that ${followUpQuestion.toLowerCase()} is a critical factor in this market, with approximately 45% of businesses reporting it as a top priority.`,
      ]);

      // Clear the follow-up question input
      setFollowUpQuestion('');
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
            <form onSubmit={handleSearch}>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for business research..."
              />
              <button type="submit" className="text-dark">
                <Search size={20} />
              </button>
            </form>
          </div>

          {loading && (
            <CenteredLoader message="Analyzing business research data..." />
          )}
          {/* Research Content */}
          {!loading && researchData && (
            <div className="research-page">
              <h1 className="research-title">{researchData?.title}</h1>

              <div className="research-meta">
                <div className="research-source">
                  Researched <strong>18</strong> sources from{' '}
                  <strong>18</strong> unique websites
                </div>
                <div className="research-source">
                  Compiling findings and analysis into your final report
                </div>
              </div>

              <div className="research-content">
                {/* {researchContent.map((paragraph, index) => (
                <div key={index} className="research-paragraph">
                  {paragraph}
                </div>
              ))} */}
                {formatSummary(researchData?.summary)}

                {researchContent.length === 0 && (
                  <div className="research-paragraph">
                    Please enter a search term to get business research results.
                  </div>
                )}
              </div>

              <div className="research-input-container">
                <form onSubmit={handleFollowUpQuestion}>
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
          )}
        </div>
      </div>
    </>
  );
};

export default BusinessResearch;
