'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import './OrderDropdown.css';

export interface Order {
  id?: string; // Generated from index
  title?: string; // Generated from address/city
  packageDimensions?: Array<{
    unit?: string;
    boxCount?: number;
    length?: number;
    width?: number;
    weight?: number;
    measurementUnit?: string;
    height?: number;
    packageName?: string | null;
    remainingBoxCount?: number;
    allocatedBoxCount?: number;
  }>;
  pickupAddress?: {
    addressLine1?: string;
    addressLine2?: string | null;
    city?: string;
    state?: string;
    country?: string;
    zipCode?: string | null;
    longitude?: number | null;
    latitude?: number | null;
    usda?: string | null;
    contactName?: string | null;
    contactPhone?: string | null;
  } | null;
  remainingBoxes?: number;
}

interface OrderDropdownProps {
  orders: Order[];
  loading: boolean;
  hasMore: boolean;
  onSearch: (searchTerm: string) => void;
  onLoadMore: () => void;
  onSelect: (order: Order) => void;
  isOpen: boolean;
  onToggle: () => void;
}

const OrderDropdown: React.FC<OrderDropdownProps> = ({
  orders,
  loading,
  hasMore,
  onSearch,
  onLoadMore,
  onSelect,
  isOpen,
  onToggle,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        onToggle();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // Focus search input when dropdown opens
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onToggle]);

  // Handle search with debouncing
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setSelectedIndex(-1);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      onSearch(value);
    }, 300);
  };

  // Handle infinite scroll
  const handleScroll = useCallback(() => {
    if (!listRef.current || loading || !hasMore) return;

    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      onLoadMore();
    }
  }, [loading, hasMore, onLoadMore]);

  useEffect(() => {
    const listElement = listRef.current;
    if (listElement) {
      listElement.addEventListener('scroll', handleScroll);
      return () => {
        listElement.removeEventListener('scroll', handleScroll);
      };
    }
  }, [handleScroll]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < orders.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && orders[selectedIndex]) {
          onSelect(orders[selectedIndex]);
          setSearchTerm('');
          setSelectedIndex(-1);
        }
        break;
      case 'Escape':
        e.preventDefault();
        onToggle();
        break;
    }
  };

  const handleOrderClick = (order: Order) => {
    onSelect(order);
    setSearchTerm('');
    setSelectedIndex(-1);
  };

  // Generate order ID for display (e.g., POI4728332, RFQ4728332)
  const generateOrderId = (order: Order, index: number): string => {
    return `PO${order?.id}`;
  };

  // Generate order title from address
  const generateOrderTitle = (order: Order): string => {
    if (order.title) {
      return order.title;
    }
    if (order.pickupAddress) {
      const addr = order.pickupAddress;
      const city = addr.city || '';
      const state = addr.state || '';
      if (city && state) {
        return `${city}, ${state}`;
      }
      return city || state || addr.addressLine1 || 'Order';
    }
    return 'Order';
  };

  return (
    <div className="order-dropdown-container" ref={dropdownRef}>
      <button
        type="button"
        className="order-dropdown-trigger"
        onClick={onToggle}
        onKeyDown={handleKeyDown}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="order-dropdown-text">My Orders</span>
        <i
          className={`bi bi-chevron-down order-dropdown-arrow ${
            isOpen ? 'open' : ''
          }`}
        ></i>
      </button>

      {isOpen && (
        <div className="order-dropdown-menu">
          <div className="order-dropdown-search">
            <i className="bi bi-search order-search-icon"></i>
            <input
              ref={searchInputRef}
              type="text"
              className="order-search-input"
              placeholder="Search by Id or Title"
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="order-dropdown-list" ref={listRef}>
            {loading && orders.length === 0 ? (
              <div className="order-dropdown-loading">Loading...</div>
            ) : orders.length === 0 ? (
              <div className="order-dropdown-empty">No orders found</div>
            ) : (
              <>
                {orders.map((order, index) => {
                  const orderId = generateOrderId(order, index);
                  const orderTitle = generateOrderTitle(order);
                  return (
                    <div
                      key={`order-${index}-${orderId}`}
                      className={`order-dropdown-item ${
                        selectedIndex === index ? 'selected' : ''
                      }`}
                      onClick={() => handleOrderClick(order)}
                      onMouseEnter={() => setSelectedIndex(index)}
                    >
                      <div className="order-item-id">{orderId}</div>
                      <div className="order-item-title">{orderTitle}</div>
                    </div>
                  );
                })}
                {loading && orders.length > 0 && (
                  <div className="order-dropdown-loading-more">
                    Loading more...
                  </div>
                )}
                {!hasMore && orders.length > 0 && (
                  <div className="order-dropdown-end">No more orders</div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDropdown;
