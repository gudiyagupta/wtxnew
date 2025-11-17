'use client';

import { useState, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Globe, Bell } from 'lucide-react';
import { QuoteCard, QuoteCardData } from 'apps/buyer/components/new-rfq/quote-card';
import { RfqToolbar } from 'apps/buyer/components/new-rfq/rfq-toolbar';
import styles from './page.module.css';

// Dummy data for suppliers
const dummySuppliers: QuoteCardData[] = [
  {
    id: '1',
    productName: 'Basmati Rice Cake',
    productImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop',
    sellerName: 'Packers Processors Distributors',
    isVerified: true,
    rating: 4.7,
    address: '456 Market Street, Apartment 12B',
    aiMatch: 80,
    estimatedDays: 5,
    productQuotePrice: 250,
    overallInvoiceAmount: 300,
    currency: '$',
    hsCode: 'N/A',
    category: 'Baked Goods',
    subCategory: 'Wheat-Based Snacks',
  },
  {
    id: '2',
    productName: 'Basmati Rice Cake',
    productImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop',
    sellerName: 'Packers Processors Distributors',
    isVerified: true,
    rating: 4.7,
    address: '456 Market Street, Apartment 12B',
    aiMatch: 80,
    estimatedDays: 5,
    productQuotePrice: 250,
    overallInvoiceAmount: 300,
    currency: '$',
    hsCode: 'N/A',
    category: 'Baked Goods',
    subCategory: 'Wheat-Based Snacks',
  },
  {
    id: '3',
    productName: 'Premium Dragon Fruit',
    productImage: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=200&h=200&fit=crop',
    sellerName: 'Fresh Produce Co.',
    isVerified: true,
    rating: 4.9,
    address: '789 Fresh Avenue, Suite 5C',
    aiMatch: 85,
    estimatedDays: 3,
    productQuotePrice: 180,
    overallInvoiceAmount: 220,
    currency: '$',
    hsCode: '0810.90.00',
    category: 'Fresh Fruits',
    subCategory: 'Tropical Fruits',
  },
  {
    id: '4',
    productName: 'Organic Dragon Fruit',
    productImage: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=200&h=200&fit=crop',
    sellerName: 'Green Valley Farms',
    isVerified: false,
    rating: 4.5,
    address: '123 Organic Lane, Building 2',
    aiMatch: 75,
    estimatedDays: 4,
    productQuotePrice: 200,
    overallInvoiceAmount: 240,
    currency: '$',
    hsCode: '0810.90.00',
    category: 'Fresh Fruits',
    subCategory: 'Organic Produce',
  },
];

type StatusValue = 'all' | 'active' | 'pending' | 'closed';
type SortValue = 'relevance' | 'price-low' | 'price-high' | 'rating' | 'match-score';

export default function OpenRfqPage() {
  const router = useRouter();
  const [searchValue, setSearchValue] = useState('');
  const [statusValue, setStatusValue] = useState<StatusValue>('all');
  const [sortValue, setSortValue] = useState<SortValue>('relevance');
  const [filteredSuppliers, setFilteredSuppliers] = useState(dummySuppliers);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchValue(value);
    // Filter suppliers based on search
    const filtered = dummySuppliers.filter(
      (supplier) =>
        supplier.productName.toLowerCase().includes(value.toLowerCase()) ||
        supplier.sellerName.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredSuppliers(filtered);
  };

  const handleStatusChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setStatusValue(event.target.value as StatusValue);
    // Apply status filter logic here if needed
  };

  const handleSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSortValue(event.target.value as SortValue);
    // Apply sort logic
    let sorted = [...filteredSuppliers];
    switch (event.target.value) {
      case 'price-low':
        sorted.sort((a, b) => a.productQuotePrice - b.productQuotePrice);
        break;
      case 'price-high':
        sorted.sort((a, b) => b.productQuotePrice - a.productQuotePrice);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'match-score':
        sorted.sort((a, b) => (b.aiMatch || 0) - (a.aiMatch || 0));
        break;
      default:
        break;
    }
    setFilteredSuppliers(sorted);
  };

  const statusOptions = [
    { label: 'All Status', value: 'all' },
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Closed', value: 'closed' },
  ];

  const sortOptions = [
    { label: 'Sort By', value: 'relevance' },
    { label: 'Price: Low to High', value: 'price-low' },
    { label: 'Price: High to Low', value: 'price-high' },
    { label: 'Highest Rating', value: 'rating' },
    { label: 'Best Match', value: 'match-score' },
  ];

  const handlequoteclick = (quote: QuoteCardData) => {
      window.location.href = `/app/new-rfq/ongoing-rfq/open/1`;
     
  };

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Header Section */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              onClick={() => router.back()}
              className={styles.backButton}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className={styles.pageTitle}>Fresh Apple and Grapes Procurement</h1>
          </div>
      
        </div>

        {/* Status Buttons Section */}
        <div className={styles.statusSection}>
          <div className={styles.statusButtons}>
            <button className={`${styles.statusButton} ${styles.statusButtonActive}`}>
              Active
            </button>
            <button className={styles.statusButton}>Open RFQ</button>
            <button className={styles.statusButton}>29 Viewed</button>
            <button className={styles.statusButton}>20 Applied</button>
          </div>
          <button className={styles.daysButton}>3 More Days</button>
        </div>

        {/* Description Section */}
        <div className={styles.descriptionSection}>
          <p className={styles.descriptionText}>
            We require a fresh supply of premium-quality dragon fruit for an upcoming event scheduled this Sunday. The fruit should be visually appealing, and free from blemishes or spoilage to ensure they are suitable for direct serving and presentation.
          </p>
        </div>

        {/* Requirements Section */}
        <div className={styles.requirementsSection}>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Required Product:</span>
            <span className={styles.requirementValue}>30 KG Dragon fruit</span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Measurement unit:</span>
            <span className={styles.requirementValue}>KG</span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Price Range:</span>
            <span className={styles.requirementValue}>$05 Per KG</span>
          </div>
          <div className={styles.requirementItem}>
            <span className={styles.requirementLabel}>Requirement Expiring in:</span>
            <span className={styles.requirementValue}>5 Days</span>
          </div>
        </div>

        {/* Search and Filter Toolbar */}
        <RfqToolbar
          styles={styles}
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          statusValue={statusValue}
          onStatusChange={handleStatusChange}
          statusOptions={statusOptions}
          sortValue={sortValue}
          onSortChange={handleSortChange}
          sortOptions={sortOptions}
        />

        {/* Supplier Cards Grid */}
        <div className={styles.suppliersGrid}>
          {filteredSuppliers.length > 0 ? (
            filteredSuppliers.map((supplier) => (
              <QuoteCard key={supplier.id} quote={supplier}
              handlequoteclick={handlequoteclick} />
            ))
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>No suppliers found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
