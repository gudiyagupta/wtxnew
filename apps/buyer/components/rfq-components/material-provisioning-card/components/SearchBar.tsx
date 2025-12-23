'use client';

import React, { useCallback } from 'react';
import { SearchBarProps } from '../types';
import materialStyles from '../../material-provisioning-card.module.css';

export const SearchBar: React.FC<SearchBarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    placeholder,
    onSearch,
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
        <input
          type="text"
          placeholder={placeholder}
          className={materialStyles.materialSearchInput}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label={placeholder}
        />
        {showFilters && (
          <>
            {onStatusFilterChange && (
              <select 
                className={materialStyles.materialFilterSelect} 
                aria-label="Filter by status"
                value={statusFilter || 'all'}
                onChange={(e) => onStatusFilterChange(e.target.value as StatusFilter)}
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
                  const preset = e.target.value as DatePresetKey;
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

