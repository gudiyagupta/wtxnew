'use client';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_LIST } from '../../../graphql/queries';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import { useDebounce } from '../../../hooks/useDebounce';
import NoDataFound from '../../../components/no-data-found';
import CenteredLoader from '../../../components/loader/CenteredLoader';
import { SecondaryMarketCard } from 'apps/buyer/components/cards/secondaryMarket-card';
import { ProductListingCard } from 'apps/buyer/components/cards/ProductListingCard';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import {
  BUYER_LIST_YOUR_SECONDARY_ORDER,
  BUYER_SECONDARY_ORDER_FILTER,
  BUYER_SECONDARY_ORDER_SEARCH,
  BUYER_SECONDARY_ORDER_VIEWDETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { CategorySection } from '../../../components/secondary-market/CategorySection';
import FilterToolbar from '../../../components/table-header/filter-toolbar';
import { Breadcrumb } from '../../../components/breadcrumb/breadcrumb';
import styles from './secondary-market.module.css';

const SORT_OPTIONS = [
  // { label: 'Sort By', value: 'Sort By' },
  { label: 'Oldest to Latest', value: 'asc' },
  { label: 'Latest to Oldest', value: 'desc' },
];

export default function SecondaryProductData(props: any) {
  const router = useRouter();
  const pathName = usePathname();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [listData, setListData] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState<string>('Sort By');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | undefined>();
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>();
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // Debounce search with 2 seconds delay
  const debouncedSearch = useDebounce(searchTerm, 2000);

  const [fetchTrainingList, { data, loading, refetch }] = useLazyQuery(
    SECONDARY_PRODUCT_LIST,
    { fetchPolicy: 'network-only' }
  );
  
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);

  // Build filter object for API call - matches the exact structure provided
  const buildFilter = useCallback(() => {
    const filter: any = {
      skip: null,
      asc: null,
      limit: null,
      categoryId: null,
      search: null,
    };

    // Skip filter (for pagination)
    filter.skip = currentPage * itemsPerPage;

    // Limit filter
    filter.limit = itemsPerPage;

    // Search filter - use debounced search value (backend handles this)
    if (debouncedSearch && debouncedSearch.trim()) {
      filter.search = debouncedSearch.trim();
    }

    // Category filter - pass subcategory ID in categoryId field (or category ID if no subcategory)
    if (selectedSubcategoryId) {
      filter.categoryId = selectedSubcategoryId;
    } else if (selectedCategoryId) {
      filter.categoryId = selectedCategoryId;
    }

    // Sort filter (asc/desc) - send true or false
    if (sortBy === 'asc') {
      filter.asc = true;
    } else if (sortBy === 'desc') {
      filter.asc = false;
    }

    return filter;
  }, [debouncedSearch, selectedCategoryId, selectedSubcategoryId, currentPage, itemsPerPage, sortBy]);

  // Setting the API data based on search and filter
  useEffect(() => {
    const filter = buildFilter();
    fetchTrainingList({ variables: { filter } });
  }, [buildFilter, fetchTrainingList]);

  useEffect(() => {
    if (data && data?.secondaryProductList?.data) {
      setListData(data?.secondaryProductList?.data);
      setTotalCount(data?.secondaryProductList?.totalCount || 0);
    }
  }, [data]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedSearch, selectedCategoryId, selectedSubcategoryId, sortBy]);
  
  // Called Socket connection and update api data based on different events listener
  useEffect(() => {
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(socket, 'List', setListData);

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [socket]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const handleCategoryClick = useCallback((categoryName: string, categoryId: string, subcategoryName?: string, subcategoryId?: string) => {
    if (subcategoryId) {
      setSelectedSubcategoryId(subcategoryId);
      setSelectedCategoryId(categoryId);
      setSelectedCategoryName(subcategoryName || categoryName);
    } else {
      setSelectedCategoryId(categoryId);
      setSelectedSubcategoryId(undefined);
      setSelectedCategoryName(categoryName);
    }
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    trackMixpanelEvent(BUYER_SECONDARY_ORDER_SEARCH, {
      searchKeyword: value,
    });
  }, []);

  // Calculate expires in days from expiryDate
  const calculateExpiresInDays = useCallback((expiryDate: string | undefined): number => {
    if (!expiryDate) return 0;
    try {
      const expiry = moment(expiryDate);
      const now = moment();
      // Check if expiry date is valid
      if (!expiry.isValid()) {
        console.warn('Invalid expiry date:', expiryDate);
        return 0;
      }
      const diffInDays = expiry.diff(now, 'days');
      // Return 0 if expired or invalid, otherwise return the positive days
      return diffInDays > 0 ? diffInDays : 0;
    } catch (error) {
      console.error('Error calculating expiry days:', error, expiryDate);
      return 0;
    }
  }, []);

  // Use data directly from API (filtering and sorting handled server-side)
  const displayItems = listData;

  return (
    <>
      <div
        className={`container-fluid custom-tab-container-1 mt-15 ${
          !props?.limit && 'my-8'
        } px-7`}
      >
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Secondary Markets' },
          ]}
        />

        {/* Header Section */}
        {/* <div className="d-flex align-items-center justify-content-between w-100 mb-8">
          <div className="d-flex align-items-center">
            <img
              src="/data/backButton.png"
              alt="back"
              className="back-button1 cursor-pointer"
              onClick={() => (window.location.href = '/')}
            />
            <h2 className="m-0 p-0 ms-2">
              Products on Secondary Marketplace
            </h2>
          </div>
          <button
            onClick={() => {
              window.location.href = '/list-order';
              trackMixpanelEvent(BUYER_LIST_YOUR_SECONDARY_ORDER);
            }}
            className="btn btn-primary"
          >
            List Your Order
          </button>
        </div> */}

        {/* Main Content Layout */}
        <div className={styles.mainLayout}>
          {/* Left Sidebar - Category Section */}
          <aside className={styles.sidebar}>
            <CategorySection
              onCategoryClick={handleCategoryClick}
              selectedCategoryId={selectedCategoryId}
              selectedSubcategoryId={selectedSubcategoryId}
            />
          </aside>

          {/* Right Content - Filters and Products */}
          <div className={styles.contentArea}>

             {/* Results Count */}
             <div className={styles.resultsHeader}>
              <span className={styles.resultsCount}>
                {totalCount} {totalCount === 1 ? 'Result' : 'Results'} Found
              </span>
            </div>
            
            {/* Filter Toolbar */}
            <div className={styles.filterSection}>
              <FilterToolbar
                className="justify-content-md-end flex-wrap gap-2 gap-lg-3"
                searchConfig={{
                  placeholder: 'Search by product name',
                  value: searchTerm,
                  widthClassName: 'w-100 w-lg-50',
                  onChange: (value) => handleSearchChange(value),
                  onSubmit: (value) => handleSearchChange(value),
                }}
                dropdowns={[
                  {
                    id: 'secondary-market-sort',
                    placeholder: 'Sort By',
                    value: sortBy,
                    widthClassName: 'w-100 w-md-auto',
                    options: SORT_OPTIONS,
                    onChange: (value) => setSortBy(value as string),
                  },
                ]}
              />
            </div>

           

            {/* Products Grid */}
            {!loading && listData.length > 0 && (
              <div className={styles.productsGrid}>
                {displayItems?.map((item: any, index: number) => {
                const poDetails = item?.poDetails;
                const itemData = poDetails?.item;
                
                // Map all available data properly based on the provided JSON structure
                const productName = item?.productName || itemData?.name || poDetails?.productData?.productName || 'Product';
                const quantity = item?.quantity || itemData?.quantity || 0;
                const unit = itemData?.unit || item?.unit || '';
                const description = item?.description || poDetails?.notes || 'No description available';
                
                // Product image - get from item image or extraImage
                const productImage = itemData?.image || itemData?.extraImage?.[0]?.url || null;
                
                // Only show category/subcategory if they are not null
                const categoryName = poDetails?.categoryName || itemData?.categoryName || null;
                const subcategoryName = poDetails?.subcategoryName || itemData?.subCategoryName || null;
                
                // Price mapping - prioritize listedPrice, then fixedPriceDetails, then price
                const listedPrice = item?.listedPrice || item?.fixedPriceDetails?.price || item?.price || itemData?.price || 0;
                const createdAt = item?.createdAt || poDetails?.createdAt;
                
                // Get expiry date - prioritize expiryDate field from root level
                const expiryDate = item?.expiryDate || item?.fixedPriceDetails?.availableUntil || item?.auctionDetails?.endTime;
                // Calculate days until expiry from expiryDate
                // If expiresIn is already provided by API and is a number, use it; otherwise calculate from expiryDate
                let expiresInDays = 0;
                if (typeof item?.expiresIn === 'number' && item.expiresIn >= 0) {
                  // Use the expiresIn value from API if available
                  expiresInDays = item.expiresIn;
                } else if (expiryDate) {
                  // Calculate from expiryDate if expiresIn is not available
                  expiresInDays = calculateExpiresInDays(expiryDate);
                }
                // Pass the calculated days to component
                const expiresIn = expiresInDays;
                
                // Preparation time
                const preparationTime = item?.estimatedPreparationTime || 0;
                
                // Highest bid for auctions
                const highestBid = item?.highestBid;
                const orderType = item?.orderType || 'FIXED_PRICE';
                
                // Determine status - check if expired (expiresInDays is 0 and expiryDate exists, meaning date has passed)
                const isExpired = expiresInDays === 0 && expiryDate && (item?.expiryDate || item?.fixedPriceDetails?.availableUntil || item?.auctionDetails?.endTime);
                const status = isExpired ? 'expired' : 'active';
                
                // View count
                const viewCount = item?.totalView || 0;

                return (
                  <ProductListingCard
                    key={item.id || item.key || index}
                    id={item?.id}
                    productName={productName}
                    productId={item?.id}
                    quantity={quantity}
                    unit={unit}
                    productImage={productImage}
                    description={description}
                    enableDescriptionToggle={true}
                    descriptionPreviewLimit={200}
                    categoryName={categoryName}
                    subcategoryName={subcategoryName}
                    listedPrice={listedPrice}
                    createdAt={createdAt}
                    expiresIn={expiresIn}
                    expiryDate={expiryDate}
                    preparationTime={preparationTime}
                    status={status}
                    orderType={orderType}
                    viewCount={viewCount}
                    onClick={() => {
                      trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
                        orderId: item?.id,
                      });
                      window.location.href = `/productdetailpage?id=${item?.id}`;
                    }}
                  />
                );
              })}
              </div>
            )}

            {/* Loading and Empty States */}
            {loading && <CenteredLoader size="md" minHeight="300px" />}
            {!loading && listData.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '300px', width: '100%', gap: '20px' }}>
                <p className='text-center fs-5 fw-bold'>No results found</p>
                {(selectedCategoryId || selectedSubcategoryId || searchTerm || sortBy !== 'Sort By') && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategoryId(undefined);
                      setSelectedCategoryName(undefined);
                      setSelectedSubcategoryId(undefined);
                      setSortBy('Sort By');
                      setCurrentPage(0);
                    }}
                    className="btn btn-outline-secondary btn-custom-radius"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            )}

            {/* Pagination */}
            {totalCount > 0 && (
              <div className={styles.paginationSection}>
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={Array(totalCount).fill(null)}
                  setItemOffset={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
