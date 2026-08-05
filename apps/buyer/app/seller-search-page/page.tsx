'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { formatUnit } from '@wtx/helper';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { Search, ArrowLeft } from 'lucide-react';
import { FilterPanel } from '../../components/seller-search/FilterPanel';
import {
  VendorCard,
  Vendor,
  Product,
} from '../../components/seller-search/VendorCard';
import { VendorCardSkeletonList } from '../../components/seller-search/VendorCardSkeleton';
import { CustomPagination } from '../../components';
import { SELLERS_BY_PRODUCT } from '../../graphql/queries';
import { BECOME_SELLER, WTX_LOGO_2 } from '../../assets';
import { useDebounce } from '../../hooks/useDebounce';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { slugify } from '../../utils/functions';
import styles from './page.module.css';
import {
  searchBarVariants,
  cardVariants,
  gridContainerVariants,
  zeroResultsVariants,
  zeroResultItemVariants,
} from '../../utils/motionVariants';

// Helper to build address string from location object
const formatLocationAddress = (
  loc:
    | {
        addressLine1?: string;
        addressLine2?: string;
        city?: string;
        state?: string;
        country?: string;
        zipCode?: string;
      }
    | null
    | undefined
): string => {
  if (!loc) return '';
  const parts = [
    loc.addressLine1,
    loc.addressLine2,
    loc.city,
    loc.state,
    loc.country,
    loc.zipCode,
  ].filter(Boolean);
  return parts.join(', ');
};

// Helper function to map API response to Vendor interface
const mapApiResponseToVendor = (
  item: {
    seller: any;
    products: any[];
    farms?: any[];
  },
  // Supplied by the page so prices follow the buyer's selected display currency.
  formatPrice: (value: number | string) => string
): Vendor => {
  const seller = item.seller;
  const products = item.products || [];
  const farms = item.farms || [];

  // Get seller address string
  const addressParts = [];
  if (seller.address) {
    if (seller.address.addressLine1)
      addressParts.push(seller.address.addressLine1);
    if (seller.address.city) addressParts.push(seller.address.city);
    if (seller.address.state) addressParts.push(seller.address.state);
    if (seller.address.country) addressParts.push(seller.address.country);
    if (seller.address.postalCode) addressParts.push(seller.address.postalCode);
  }
  const sellerAddress = addressParts.length > 0 ? addressParts.join(', ') : '';
  const farmAddress =
    farms.length > 0 ? formatLocationAddress(farms[0]?.location) : '';
  const address =
    sellerAddress ||
    farmAddress ||
    seller.registrationInformation?.street ||
    '';

  // Get brand text from company logo or business name
  const brandText = seller.step3Data?.companyLogo?.name
    ? seller.step3Data.companyLogo.name.replace(/\.[^/.]+$/, '') // Remove file extension
    : seller.businessName?.substring(0, 8).toUpperCase();

  // Get logo image from seller - priority: companyLogo > image > images[0]
  let logoImage: string | undefined;
  if (seller.step3Data?.companyLogo?.url) {
    logoImage = seller.step3Data.companyLogo.url;
  } else {
    logoImage = WTX_LOGO_2.src;
  }

  // Get seller images: from seller.image or seller.images array
  const sellerImages: string[] = [];
  if (seller.image) {
    sellerImages.push(seller.image);
  }
  if (seller.images && Array.isArray(seller.images)) {
    seller.images.forEach((img: any) => {
      if (img?.url) {
        sellerImages.push(img.url);
      }
    });
  }

  // Map products
  const mappedProducts: Product[] = products.slice(0, 4).map((product: any) => {
    const productImage =
      product.images && product.images.length > 0
        ? product.images[0].url
        : product.image ||
          (typeof BECOME_SELLER === 'string'
            ? BECOME_SELLER
            : BECOME_SELLER.src);

    const price = product.discountedPrice || product.unitPrice || '0';
    const originalPrice =
      product.discountedPrice && product.unitPrice
        ? product.unitPrice
        : undefined;

    const minOrder = product.minQuantity
      ? `Min. order- ${product.minQuantity} ${formatUnit(product.unitType) || ''}`
      : 'N/A';

    return {
      id: product.id,
      image: productImage,
      title: product.name || 'Product',
      category: product.keywords || 'Category',
      currentPrice: formatPrice(price),
      originalPrice: originalPrice
        ? `${formatPrice(originalPrice)} Per ${formatUnit(product.unitType) || 'Unit'}`
        : undefined,
      minOrder,
      rating: product.rating || 0,
      productCategoryName: product.productCategoryName,
      productSubCategoryName: product.productSubCategoryName,
    };
  });

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL_SELLER || '';
  const registeredBusinessName =
    seller.step1Data?.registeredBusinessName ?? seller.businessName;
  const storefrontUrl = registeredBusinessName
    ? `${baseUrl}/seller-storefront/${slugify(registeredBusinessName)}`
    : '';

  return {
    id: seller.id,
    name: seller.businessName || seller.fullName || 'Seller',
    rating: seller.rating || 0,
    reviewCount: seller.reviewCount || 0,
    address,
    icon: undefined,
    brandText,
    logoImage,
    products: mappedProducts,
    sellerImages: sellerImages.length > 0 ? sellerImages : undefined,
    isStoreFrontEnabled: seller.isStoreFrontEnabled || false,
    storefrontUrl,
  };
};

const SellerSearchPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { convertPrice } = useConvertedPrice();
  const initialSearchQuery = searchParams.get('q') || '';
  const showCategories = !initialSearchQuery;

  // Search state
  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [searchFocused, setSearchFocused] = useState(false);

  // Debounce search query with 2 second delay
  const debouncedSearchQuery = useDebounce(searchQuery, 2000);

  // Pagination state (cursor-based). `pageNumber` is a display-only counter — cursor
  // pagination has no page-number jump, so it only tracks how many Next/Prev clicks
  // happened, not an actual offset sent to the server.
  const [cursor, setCursor] = useState<string | null>(null);
  const [direction, setDirection] = useState<'NEXT' | 'PREV'>('NEXT');
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 10;

  // Filter states
  const [minRating, setMinRating] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('all'); // 'all', 'verified', 'non-verified'
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<{
    name: string;
    id: string;
  } | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<{
    name: string;
    id: string;
  } | null>(null);

  const [appliedFilters, setAppliedFilters] = useState({
    minRating: '',
    selectedCountries: [] as string[],
    selectedStates: [] as string[],
    selectedCities: [] as string[],
    verifiedFilter: 'all',
    category: null as { name: string; id: string } | null,
    subcategory: null as { name: string; id: string } | null,
  });

  // Build query variables
  const queryVariables = useMemo(() => {
    const input: any = {
      verified: null,
      cursor: null,
      direction: null,
      seller: null,
      minRating: null,
      limit: null,
      countries: null,
      sellerState: null,
      sellerCity: null,
      productSubCategoryName: null,
      productCategoryName: null,
    };

    if (debouncedSearchQuery) {
      input.seller = debouncedSearchQuery;
    }

    input.cursor = cursor;
    input.direction = direction;
    input.limit = pageSize;

    if (appliedFilters.minRating) {
      input.minRating = parseFloat(appliedFilters.minRating);
    }

    if (appliedFilters.selectedCountries.length > 0) {
      input.countries = appliedFilters.selectedCountries;
    }

    if (
      appliedFilters.selectedStates &&
      appliedFilters.selectedStates.length > 0
    ) {
      input.sellerState = appliedFilters.selectedStates;
    }

    if (
      appliedFilters.selectedCities &&
      appliedFilters.selectedCities.length > 0
    ) {
      input.sellerCity = appliedFilters.selectedCities;
    }

    if (appliedFilters.verifiedFilter === 'verified') {
      input.verified = true;
    } else if (appliedFilters.verifiedFilter === 'non-verified') {
      input.verified = false;
    }

    if (!debouncedSearchQuery) {
      if (appliedFilters.category) {
        input.productCategoryName = appliedFilters.category.name;
      }
      if (appliedFilters.subcategory) {
        input.productSubCategoryName = appliedFilters.subcategory.name;
      }
    }

    return { input };
  }, [debouncedSearchQuery, cursor, direction, pageSize, appliedFilters]);

  // Fetch vendors using GraphQL
  const { data, loading, error, refetch } = useQuery(SELLERS_BY_PRODUCT, {
    variables: queryVariables,
    fetchPolicy: 'network-only',
  });

  // Map API response to vendors
  const vendors = useMemo(() => {
    if (!data?.sellersByProduct?.items) return [];
    return data.sellersByProduct.items.map((item: any) =>
      mapApiResponseToVendor(item, convertPrice)
    );
  }, [data, convertPrice]);

  const totalItems = data?.sellersByProduct?.totalSellerCount || 0;
  const pageInfo = data?.sellersByProduct?.pageInfo;
  const resultsMessage =
    typeof data?.sellersByProduct?.message === 'string'
      ? data.sellersByProduct.message
      : undefined;
  const resultsCountText = resultsMessage
    ? resultsMessage.includes('{count}') || resultsMessage.includes('{total}')
      ? resultsMessage.replace(/\{(?:count|total)\}/i, String(totalItems))
      : resultsMessage.includes('%d')
      ? resultsMessage.replace('%d', String(totalItems))
      : `${resultsMessage}`
    : `${totalItems} Growers & Suppliers found`;

  // Update search query from URL params and clear category filters when search query changes
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    setSearchQuery(urlQuery);

    if (urlQuery) {
      setSelectedCategory(null);
      setSelectedSubcategory(null);
      setAppliedFilters((prev) => ({
        ...prev,
        category: null,
        subcategory: null,
      }));
    }
  }, [searchParams]);

  // Reset to first page when filters or debounced search query change
  useEffect(() => {
    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  }, [debouncedSearchQuery, appliedFilters]);

  // Update URL when debounced search query changes
  useEffect(() => {
    const currentQuery = searchParams.get('q') || '';
    const debouncedQuery = debouncedSearchQuery.trim();

    if (debouncedQuery && debouncedQuery !== currentQuery) {
      router.push(
        `/seller-search-page?q=${encodeURIComponent(debouncedQuery)}`
      );
    } else if (!debouncedQuery && currentQuery) {
      router.push('/seller-search-page');
    }
  }, [debouncedSearchQuery, searchParams, router]);

  // Cascade reset: when countries change, clear states and cities
  useEffect(() => {
    setSelectedStates([]);
    setSelectedCities([]);
  }, [selectedCountries]);

  // Cascade reset: when states change, clear cities
  useEffect(() => {
    setSelectedCities([]);
  }, [selectedStates]);

  const handleRatingChange = (rating: string) => setMinRating(rating);

  const handleCountryToggle = (country: string) => {
    setSelectedCountries((prev) =>
      prev.includes(country)
        ? prev.filter((c) => c !== country)
        : [...prev, country]
    );
  };

  const handleCountrySearchChange = (search: string) =>
    setCountrySearch(search);

  const handleVerifiedFilterChange = (filter: string) =>
    setVerifiedFilter(filter);

  const handleStateToggle = (state: string) => {
    setSelectedStates((prev) =>
      prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]
    );
  };

  const handleCityToggle = (city: string) => {
    setSelectedCities((prev) =>
      prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
    );
  };

  const handleApply = () => {
    setAppliedFilters({
      minRating,
      selectedCountries,
      selectedStates,
      selectedCities,
      verifiedFilter,
      category: selectedCategory,
      subcategory: selectedSubcategory,
    });
  };

  const handleReset = () => {
    setMinRating('');
    setSelectedCountries([]);
    setCountrySearch('');
    setVerifiedFilter('all');
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    setSelectedStates([]);
    setSelectedCities([]);
    setAppliedFilters({
      minRating: '',
      selectedCountries: [],
      selectedStates: [],
      selectedCities: [],
      verifiedFilter: 'all',
      category: null,
      subcategory: null,
    });
    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  };

  const handleCategoryClick = (
    categoryName: string,
    categoryId: string,
    subcategoryName?: string,
    subcategoryId?: string
  ) => {
    let newCategory: { name: string; id: string } | null = null;
    let newSubcategory: { name: string; id: string } | null = null;

    if (subcategoryName && subcategoryId) {
      newCategory = { name: categoryName, id: categoryId };
      newSubcategory = { name: subcategoryName, id: subcategoryId };
    } else {
      newCategory = { name: categoryName, id: categoryId };
      newSubcategory = null;
    }

    setSelectedCategory(newCategory);
    setSelectedSubcategory(newSubcategory);

    setAppliedFilters({
      minRating,
      selectedCountries,
      selectedStates,
      selectedCities,
      verifiedFilter,
      category: newCategory,
      subcategory: newSubcategory,
    });

    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handlePostRequirement = (vendorId: string) => {
    console.log('Post requirement for vendor:', vendorId);
  };

  const handleChatNow = (vendorId: string) => {
    console.log('Chat with vendor:', vendorId);
  };

  const handleViewStorefront = (vendorId: string) => {
    console.log('View storefront for vendor:', vendorId);
  };

  const contentRef = useRef<HTMLElement>(null);

  const handleNextPage = () => {
    if (!pageInfo?.hasNextPage) return;
    setCursor(pageInfo.endCursor ?? null);
    setDirection('NEXT');
    setPageNumber((prev) => prev + 1);
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevPage = () => {
    if (!pageInfo?.hasPreviousPage) return;
    setCursor(pageInfo.startCursor ?? null);
    setDirection('PREV');
    setPageNumber((prev) => Math.max(1, prev - 1));
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.content}>
        {/* Filters Sidebar */}
        <motion.aside
          className={styles.filtersSidebar}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <button
            className={styles.backButton}
            onClick={() => router.back()}
            type="button"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <FilterPanel
            minRating={minRating}
            selectedCountries={selectedCountries}
            countrySearch={countrySearch}
            verifiedFilter={verifiedFilter}
            onRatingChange={handleRatingChange}
            onCountryToggle={handleCountryToggle}
            onCountrySearchChange={handleCountrySearchChange}
            onVerifiedFilterChange={handleVerifiedFilterChange}
            onApply={handleApply}
            onReset={handleReset}
            showCategories={showCategories}
            onCategoryClick={handleCategoryClick}
            selectedStates={selectedStates}
            onStateToggle={handleStateToggle}
            selectedCities={selectedCities}
            onCityToggle={handleCityToggle}
          />
        </motion.aside>

        {/* Results Section */}
        <main className={styles.resultsSection} ref={contentRef}>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
          {/* Search Bar */}
          <h3 className="p-5">Find Growers and Suppliers</h3>

          {/* Stage 1: Search bar with focus elevation */}
          <div className={styles.searchBarContainer}>
            <form onSubmit={handleSearch} className={styles.searchForm}>
              <motion.div
                className={styles.searchInputWrapper}
                variants={searchBarVariants}
                animate={searchFocused ? 'focused' : 'idle'}
                style={{ borderRadius: '8px' }}
              >
                <Search size={20} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={handleSearchInputChange}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className={styles.searchInput}
                />
              </motion.div>
            </form>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={resultsCountText}
              className={styles.resultsHeader}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className={styles.resultsCount}>{resultsCountText}</h2>
            </motion.div>
          </AnimatePresence>
          </motion.div>

          {/* Loading state — skeleton cards, matching VendorCard layout */}
          {loading ? (
            <div className={styles.vendorsList}>
              <VendorCardSkeletonList count={4} />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  key="error"
                  className={styles.noResults}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.22 }}
                >
                  <p>Error loading vendors. Please try again.</p>
                  <button className={styles.clearFiltersBtn} onClick={() => refetch()}>
                    Retry
                  </button>
                </motion.div>
              )}

              {!error && vendors.length > 0 ? (
                <motion.div
                  key={`vendors-${pageNumber}`}
                  variants={gridContainerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className={styles.vendorsList}>
                    {vendors.map((vendor: Vendor, index: number) => (
                      <motion.div
                        key={vendor.id}
                        custom={index}
                        variants={cardVariants}
                        layout
                      >
                        <VendorCard
                          vendor={vendor}
                          onPostRequirement={handlePostRequirement}
                          onChatNow={handleChatNow}
                          onViewStorefront={handleViewStorefront}
                        />
                      </motion.div>
                    ))}
                  </div>
                  {(pageInfo?.hasNextPage || pageInfo?.hasPreviousPage) && (
                    <div className={styles.paginationContainer}>
                      <CustomPagination
                        totalItems={totalItems}
                        currentPage={pageNumber - 1}
                        pageSize={pageSize}
                        variant="simple"
                        hasNextPage={pageInfo?.hasNextPage ?? false}
                        hasPreviousPage={pageInfo?.hasPreviousPage ?? false}
                        onNext={handleNextPage}
                        onPrev={handlePrevPage}
                      />
                    </div>
                  )}
                </motion.div>
              ) : !error && (
                /* Stage 10: Zero results with intelligent message */
                <motion.div
                  key="no-vendors"
                  variants={zeroResultsVariants}
                  initial="hidden"
                  animate="visible"
                  className={styles.noResults}
                >
                  <motion.p custom={0} variants={zeroResultItemVariants} initial="hidden" animate="visible">
                    No vendors found matching your criteria.
                  </motion.p>
                  <motion.button
                    custom={1}
                    variants={zeroResultItemVariants}
                    initial="hidden"
                    animate="visible"
                    className={styles.clearFiltersBtn}
                    onClick={handleReset}
                    whileTap={{ scale: 0.97 }}
                  >
                    Clear all filters
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </main>
      </div>
    </div>
  );
};

export default SellerSearchPage;
