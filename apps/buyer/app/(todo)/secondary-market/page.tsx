'use client';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { useLazyQuery } from '@apollo/client';
import { SECONDARY_PRODUCT_LIST } from '../../../graphql/queries';
import { usePathname, useSearchParams } from 'next/navigation';
import moment from 'moment';
import { useDebounce } from '../../../hooks/useDebounce';
import CenteredLoader from '../../../components/loader/CenteredLoader';
import { ProductListingCard } from 'apps/buyer/components/cards/ProductListingCard';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import PaginatedItems from 'apps/buyer/components/pagination/pagination';
import {
  BUYER_SECONDARY_ORDER_SEARCH,
  BUYER_SECONDARY_ORDER_VIEWDETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { CategorySection } from '../../../components/secondary-market/CategorySection';
import FilterToolbar from '../../../components/table-header/filter-toolbar';
import { Breadcrumb } from '../../../components/breadcrumb/breadcrumb';
import styles from './secondary-market.module.css';
import {
  getModeFromSearchParam,
} from '../../../components/secondary-market/market-data';
import { SecondaryMarketItem } from '../../../components/secondary-market/types';

const SORT_OPTIONS = [
  // { label: 'Sort By', value: 'Sort By' },
  { label: 'Oldest to Latest', value: 'asc' },
  { label: 'Latest to Oldest', value: 'desc' },
];
const DEFAULT_SORT = 'desc';

interface SecondaryProductDataProps {
  limit?: number;
}

interface SecondaryProductFilter {
  skip: number | null;
  asc: boolean | null;
  limit: number | null;
  categoryId: string | null;
  search: string | null;
  productType?: string;
}

export default function SecondaryProductData(props: SecondaryProductDataProps) {
  const pathName = usePathname();
  const searchParams = useSearchParams();
  const marketMode = getModeFromSearchParam(searchParams.get('market'));
  const requestedProductType = searchParams.get('productType')?.trim();
  const isLivestockProductType =
    (requestedProductType || '').toLowerCase() === 'livestock';
  const normalizedProductType =
    requestedProductType && requestedProductType.length > 0
      ? requestedProductType
      : marketMode === 'livestock'
      ? 'Livestock'
      : marketMode === 'resale'
      ? 'Agricultural'
      : undefined;
  const isLivestockMode = isLivestockProductType || marketMode === 'livestock';
  const effectiveMarketMode = isLivestockMode ? 'livestock' : marketMode;
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [listData, setListData] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState<string>(DEFAULT_SORT);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | undefined>();
  const [selectedCategoryName, setSelectedCategoryName] = useState<string | undefined>();
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<string | undefined>();
  const [selectedSubcategoryName, setSelectedSubcategoryName] = useState<string | undefined>();
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // Debounce search with 2 seconds delay
  const debouncedSearch = useDebounce(searchTerm, 2000);

  const [fetchTrainingList, { data, loading }] = useLazyQuery(
    SECONDARY_PRODUCT_LIST,
    { fetchPolicy: 'network-only' }
  );
  
  // Called custom socket connection Hook based on path
  useSocketHook(pathName);

  // Build filter object for API call - matches the exact structure provided
  const buildFilter = useCallback(() => {
    const filter: SecondaryProductFilter = {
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

    if (normalizedProductType) {
      filter.productType = normalizedProductType;
    }

    return filter;
  }, [
    debouncedSearch,
    selectedCategoryId,
    selectedSubcategoryId,
    currentPage,
    itemsPerPage,
    sortBy,
    normalizedProductType,
  ]);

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
    if (isLivestockMode) {
      return;
    }
    // Initialize socket listeners
    const cleanup = initializeSocketListeners(socket, 'List', setListData);

    // Cleanup listeners on unmount or socket change
    return cleanup;
  }, [isLivestockMode]);

  const handlePageChange = (selectedPage: number) => {
    setCurrentPage(selectedPage);
  };

  const handleCategoryClick = useCallback((categoryName: string, categoryId: string, subcategoryName?: string, subcategoryId?: string) => {
    if (subcategoryId) {
      setSelectedSubcategoryId(subcategoryId);
      setSelectedSubcategoryName(subcategoryName);
      setSelectedCategoryId(categoryId);
      setSelectedCategoryName(subcategoryName || categoryName);
    } else {
      setSelectedCategoryId(categoryId);
      setSelectedSubcategoryName(undefined);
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

  const displayItems = listData;
  const displayTotalCount = totalCount;

  const getCurrentLocationLabel = useCallback((item: SecondaryMarketItem) => {
    if (item?.locationLabel) return item.locationLabel;

    const locationSources = [
      item?.poDetails?.pickupAddress,
      item?.poDetails?.farmData?.location,
      item?.buyerDetails?.address,
      item?.poDetails?.buyer?.address,
    ];

    for (const location of locationSources) {
      if (!location) continue;
      const parts = [location.city, location.state, location.country].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }

    if (
      Array.isArray(item?.preferredVendorLocations) &&
      item.preferredVendorLocations.length > 0
    ) {
      return item.preferredVendorLocations[0] as string;
    }

    return undefined;
  }, []);

  const getRouteLabel = useCallback((item: SecondaryMarketItem) => {
    const pickupStateOrCity =
      item?.poDetails?.pickupAddress?.state ||
      item?.poDetails?.pickupAddress?.city ||
      item?.poDetails?.farmData?.location?.state ||
      item?.poDetails?.farmData?.location?.city;

    const deliveryAddress = Array.isArray((item?.poDetails as any)?.deliveryAddress)
      ? (item?.poDetails as any)?.deliveryAddress?.[0]
      : (item?.poDetails as any)?.deliveryAddress;
    const deliveryStateOrCity =
      deliveryAddress?.state ||
      deliveryAddress?.city ||
      item?.buyerDetails?.address?.state ||
      item?.buyerDetails?.address?.city ||
      item?.poDetails?.buyer?.address?.state ||
      item?.poDetails?.buyer?.address?.city;

    if (pickupStateOrCity && deliveryStateOrCity) {
      return `${pickupStateOrCity} -> ${deliveryStateOrCity}`;
    }
    if (pickupStateOrCity || deliveryStateOrCity) {
      return pickupStateOrCity || deliveryStateOrCity;
    }

    return undefined;
  }, []);

  const getEtaLabel = useCallback((item: SecondaryMarketItem) => {
    if (item?.etaLabel) return item.etaLabel;

    const expectedDeliveryDate = item?.poDetails?.expectedDeliveryDate;
    if (expectedDeliveryDate) {
      const deliveryDate = moment(expectedDeliveryDate);
      if (deliveryDate.isValid()) {
        const diffInDays = Math.max(
          deliveryDate.startOf('day').diff(moment().startOf('day'), 'days'),
          0
        );
        return `${diffInDays} ${diffInDays === 1 ? 'Day' : 'Days'}`;
      }
    }

    const estimatedPreparationTime = item?.estimatedPreparationTime;
    if (typeof estimatedPreparationTime === 'number') {
      return `${estimatedPreparationTime} ${
        estimatedPreparationTime === 1 ? 'Day' : 'Days'
      }`;
    }
    if (
      typeof estimatedPreparationTime === 'string' &&
      estimatedPreparationTime.trim()
    ) {
      const numericPrepTime = Number(estimatedPreparationTime);
      if (!Number.isNaN(numericPrepTime)) {
        return `${numericPrepTime} ${numericPrepTime === 1 ? 'Day' : 'Days'}`;
      }
    }

    return undefined;
  }, []);

  const getRerouteRadiusLabel = useCallback((item: SecondaryMarketItem) => {
    const rerouteRadiusValue =
      (item as any)?.poDetails?.rerouteRadius ??
      (item as any)?.poDetails?.livestockTransportDetails?.rerouteRadius ??
      (item as any)?.poDetails?.shipmentDetails?.rerouteRadius;

    if (typeof rerouteRadiusValue === 'number') {
      return `${rerouteRadiusValue} Miles`;
    }
    if (typeof rerouteRadiusValue === 'string' && rerouteRadiusValue.trim()) {
      return rerouteRadiusValue;
    }

    return '150 Miles';
  }, []);

  const mapItemToListingCardProps = useCallback((item: SecondaryMarketItem, index: number) => {
    const poDetails = item?.poDetails;
    const itemData:any = poDetails?.item;

    const productName =
      item?.productName || itemData?.name || poDetails?.productData?.productName || 'Product';
    const quantity = item?.quantity || itemData?.quantity || 0;
    const unit = itemData?.unit || item?.unit || '';
    const description = item?.description || poDetails?.notes || 'No description available';
    const productImage = itemData?.image || itemData?.extraImage?.[0]?.url || item?.image || null;
    const categoryName = poDetails?.categoryName || itemData?.categoryName || null;
    const subcategoryName = poDetails?.subcategoryName || itemData?.subCategoryName || null;
    const listedPrice =
      item?.listedPrice || item?.fixedPriceDetails?.price || item?.price || itemData?.price || 0;
    const createdAt = item?.createdAt || poDetails?.createdAt;
    const expiryDate =
      item?.expiryDate || item?.fixedPriceDetails?.availableUntil || item?.auctionDetails?.endTime;

    let expiresInDays = 0;
    if (typeof item?.expiresIn === 'number' && item.expiresIn >= 0) {
      expiresInDays = item.expiresIn;
    } else if (expiryDate) {
      expiresInDays = calculateExpiresInDays(expiryDate);
    }

    const preparationTime = Number(item?.estimatedPreparationTime || 0);
    const orderType = (item?.orderType || 'FIXED_PRICE') as 'AUCTION' | 'FIXED_PRICE';
    const isExpired =
      expiresInDays === 0 &&
      Boolean(expiryDate && (item?.expiryDate || item?.fixedPriceDetails?.availableUntil || item?.auctionDetails?.endTime));
    const status = isExpired ? 'expired' : 'active';
    const viewCount = item?.totalView || 0;
    const showLivestockMetrics = isLivestockMode;
    const currentLocationLabel = getCurrentLocationLabel(item);
    const routeLabel = getRouteLabel(item);
    const etaLabel = getEtaLabel(item);
    const rerouteRadiusLabel = getRerouteRadiusLabel(item);
    const orderStatus =
      poDetails?.orderStatus || item?.statusLabel || poDetails?.currentLocationStatus;

    return {
      key: item.id || item.key || index,
      id: item?.id || `secondary-item-${index}`,
      productName,
      productId: item?.id,
      quantity,
      unit,
      productImage,
      description,
      categoryName,
      subcategoryName,
      listedPrice,
      createdAt,
      expiresIn: expiresInDays,
      expiryDate: expiryDate || undefined,
      preparationTime,
      status,
      orderType,
      viewCount,
      showLivestockMetrics,
      currentLocationLabel: showLivestockMetrics ? currentLocationLabel : undefined,
      routeLabel: showLivestockMetrics ? routeLabel : undefined,
      etaLabel: showLivestockMetrics ? etaLabel : undefined,
      rerouteRadiusLabel: showLivestockMetrics ? rerouteRadiusLabel : undefined,
      orderStatus: showLivestockMetrics ? orderStatus : undefined,
    };
  }, [
    calculateExpiresInDays,
    getCurrentLocationLabel,
    getRouteLabel,
    getEtaLabel,
    getRerouteRadiusLabel,
    isLivestockMode,
  ]);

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
              marketMode={effectiveMarketMode}
              productTypeFilter={normalizedProductType}
            />
          </aside>

          {/* Right Content - Filters and Products */}
          <div className={styles.contentArea}>

             {/* Results Count */}
             <div className={styles.resultsHeader}>
              <span className={styles.resultsCount}>
                {displayTotalCount} {displayTotalCount === 1 ? 'Result' : 'Results'} Found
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
                    value: sortBy,
                    widthClassName: 'w-100 w-md-auto',
                    options: SORT_OPTIONS,
                    onChange: (value) => setSortBy(value as string),
                  },
                ]}
              />
            </div>

           

            {/* Products Grid */}
            {!loading && displayItems.length > 0 && (
              <div className={styles.productsGrid}>
                {displayItems.map((item, index) => {
                const mappedItem:any = mapItemToListingCardProps(item, index);
                return (
                  <ProductListingCard
                    key={mappedItem.key}
                    id={mappedItem.id}
                    productName={mappedItem.productName}
                    productId={mappedItem.productId}
                    quantity={mappedItem.quantity}
                    unit={mappedItem.unit}
                    productImage={mappedItem.productImage || undefined}
                    description={mappedItem.description}
                    enableDescriptionToggle={true}
                    descriptionPreviewLimit={200}
                    categoryName={mappedItem.categoryName || undefined}
                    subcategoryName={mappedItem.subcategoryName || undefined}
                    listedPrice={mappedItem.listedPrice}
                    createdAt={mappedItem.createdAt}
                    expiresIn={mappedItem.expiresIn}
                    expiryDate={mappedItem.expiryDate}
                    preparationTime={mappedItem.preparationTime}
                    status={mappedItem.status}
                    orderType={mappedItem.orderType}
                    viewCount={mappedItem.viewCount}
                    showLivestockMetrics={mappedItem.showLivestockMetrics}
                    currentLocationLabel={mappedItem.currentLocationLabel}
                    routeLabel={mappedItem.routeLabel}
                    etaLabel={mappedItem.etaLabel}
                    rerouteRadiusLabel={mappedItem.rerouteRadiusLabel}
                    orderStatus={mappedItem.orderStatus}
                    onClick={() => {
                      if (!item?.id) {
                        return;
                      }

                      if (!item?.isDummy) {
                        trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
                          orderId: item?.id,
                        });
                      }
                      const detailPageParams = new URLSearchParams({
                        id: item.id,
                      });
                      if (normalizedProductType) {
                        detailPageParams.set('productType', normalizedProductType);
                      }
                      window.location.href = `/productdetailpage?${detailPageParams.toString()}`;
                    }}
                  />
                );
              })}
              </div>
            )}

            {/* Loading and Empty States */}
            {loading && <CenteredLoader size="md" minHeight="300px" />}
            {!loading && displayItems.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: '300px', width: '100%', gap: '20px' }}>
                <p className='text-center fs-5 fw-bold'>No results found</p>
                {(selectedCategoryId || selectedSubcategoryId || searchTerm || sortBy !== DEFAULT_SORT) && (
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedCategoryId(undefined);
                      setSelectedCategoryName(undefined);
                      setSelectedSubcategoryId(undefined);
                      setSelectedSubcategoryName(undefined);
                      setSortBy(DEFAULT_SORT);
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
            {displayTotalCount > 0 && (
              <div className={styles.paginationSection}>
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={Array(displayTotalCount).fill(null)}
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
