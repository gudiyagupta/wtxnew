import React from 'react';
import { Globe } from 'lucide-react';
import './searchBar.css';

interface SearchBarProps {
  id?: string;
}

const SearchBar: React.FC<SearchBarProps> = ({ id }) => {
  return (
    <div id={id} className="search-container bg-white">
      <input
        type="text"
        className="search-input"
        placeholder="How can I find reliable raw material suppliers for my manufacturing business?"
        aria-label="Search"
      />
      <button className="search-btn">
        Ask AI <Globe className="ms-1" size={16} />
      </button>
    </div>
  );
};

export default SearchBar;
