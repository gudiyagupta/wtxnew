'use client';
import React, { useState } from 'react';
import { Send } from 'lucide-react';
import './searchBar.css';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';

const ChatWindow = dynamic(() => import('./ChatWindow'), { ssr: false });
interface SearchBarProps {
  id?: string;
  setShowSearch?:any
}

const SearchBar: React.FC<SearchBarProps> = ({ id,setShowSearch }) => {
  const pathname=usePathname()
  console.log("pathname",pathname)
  const [searchQuery, setSearchQuery] = useState('');
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsChatOpen(true);

      
    }
  };
  const getLoggedUser = () => {
    return window.localStorage.getItem('accessToken') || '';
  };
  const handleCloseChatWindow = () => {
    if (getLoggedUser()) {
      setIsChatOpen(false);
       setShowSearch(false)
    } else {
      setIsChatOpen(false);
       setShowSearch(false)
      sessionStorage.clear();
    }
  };
  return (
    <>
      <div id={id} className="search-container-2 bg-white">

        <form onSubmit={handleSearch}>
          <input
            type="text"
            value={searchQuery}
            className="search-input-2"
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ask AI..."
            aria-label="Search"
            translate="no"
            disabled={isChatOpen}
          />
          <button type="submit" className="search-btn">
            <Send className="ms-1" size={16} />
          </button>
        </form>

      </div>
      {isChatOpen && (
        <ChatWindow
          initialMessage={searchQuery}
          onClose={handleCloseChatWindow}
          setsearchQuery={setSearchQuery}
        />
      )}
    </>
  );
};

export default SearchBar;
