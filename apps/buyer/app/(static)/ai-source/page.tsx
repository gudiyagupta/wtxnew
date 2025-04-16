'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Search, Package, Building2 } from 'lucide-react';
import './ai-page.css'; // Import your CSS file for styling
import axios from 'axios'; // Import Axios
import TopRanking from '../../(todo)/new-arrivals/page';
import Loader from 'apps/buyer/components/Loader';
import { Spinner } from '@wtx/shared/ui';
import { fetchAiQuery } from 'apps/buyer/utils/functions';

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('auto');
  const [loading, setLoading] = useState<boolean>(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<
    Array<{ type: string; text: string }>
  >([]);
  const router = useRouter();

  useEffect(() => {
    if (searchQuery.trim()) {
      const loweredQuery = searchQuery.toLowerCase();

      const productSuggestions = [
        'smart watches',
        'electronics',
        'machinery',
        'furniture',
        'textiles',
        'automotive parts',
        'medical supplies',
        'packaging materials',
        'chemicals',
        'construction materials',
      ].filter((item) => item.includes(loweredQuery));

      const businessSuggestions = [
        'market trends',
        'supplier evaluation',
        'logistics solutions',
        'trade regulations',
        'industry analysis',
        'competitive landscape',
        'market entry strategy',
        'supply chain optimization',
        'risk assessment',
      ].filter((item) => item.includes(loweredQuery));

      setSuggestions(
        [
          ...productSuggestions.map((text) => ({ type: 'ai-product', text })),
          ...businessSuggestions.map((text) => ({
            type: 'ai-buisenessResearch',
            text,
          })),
        ].slice(0, 5)
      ); // Limit to 5 suggestions

      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const determineQueryType = (
    query: string
  ): 'ai-product' | 'ai-buisenessResearch' => {
    const productKeywords = [
      'product',
      'supplier',
      'manufacturer',
      'item',
      'goods',
      'parts',
      'buy',
      'purchase',
      'order',
      'material',
      'component',
      'hardware',
      'device',
      'equipment',
      'tool',
      'machine',
      'price',
      'cost',
      'specification',
    ];

    const businessKeywords = [
      'research',
      'market',
      'analysis',
      'trend',
      'industry',
      'report',
      'study',
      'forecast',
      'growth',
      'statistics',
      'data',
      'insights',
      'regulations',
      'compliance',
      'strategy',
      'intelligence',
      'overview',
      'development',
    ];

    const lcQuery = query.toLowerCase();
    let productScore = 0;
    let businessScore = 0;

    productKeywords.forEach((keyword) => {
      if (lcQuery.includes(keyword)) productScore++;
    });

    businessKeywords.forEach((keyword) => {
      if (lcQuery.includes(keyword)) businessScore++;
    });

    const productCategories = [
      'electronics',
      'textile',
      'furniture',
      'chemical',
      'automotive',
      'medical',
      'packaging',
      'machinery',
    ];
    if (productCategories.some((category) => lcQuery.includes(category))) {
      productScore += 2;
    }

    return businessScore > productScore ? 'ai-buisenessResearch' : 'ai-product';
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      let selectedSearchType = searchType;

      if (searchType === 'auto') {
        selectedSearchType = determineQueryType(searchQuery);
      }

      const path = `/${
        selectedSearchType === 'product' ? 'ai-product' : 'ai-buisenessResearch'
      }/${encodeURIComponent(searchQuery)}`;
      router.push(path);
    }
  };

  const handleSuggestionClick = (suggestion: {
    type: string;
    text: string;
  }) => {
    setSearchQuery(suggestion.text);
    window.location.href = `/${suggestion.type}/${encodeURIComponent(
      suggestion.text
    )}`;

    // router.push(`/${suggestion.type}/${encodeURIComponent(suggestion.text)}`);
  };

  const handleSearchTypeChange = (type: string) => {
    setSearchType(type);
    setShowSuggestions(false);
  };

  return (
    <>
      <div className="search-page gradient-background">
        <div className="container py-5 text-center">
          <div className="tagline-container mb-3">
            <div className="pill-badge mb-4 mx-auto">
              <Globe size={16} /> The Future of Global B2B Commerce
            </div>
          </div>

          <h1 className="display-4 text-white fw-bold mb-3">
            WorldTradeX AI Assistant
          </h1>
          <p className="lead text-white mb-5">
            Your intelligent guide to global trade, procurement, manufacturing,
            and logistics
          </p>

          <div className="search-container-wrapper">
            <div className="search-container-main bg-white position-relative mx-auto">
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  className="search-input w-100"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClick={() => searchQuery.trim() && setShowSuggestions(true)}
                  placeholder="Describe your needs..."
                  aria-label="Search"
                />
                <button
                  onClick={() => {
                    fetchAiQuery(searchQuery, setLoading);
                  }}
                  className="search-btn"
                >
                  <Search className="me-1" size={16} /> Search
                </button>
              </form>

              {showSuggestions && suggestions.length > 0 && (
                <div className="search-suggestions">
                  <div className="suggestions-list">
                    {suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="suggestion-item"
                        onClick={() => handleSuggestionClick(suggestion)}
                      >
                        {suggestion.type === 'product' ? (
                          <Package size={16} className="suggestion-icon" />
                        ) : (
                          <Building2 size={16} className="suggestion-icon" />
                        )}
                        <span>{suggestion.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="search-type-selector mx-auto mt-3">
              <div className="d-flex justify-content-center">
                <div
                  className={`search-type-option ${
                    searchType === 'auto' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('auto')}
                >
                  <span>Auto</span>
                  <input
                    type="radio"
                    checked={searchType === 'auto'}
                    onChange={() => {}}
                  />
                </div>
                <div
                  className={`search-type-option ${
                    searchType === 'product' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('product')}
                >
                  <span>Product search</span>
                  <input
                    type="radio"
                    checked={searchType === 'product'}
                    onChange={() => {}}
                  />
                </div>
                <div
                  className={`search-type-option ${
                    searchType === 'business' ? 'selected' : ''
                  }`}
                  onClick={() => handleSearchTypeChange('business')}
                >
                  <span>Business research</span>
                  <input
                    type="radio"
                    checked={searchType === 'business'}
                    onChange={() => {}}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="search-examples mt-4 text-white">
            <p>
              Examples: "Find suppliers in Asia" • "Import regulations for
              electronics" • "Shipping costs calculator"
            </p>
          </div>
        </div>
      </div>
      <TopRanking />
    </>
  );
};

export default SearchPage;
