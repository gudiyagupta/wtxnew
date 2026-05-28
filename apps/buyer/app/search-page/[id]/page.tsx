'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import '../spell-correction.css';
import WTXLogo from '../../../assets/wtx-logo.png';

import ProductCard3 from '../../../components/cards/product-card-3';
import { CustomPagination } from 'apps/buyer/components';
import { SkeletonGrid } from '../../../components/skeletons/SkeletonCard';
import { searchProducts } from 'apps/buyer/utils/elasticsearch';
import FiltersSection, { FilterValues } from './FiltersSection';
import {
  searchBarVariants,
  cardVariants,
  gridContainerVariants,
  filterDrawerVariants,
  filterOverlayVariants,
  zeroResultsVariants,
  zeroResultItemVariants,
} from 'apps/buyer/utils/motionVariants';

type SearchPageProps = {
  params: { id?: string };
};

type ListingType = 'all' | 'future' | 'current';
type ProductType = 'all' | 'harvested' | 'not-harvested';

type SearchFilters = {
  minRating?: string;
  minPrice?: string;
  maxPrice?: string;
  minOrder?: number | string;
  unitType?: string;
  countries?: string[];
  listingType?: ListingType;
  productType?: ProductType;
  averageRating?: number;
  from?: number;
  size?: number;
  wtxApprovedSeller?: boolean;
  wtxApprovedFarm?: boolean;
};

type Country = {
  name: string;
  countryCode: string;
  value: string;
};

type SearchProduct = {
  name: string;
  unitPrice: number | string;
  minQuantity: number;
  unitType: string;
  discountedPrice?: number | string;
  rating?: number;
  country?: string;
  id: string;
  image?: string;
  images?: string[];
  isFutureHarvest?: boolean | null;
  wtxApprovedSeller?: boolean;
  wtxApprovedFarm?: boolean;
};

type ProductCardItem = {
  title: string;
  price: string;
  quantity: number;
  unit: string;
  discount?: number | string | null;
  rating?: number;
  country?: string;
  Id: string;
  thumbnailImageSrc: string;
  itemImageSrc?: string[];
  isHarvest?: boolean | null;
  type: string;
  status: string;
  wtxApprovedSeller?: boolean;
  wtxApprovedFarm?: boolean;
};

type SearchResult = {
  products?: SearchProduct[];
  totalHits?: number;
  spellCorrection?: string | null;
  suggestions?: unknown;
};

const getInitialFilterValues = (): FilterValues => ({
  minRating: '',
  minPrice: '',
  maxPrice: '',
  minOrder: '',
  unitType: '',
  selectedCountries: [],
  listingType: 'all',
  productType: 'all',
  wtxApprovedSeller: false,
  wtxApprovedFarm: false,
});

const SearchPage = ({ params }: SearchPageProps) => {
  const router = useRouter();
  const decodedId = params.id ? decodeURIComponent(params.id) : '';
  const navyBlue = "#183B59";

  const [loading, setLoading] = useState<boolean>(true);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [productListData, setProductListData] = useState<ProductCardItem[]>([]);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);
  const pageSize = 12;

  const [searchValue, setSearchValue] = useState<string>(decodedId);
  const [spellCorrection, setSpellCorrection] = useState<string | null>(null);
  const [showSpellCorrection, setShowSpellCorrection] = useState<boolean>(false);

  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(getInitialFilterValues());
  const [countryArray, setCountryArray] = useState<Country[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [zeroResultMode, setZeroResultMode] = useState<boolean>(false);

  const hasActiveFilters =
    appliedFilters.minRating !== '' ||
    appliedFilters.minPrice !== '' ||
    appliedFilters.maxPrice !== '' ||
    appliedFilters.minOrder !== '' ||
    appliedFilters.unitType !== '' ||
    appliedFilters.selectedCountries.length > 0 ||
    appliedFilters.listingType !== 'all' ||
    appliedFilters.productType !== 'all' ||
    appliedFilters.wtxApprovedSeller ||
    appliedFilters.wtxApprovedFarm;

  const formatProducts = (products: SearchProduct[] = []): ProductCardItem[] =>
    products.map((item) => ({
      title: item?.name,
      price: `${item?.unitPrice}`,
      quantity: item?.minQuantity,
      unit: item?.unitType,
      discount: item?.discountedPrice ?? null,
      rating: item?.rating,
      country: item?.country,
      Id: item?.id,
      thumbnailImageSrc: item?.image || 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png',
      itemImageSrc: item?.images,
      isHarvest: item?.isFutureHarvest,
      type: item?.isFutureHarvest ? 'Future Listing' : 'Current Listing',
      status: item?.isFutureHarvest ? 'Not Harvested' : 'Harvested',
      wtxApprovedSeller: item?.wtxApprovedSeller,
      wtxApprovedFarm: item?.wtxApprovedFarm,
    }));

  const fetchProducts = useCallback(async (customSearchValue?: string) => {
    setLoading(true);
    const searchTarget = customSearchValue ?? searchValue;

    try {
      const normalizedMinOrder = appliedFilters.minOrder ? Number(appliedFilters.minOrder) : undefined;
      const normalizedMinRating = appliedFilters.minRating ? Number(appliedFilters.minRating) : undefined;

      const filters: SearchFilters = {
        minPrice: appliedFilters.minPrice,
        maxPrice: appliedFilters.maxPrice,
        minOrder: normalizedMinOrder !== undefined && isNaN(normalizedMinOrder) ? undefined : normalizedMinOrder,
        unitType: appliedFilters.unitType,
        averageRating: normalizedMinRating !== undefined && isNaN(normalizedMinRating) ? undefined : normalizedMinRating,
        countries: appliedFilters.selectedCountries,
        listingType: appliedFilters.listingType,
        productType: appliedFilters.productType,
        wtxApprovedSeller: appliedFilters.wtxApprovedSeller || undefined,
        wtxApprovedFarm: appliedFilters.wtxApprovedFarm || undefined,
        from: currentPage * pageSize,
        size: pageSize,
      };

      const result: SearchResult = await searchProducts(searchTarget, filters);
      const hadSearchTerm = (searchTarget ?? '').trim().length > 0;
      const zeroResults = (result.products?.length ?? 0) === 0 && (result.totalHits ?? 0) === 0;

      if (hadSearchTerm && zeroResults) {
        const fallbackResult: SearchResult = await searchProducts('', filters);
        setProductListData(formatProducts(fallbackResult.products || []));
        setTotalResults(fallbackResult.totalHits || 0);
        setZeroResultMode(true);
      } else {
        setProductListData(formatProducts(result.products || []));
        setTotalResults(result.totalHits || 0);
        setZeroResultMode(false);
      }

      if (result.spellCorrection && result.spellCorrection.toLowerCase() !== searchTarget.toLowerCase()) {
        setSpellCorrection(result.spellCorrection);
        setShowSpellCorrection(true);
      } else {
        setShowSpellCorrection(false);
      }
    } catch (error) {
      console.error('Search Error:', error);
      setProductListData([]);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [searchValue, appliedFilters, currentPage, pageSize]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [fetchProducts]);

  const handleFilterApply = (values: FilterValues) => {
    setAppliedFilters(values);
    setCurrentPage(0);
  };

  const handleFilterReset = () => {
    setAppliedFilters(getInitialFilterValues());
    setCurrentPage(0);
  };

  const handleCountryArrayFetched = (countries: Country[]) => {
    setCountryArray(countries);
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = showMobileFilters ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [showMobileFilters]);

  return (
    <div style={{ width: "100vw", height: "calc(100vh - 90px)", marginTop: "90px", overflowY: "auto", scrollbarWidth: "none" }} className="d-flex flex-column flex-md-row gap-4 pl-2 pr-5">
      <style jsx global>{`
        .form-check-input:checked {
          background-color: ${navyBlue} !important;
          border-color: ${navyBlue} !important;
        }
        .form-check-input:focus {
          border-color: ${navyBlue} !important;
          box-shadow: 0 0 0 0.25rem rgba(24, 59, 89, 0.25) !important;
        }
      `}</style>

      <Fragment>
        {/* --- Sidebar Filters (Desktop) --- */}
        <div className="col-12 col-md-4 col-lg-3 col-xl-2 border-end d-none d-md-block" style={{ position: "sticky", top: "0", height: "100%", overflowY: "auto" }}>
          <FiltersSection
            initialValues={appliedFilters}
            onApply={handleFilterApply}
            onReset={handleFilterReset}
            onCountryArrayFetched={handleCountryArrayFetched}
            onBack={() => router.back()}
          />
        </div>

        {/* --- Product Listing Section --- */}
        <div className="col-12 col-md-8 col-lg-9 col-xl-10">
          <div className="mb-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
              <h1 className="fw-bold display-6 mb-0" style={{ color: navyBlue }}>Find new products</h1>
              <button
                className="btn btn-outline-secondary d-md-none search-filter-btn"
                onClick={() => setShowMobileFilters(true)}
                type="button"
                aria-label="Open filters"
              >
                Filters
              </button>
            </div>

            {/* Stage 1: Search bar with focus elevation */}
            <motion.div
              className="position-relative mt-3 search-input-wrapper"
              variants={searchBarVariants}
              animate={searchFocused ? 'focused' : 'idle'}
              style={{ borderRadius: '8px' }}
            >
              <span className="position-absolute top-50 translate-middle-y ps-3">
                <Search size={18} className="text-muted" />
              </span>
              <input
                className="form-control search-input"
                type="search"
                value={searchValue}
                placeholder="Search by product name"
                onChange={(e) => { setSearchValue(e.target.value); setCurrentPage(0); }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              <button
                className="btn btn-outline-secondary d-md-none search-filter-inline"
                type="button"
                onClick={() => setShowMobileFilters(true)}
                aria-label="Open filters"
              >
                <i className="pi pi-sliders-h" />
              </button>
            </motion.div>

            {/* Spell correction banner */}
            <AnimatePresence>
              {showSpellCorrection && spellCorrection && (
                <motion.div
                  className="spell-correction-banner my-4"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="alert alert-info d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <i className="fa fa-lightbulb-o me-2"></i>
                      <span>
                        Showing products for &apos;<strong>{searchValue}</strong>&apos;. Search instead for &apos;
                        <button
                          className="btn btn-link p-0 text-decoration-none fw-bold"
                          onClick={() => {
                            setSearchValue(spellCorrection);
                            setShowSpellCorrection(false);
                            setCurrentPage(0);

                            const searchWithCorrection = async () => {
                              setLoading(true);
                              setSpellCorrection(null);
                              setShowSpellCorrection(false);

                              try {
                                const searchFilters = {
                                  minPrice: appliedFilters.minPrice,
                                  maxPrice: appliedFilters.maxPrice,
                                  minOrder: appliedFilters.minOrder,
                                  unitType: appliedFilters.unitType,
                                  averageRating: appliedFilters.minRating,
                                  countries: appliedFilters.selectedCountries,
                                  from: 0,
                                  size: pageSize
                                };
                                const result = await searchProducts(spellCorrection, searchFilters);
                                const list = result.products?.map((item: SearchProduct) => ({
                                  title: item?.name,
                                  price: `${item?.unitPrice}`,
                                  quantity: item?.minQuantity,
                                  unit: item?.unitType,
                                  discount: `${item?.discountedPrice}`,
                                  rating: item?.rating,
                                  country: item?.country,
                                  Id: item?.id,
                                  thumbnailImageSrc: item?.image || WTXLogo.src,
                                  itemImageSrc: item?.images,
                                  isHarvest: item?.isFutureHarvest,
                                  type: item?.isFutureHarvest === false || item?.isFutureHarvest === null ? 'Current Listing' : 'Future Listing',
                                  status: item?.isFutureHarvest === false || item?.isFutureHarvest === null ? 'Harvested' : 'Not Harvested',
                                  wtxApprovedSeller: item?.wtxApprovedSeller,
                                  wtxApprovedFarm: item?.wtxApprovedFarm,
                                }));
                                setProductListData(list || []);
                                setTotalResults(result.totalHits || 0);
                              } catch (error) {
                                console.error('Error fetching products:', error);
                                setProductListData([]);
                                setTotalResults(0);
                              } finally {
                                setLoading(false);
                              }
                            };
                            searchWithCorrection();
                          }}
                          style={{ color: '#0066cc', textDecoration: 'underline' }}
                        >
                          {spellCorrection}
                        </button>
                        &apos;
                      </span>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => setShowSpellCorrection(false)}
                      style={{ fontSize: '12px' }}
                    >
                      ✕
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stage 10: Zero-results with intelligent suggestions */}
            <AnimatePresence>
              {zeroResultMode && !loading && !hasActiveFilters && (
                <motion.div
                  variants={zeroResultsVariants}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  className="my-4"
                  style={{
                    background: 'linear-gradient(135deg, #f8f9ff 0%, #eef2ff 100%)',
                    border: '1px solid #e0e7ff',
                    borderRadius: '12px',
                    padding: '16px 20px',
                    color: navyBlue,
                  }}
                >
                  <motion.p
                    className="mb-1 fw-semibold"
                    custom={0}
                    variants={zeroResultItemVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ fontSize: '15px' }}
                  >
                    No exact matches for &ldquo;{searchValue}&rdquo;
                  </motion.p>
                  <motion.p
                    className="mb-0 text-muted"
                    custom={1}
                    variants={zeroResultItemVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ fontSize: '13px' }}
                  >
                    Showing {totalResults.toLocaleString()} related products available on WorldTradeX you may be interested in.
                  </motion.p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stage 7: Skeleton loading OR Stage 6: animated results grid */}
          {loading ? (
            <SkeletonGrid count={pageSize} />
          ) : (
            <AnimatePresence mode="wait">
              {productListData.length > 0 ? (
                <motion.div
                  key="results"
                  variants={gridContainerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="search-results-grid">
                    {productListData.map((item, index) => (
                      <motion.div
                        key={item.Id + index}
                        custom={index}
                        variants={cardVariants}
                        layout
                      >
                        <ProductCard3 items={item} unique={index} countryArray={countryArray} />
                      </motion.div>
                    ))}
                  </div>
                  <div className="d-flex justify-content-center mt-5 mb-5">
                    <CustomPagination
                      totalItems={totalResults}
                      currentPage={currentPage}
                      pageSize={pageSize}
                      onPageChange={(page) => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  </div>
                </motion.div>
              ) : !initialLoad && (
                <motion.div
                  key="empty"
                  className="text-center py-5 my-5"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Search size={64} className="text-muted mb-3" />
                  <h3 className="text-muted fw-bold">No Products Found</h3>
                  <button
                    className="btn btn-primary mt-3"
                    style={{ backgroundColor: navyBlue, border: 'none' }}
                    onClick={handleFilterReset}
                  >
                    Clear all filters
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </Fragment>

      {/* Stage 4: Mobile Filters Drawer with animated slide-up */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              className="mobile-filters-overlay d-md-none"
              variants={filterOverlayVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={() => setShowMobileFilters(false)}
              style={{ backdropFilter: 'blur(4px)' }}
            />
            <motion.div
              className="mobile-filters-sheet d-md-none"
              variants={filterDrawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex align-items-center justify-content-between mb-4">
                <span className="fw-bold" style={{ color: navyBlue }}>Filters</span>
                <button className="btn btn-link text-decoration-none text-muted" onClick={() => setShowMobileFilters(false)}>Close</button>
              </div>
              <FiltersSection
                initialValues={appliedFilters}
                onApply={(values) => {
                  handleFilterApply(values);
                  setShowMobileFilters(false);
                }}
                onReset={() => {
                  handleFilterReset();
                  setShowMobileFilters(false);
                }}
                onCountryArrayFetched={handleCountryArrayFetched}
                isMobile
                onClose={() => setShowMobileFilters(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchPage;