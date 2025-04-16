'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
  Package,
  Building2,
  Search,
  Heart,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import './productStyle.css'; // Import your CSS file for styling

const ProductSearch = () => {
  const params = useParams();
  console.log('params', params);

  const query = params?.id;
  console.log('Query:', query); // Log the query parameter
  const router = useRouter();
  const [searchInput, setSearchInput] = useState(query || '');
  const [isLoading, setIsLoading] = useState(true);

  // Mock product data - we'll filter this based on the search query
  const allProducts = [
    {
      id: 1,
      title: 'Smart Watch IP68 Waterproof Heart Rate Monitor',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['smart watch', 'waterproof', 'heart rate', 'monitor'],
    },
    {
      id: 2,
      title:
        'Hot Sell Smart Watches 2024 Waterproof BT Calls Heart Rate Monitor',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['smart watch', 'waterproof', 'bluetooth', 'heart rate'],
    },
    {
      id: 3,
      title: 'Digital Smartwatch Electronic Connected Sleep Monitor',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['smartwatch', 'digital', 'electronic', 'sleep monitor'],
    },
    {
      id: 4,
      title: 'Newly Launched Latest Smartwatch D300 With Replaceable Straps',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['smartwatch', 'd300', 'replaceable', 'straps'],
    },
    {
      id: 5,
      title: '2025 Top Quality Watch Series 10 9 Ultra 2 Smart Watch',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['watch series', 'smart watch', 'ultra', 'top quality'],
    },
    {
      id: 6,
      title: 'Best Smart Watch Series S9 Iwo Smartwatch Wireless Charging',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['smart watch', 's9', 'iwo', 'wireless charging'],
    },
    {
      id: 7,
      title: 'Portable Bluetooth Speaker Waterproof with 24H Playtime',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['bluetooth', 'speaker', 'waterproof', 'portable'],
    },
    {
      id: 8,
      title: 'Wireless Gaming Mouse with RGB Lighting 16000 DPI',
      image: 'https://baftic.com/wp-content/uploads/2025/02/1-12-2048x2048.jpg',
      requirements: '1/1',
      keywords: ['wireless', 'gaming', 'mouse', 'rgb', 'dpi'],
    },
  ];

  // Filter products based on search query
  const [products, setProducts] = useState<any>([]);

  useEffect(() => {
    // Reset loading state when query changes
    setIsLoading(true);
    setProducts([]);

    if (query) {
      const lowercaseQuery = query.toLowerCase();
      const filtered = allProducts.filter((product) => {
        return (
          product.title.toLowerCase().includes(lowercaseQuery) ||
          product.keywords.some((keyword) => keyword.includes(lowercaseQuery))
        );
      });
      setProducts(filtered.length > 0 ? filtered : allProducts);
    } else {
      setProducts(allProducts);
    }
    setIsLoading(false);

    // Update search input when URL parameter changes
    setSearchInput(query || '');
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/ai-product/${searchInput}`);
    }
  };

  const navigateToBusinessSearch = () => {
    router.push(`/ai-buisenessResearch/${searchInput || query || ''}`);
  };

  // const categories = [
  //   'Fitness Tracking Smart Watches',
  //   'Health Monitoring Smart Watches',
  //   'GPS Enabled Smart Watches',
  //   'Waterproof Smart Watches',
  //   'Luxury Smart Watches',
  //   "Children's Smart Watches",
  // ];

  const filterOptions = [
    {
      label: 'Select by',
      options: [
        'Best Selling',
        'MOQ < 5',
        'Verified Supplier',
        '5+ Years Supplier Exp.',
        'Manufacturer Only',
        '4.5+ Supplier Rating',
      ],
    },
  ];

  return (
    <>
      <div className="mt-14">
        <div className="container py-4">
          {/* Search Tabs */}
          <div className="search-tabs">
            <div className="search-tab active">
              <Package size={20} /> Product search
            </div>
            <div className="search-tab" onClick={navigateToBusinessSearch}>
              <Building2 size={20} /> Business research
            </div>
          </div>

          {/* Search Input */}
          <div className="search-input-container">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for products..."
              />
              <button type="submit" className="text-dark">
                <Search size={20} />
              </button>
            </form>
          </div>

          {/* Results Meta */}
          {/* <div className="search-header">
          <div className="results-meta">
            Showing {products.length} results from <strong>360000+</strong>{' '}
            products and <strong>34000+</strong> suppliers
          </div>
        </div> */}

          {/* Filter Categories */}
          {/* <div className="filter-categories">
          <div className="filter-selection-label">Category:</div>
          {categories.map((category, index) => (
            <div key={index} className="filter-category">
              {category}
            </div>
          ))}
          <div className="filter-category">
            <ChevronRight size={16} />
          </div>
        </div> */}

          {/* Filter Selections */}
          {filterOptions.map((filter, filterIndex) => (
            <div key={filterIndex} className="filter-selections">
              <div className="filter-selection-label">{filter.label}:</div>
              {filter.options.map((option, optionIndex) => (
                <div key={optionIndex} className="filter-button">
                  {option}
                </div>
              ))}
            </div>
          ))}

          {/* Filter Actions */}
          <div className="filter-actions">
            <button className="filter-button">Apply</button>
            <button className="filter-button">
              <SlidersHorizontal size={16} /> More filters
            </button>
          </div>

          {/* Products List Header */}
          <div className="mb-4">
            <h4 className="mb-0">
              <span className="text-success me-2">◆</span> All products
            </h4>
          </div>

          {/* Products List */}
          <div className="products-list">
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <img
                  src={product.image}
                  alt={product.title}
                  className="product-img-2"
                />
                <div className="product-details">
                  <div className="product-match">
                    Matches all {product.requirements} requirements
                  </div>
                  <div className="product-title">{product.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProductSearch;
