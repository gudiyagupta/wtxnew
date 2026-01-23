'use client';

import React, { useCallback } from 'react';
import { Search } from 'lucide-react';
import { SearchBarProps } from '../types';
import materialStyles from '../../material-provisioning-card.module.css';

export const SearchBar: React.FC<SearchBarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    placeholder,
    onSearch,
    showSearchIcon = false,
    showSearchButton = false,
    showFilters = false,
    actionButtons,
    statusFilter,
    onStatusFilterChange,
    datePreset,
    onDatePresetChange,
  }) => {
    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && onSearch) {
          onSearch();
        }
      },
      [onSearch]
    );

    return (
      <div className={materialStyles.materialSearchBar}>
        <div className={materialStyles.materialSearchInputWrapper}>
          {showSearchIcon && (
            <Search size={18} className={materialStyles.materialSearchIcon} />
          )}
          <input
            type="text"
            placeholder={placeholder}
            className={`${materialStyles.materialSearchInput} ${
              showSearchIcon ? materialStyles.materialSearchInputWithIcon : ''
            }`}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label={placeholder}
          />
        </div>
        {showSearchButton && onSearch && (
          <button
            type="button"
            className={materialStyles.materialSearchButton}
            onClick={onSearch}
          >
            Search
          </button>
        )}
        {showFilters && (
          <>
            {onStatusFilterChange && (
              <select 
                className={materialStyles.materialFilterSelect} 
                aria-label="Filter by status"
                value={statusFilter || 'all'}
                onChange={(e) => onStatusFilterChange(e.target.value as any)}
              >
                <option value="all">Order Type</option>
                <option value="Raised">Raised</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Accepted">Accepted</option>
              </select>
            )}
            {onDatePresetChange && (
              <select 
                className={materialStyles.materialFilterSelect} 
                aria-label="Filter by posted date"
                value={datePreset || 'all'}
                onChange={(e) => {
                  const preset = e.target.value as any;
                  onDatePresetChange(preset);
                }}
              >
                <option value="all">Posted Date</option>
                <option value="today">Today</option>
                <option value="this_week">This Week</option>
                <option value="this_month">This Month</option>
              </select>
            )}
          </>
        )}
        {actionButtons}
      </div>
    );
  }
);
SearchBar.displayName = 'SearchBar';

