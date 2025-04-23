'use client';
import React, { useState } from 'react';
import { Globe } from 'lucide-react';
import './searchBar.css';
import ChatWindow from './ChatWindow';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useDispatch } from 'react-redux';

interface SearchBarProps {
  id?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ id }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const dispatch = useDispatch();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsChatOpen(true);
      await fetchAiQuery(searchQuery, dispatch);
      setSearchQuery('');
    }
  };

  const handleCloseChatWindow = () => {
    setIsChatOpen(false);
  };
  return (
    <>
      <div id={id} className="search-container-2 bg-white">
        <form onSubmit={handleSearch}>
          <input
            type="text"
            className="search-input"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="How can I find reliable raw material suppliers for my manufacturing business?"
            aria-label="Search"
          />
          <button type="submit" className="search-btn">
            Ask AI <Globe className="ms-1" size={16} />
          </button>
        </form>
      </div>
      {isChatOpen && (
        <ChatWindow
          initialMessage={searchQuery}
          onClose={handleCloseChatWindow}
        />
      )}
    </>
  );
};

export default SearchBar;
