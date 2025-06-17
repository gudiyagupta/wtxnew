'use client';
import React, { useState } from 'react';
import { Globe, Search, History } from 'lucide-react';
import TopRanking from '../../(todo)/new-arrivals/page';
import './ai-page.css'; // Import your CSS file for styling
import AiSearchBar from 'apps/buyer/components/ai-searchbar/searcbBar';

const SearchPage = () => {
  return (
    <>
      <div className="search-page gradient-background position-relative">
        <div className="ai-history-button m-3">
          <button
            className="btn btn-light"
            onClick={() => {
              window.location.href = '/ai-product';
            }}
          >
            <History size={16} className="me-1" />
            View History
          </button>
        </div>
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
              <AiSearchBar />
            </div>
          </div>
          <div className="search-examples mt-4 text-white">
            <p>
              Examples: &quot;Find suppliers in Asia&quot; • &quot;Import
              regulations for electronics&quot; • &quot;Shipping costs
              calculator&quot;
            </p>
          </div>
        </div>
      </div>
      <TopRanking />
    </>
  );
};

export default SearchPage;
