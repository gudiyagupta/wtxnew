'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
} from 'react';
import ReactCountryFlag from 'react-country-flag';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Search } from 'lucide-react';

// Styles & Assets
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import '../spell-correction.css';
import arrowDown from '../../../assets/arrow-down.png';
import arrowUp from '../../../assets/arrow-up.png';
import WTXLogo from '../../../assets/wtx-logo.png';

// Components
import ProductCard3 from '../../../components/cards/product-card-3';
import { Spinner } from '@wtx/shared/ui';
import { CustomPagination } from 'apps/buyer/components';

// Utils
import { searchProducts } from 'apps/buyer/utils/elasticsearch';

// --- Types ---
type SearchPageProps = {
  params: { id?: string };
};

type ListingType = 'all' | 'future' | 'current';
type ProductType = 'all' | 'harvested' | 'not-harvested';
type ProductCategory = 'all' | 'agricultural' | 'livestock';

type SearchFilters = {
  minRating?: string;
  minPrice?: string;
  maxPrice?: string;
  minOrder?: number | string;
  unitType?: string;
  countries?: string[];
  listingType?: ListingType;
  productType?: ProductType;
  productCategory?: ProductCategory;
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

const SearchPage = ({ params }: SearchPageProps) => {
  const router = useRouter();
  const decodedId = params.id ? decodeURIComponent(params.id) : '';

  // --- Theme Color ---
  const navyBlue = '#183B59';

  // --- States ---
  const [loading, setLoading] = useState<boolean>(true);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [productListData, setProductListData] = useState<ProductCardItem[]>([]);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = 12;

  const [searchValue, setSearchValue] = useState<string>(decodedId);
  const [spellCorrection, setSpellCorrection] = useState<string | null>(null);
  const [showSpellCorrection, setShowSpellCorrection] =
    useState<boolean>(false);

  const [minRating, setMinRating] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [unitType, setUnitType] = useState('');
  const [listingType, setListingType] = useState<ListingType>('all');
  const [productType, setProductType] = useState<ProductType>('all');
  const [productCategory, setProductCategory] =
    useState<ProductCategory>('all');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [wtxApprovedSeller, setWtxApprovedSeller] = useState<boolean>(false);
  const [wtxApprovedFarm, setWtxApprovedFarm] = useState<boolean>(false);
  const [resetToggle, setResetToggle] = useState<boolean>(false);

  const [countryArray, setCountryArray] = useState<Country[]>([]);
  const [countryData, setCountryData] = useState<Country[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [expand, setExpand] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  /** Zero Product Result Mode: when search returns 0 results, we show all active products with a message */
  const [zeroResultMode, setZeroResultMode] = useState<boolean>(false);

  const hasActiveFilters =
    minRating !== '' ||
    minPrice !== '' ||
    maxPrice !== '' ||
    minOrder !== '' ||
    unitType !== '' ||
    selectedCountries.length > 0 ||
    listingType !== 'all' ||
    productType !== 'all' ||
    productCategory !== 'all' ||
    wtxApprovedSeller ||
    wtxApprovedFarm;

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
      thumbnailImageSrc:
        item?.image || 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png',
      itemImageSrc: item?.images,
      isHarvest: item?.isFutureHarvest,
      type: item?.isFutureHarvest ? 'Future Listing' : 'Current Listing',
      status: item?.isFutureHarvest ? 'Not Harvested' : 'Harvested',
      wtxApprovedSeller: item?.wtxApprovedSeller,
      wtxApprovedFarm: item?.wtxApprovedFarm,
    }));

  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((res) => res.json())
      .then((result) => {
        const transformed = result?.data.map(
          (c: { name: string; iso2: string }) => ({
            name: c.name,
            countryCode: c.iso2,
            value: c.iso2.toLowerCase(),
          })
        );
        setCountryArray(transformed);
        setCountryData(transformed);
      })
      .catch((err) => console.error('Country Fetch Error:', err));
  }, []);

  useEffect(() => {
    if (!countrySearch) {
      setCountryData(countryArray);
    } else {
      const filtered = countryArray.filter((c) =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase())
      );
      setCountryData(filtered);
    }
  }, [countrySearch, countryArray]);

  const fetchProducts = useCallback(
    async (customSearchValue?: string) => {
      setLoading(true);
      const searchTarget = customSearchValue ?? searchValue;

      try {
        const normalizedMinOrder = minOrder ? Number(minOrder) : undefined;
        const normalizedMinRating = minRating ? Number(minRating) : undefined;

        const filters: SearchFilters = {
          minPrice,
          maxPrice,
          minOrder:
            normalizedMinOrder !== undefined && isNaN(normalizedMinOrder)
              ? undefined
              : normalizedMinOrder,
          unitType,
          averageRating:
            normalizedMinRating !== undefined && isNaN(normalizedMinRating)
              ? undefined
              : normalizedMinRating,
          countries: selectedCountries,
          listingType,
          productType,
          productCategory:
            productCategory === 'all' ? undefined : productCategory,
          wtxApprovedSeller: wtxApprovedSeller || undefined,
          wtxApprovedFarm: wtxApprovedFarm || undefined,
          from: currentPage * pageSize,
          size: pageSize,
        };

        const result: SearchResult = await searchProducts(
          searchTarget,
          filters
        );
        const hadSearchTerm = (searchTarget ?? '').trim().length > 0;
        const zeroResults =
          (result.products?.length ?? 0) === 0 && (result.totalHits ?? 0) === 0;

        if (hadSearchTerm && zeroResults) {
          // Zero Product Result Mode: pivot to platform-level abundance — show all active products (empty-string search)
          const fallbackResult: SearchResult = await searchProducts(
            '',
            filters
          );
          setProductListData(formatProducts(fallbackResult.products || []));
          setTotalResults(fallbackResult.totalHits || 0);
          setZeroResultMode(true);
        } else {
          setProductListData(formatProducts(result.products || []));
          setTotalResults(result.totalHits || 0);
          setZeroResultMode(false);
        }

        if (
          result.spellCorrection &&
          result.spellCorrection.toLowerCase() !== searchTarget.toLowerCase()
        ) {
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
    },
    [
      searchValue,
      minRating,
      minPrice,
      maxPrice,
      minOrder,
      unitType,
      selectedCountries,
      listingType,
      productType,
      productCategory,
      wtxApprovedSeller,
      wtxApprovedFarm,
      currentPage,
      pageSize,
    ]
  );

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [fetchProducts, resetToggle]);

  const handleCountryChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value || e.target.id;
    setSelectedCountries((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    );
  };

  const handleReset = () => {
    setMinRating('');
    setMinPrice('');
    setMaxPrice('');
    setMinOrder('');
    setUnitType('');
    setSelectedCountries([]);
    setProductType('all');
    setListingType('all');
    setProductCategory('all');
    setWtxApprovedSeller(false);
    setWtxApprovedFarm(false);
    setCurrentPage(0);
    setResetToggle(!resetToggle);
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.overflow = showMobileFilters ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [showMobileFilters]);

  const FiltersSection = ({
    onClose,
    isMobile = false,
  }: {
    onClose?: () => void;
    isMobile?: boolean;
  }) => {
    const applyAndClose = () => {
      fetchProducts();
      if (onClose) onClose();
    };

    return (
      <div className={isMobile ? 'search-filter-panel' : ''}>
        {!isMobile && (
          <div
            className="d-flex align-items-center gap-2 cursor-pointer mb-4"
            onClick={() => router.back()}
          >
            <ArrowLeft size={20} color="black" />
            <span className="font-bold text-[16px] text-black">Back</span>
          </div>
        )}

        <h3
          className="mb-4 fw-bold"
          style={{ fontSize: '24px', color: navyBlue }}
        >
          Filters
        </h3>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Product Reviews
          </h5>
          {['All', '1.0 & up', '2.0 & up', '3.0 & up', '4.0 & up', '5.0'].map(
            (label, idx) => {
              const val = idx === 0 ? '' : idx.toString();
              return (
                <div key={label} className="form-check mb-1">
                  <input
                    className="form-check-input"
                    type="radio"
                    name={`rating-${isMobile ? 'mobile' : 'desktop'}`}
                    id={`rating-${isMobile ? 'm' : 'd'}-${idx}`}
                    checked={minRating === val}
                    onChange={() => setMinRating(val)}
                  />
                  <label
                    className="form-check-label fw-medium"
                    htmlFor={`rating-${isMobile ? 'm' : 'd'}-${idx}`}
                    style={{ color: navyBlue }}
                  >
                    {label}
                  </label>
                </div>
              );
            }
          )}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Product Category
          </h5>
          {(['all', 'agricultural', 'livestock'] as ProductCategory[]).map(
            (category) => (
              <div key={category} className="form-check mb-1">
                <input
                  className="form-check-input"
                  type="radio"
                  name={`productCategory-${isMobile ? 'mobile' : 'desktop'}`}
                  id={`${category}-${isMobile ? 'm' : 'd'}-category`}
                  checked={productCategory === category}
                  onChange={() => setProductCategory(category)}
                />
                <label
                  className="form-check-label fw-medium"
                  htmlFor={`${category}-${isMobile ? 'm' : 'd'}-category`}
                  style={{ color: navyBlue }}
                >
                  {category === 'all'
                    ? 'All'
                    : category.charAt(0).toUpperCase() + category.slice(1)}
                </label>
              </div>
            )
          )}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Product Type
          </h5>
          {(['all', 'current', 'future'] as ListingType[]).map((type) => (
            <div key={type} className="form-check mb-1">
              <input
                className="form-check-input"
                type="radio"
                name={`listingType-${isMobile ? 'mobile' : 'desktop'}`}
                id={`${type}-${isMobile ? 'm' : 'd'}`}
                checked={listingType === type}
                onChange={() => setListingType(type)}
              />
              <label
                className="form-check-label fw-medium"
                htmlFor={`${type}-${isMobile ? 'm' : 'd'}`}
                style={{ color: navyBlue }}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)} Listing
              </label>
            </div>
          ))}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Harvest Status
          </h5>
          {(['all', 'harvested', 'not-harvested'] as ProductType[]).map(
            (status) => (
              <div key={status} className="form-check mb-1">
                <input
                  className="form-check-input"
                  type="radio"
                  name={`productType-${isMobile ? 'mobile' : 'desktop'}`}
                  id={`${status}-${isMobile ? 'm' : 'd'}`}
                  checked={productType === status}
                  onChange={() => setProductType(status)}
                />
                <label
                  className="form-check-label fw-medium"
                  htmlFor={`${status}-${isMobile ? 'm' : 'd'}`}
                  style={{ color: navyBlue }}
                >
                  {status.replace('-', ' ').toUpperCase()}
                </label>
              </div>
            )
          )}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Price Range
          </h5>
          <div className="filter-inline-row">
            <input
              type="number"
              placeholder="Min"
              className="form-control"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <span className="filter-inline-dash" style={{ color: navyBlue }}>
              -
            </span>
            <input
              type="number"
              placeholder="Max"
              className="form-control"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Min. Order
          </h5>
          <div className="filter-inline-row">
            <input
              type="number"
              placeholder="Quantity"
              className="form-control"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
            />
            <span className="filter-inline-dash" style={{ color: navyBlue }}>
              -
            </span>
            <select
              className="form-select"
              value={unitType}
              onChange={(e) => setUnitType(e.target.value)}
            >
              <option value="">Unit</option>
              <option value="tons">Tons</option>
              <option value="kilograms">KG</option>
              <option value="units">Units</option>
              <option value="head">Head</option>
              <option value="liters">Liters</option>
            </select>
          </div>
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>
            Supplier Feature
          </h5>
          {/*
          <div className="form-check mb-1">
            <input
              className="form-check-input"
              type="checkbox"
              name={`supplierFeature-${isMobile ? 'mobile' : 'desktop'}`}
              id={`verified-seller-${isMobile ? 'm' : 'd'}`}
              checked={wtxApprovedSeller}
              onChange={(e) => setWtxApprovedSeller(e.target.checked)}
            />
            <label className="form-check-label fw-medium" htmlFor={`verified-seller-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
              Verified Seller
            </label>
          </div>
          */}
          <div className="form-check mb-1">
            <input
              className="form-check-input"
              type="checkbox"
              name={`supplierFeature-${isMobile ? 'mobile' : 'desktop'}`}
              id={`verified-farm-${isMobile ? 'm' : 'd'}`}
              checked={wtxApprovedFarm}
              onChange={(e) => setWtxApprovedFarm(e.target.checked)}
            />
            <label
              className="form-check-label fw-medium"
              htmlFor={`verified-farm-${isMobile ? 'm' : 'd'}`}
              style={{ color: navyBlue }}
            >
              Verified Farm
            </label>
          </div>
        </section>

        <section className="mb-4">
          <div
            className="d-flex justify-content-between align-items-center cursor-pointer mb-2"
            onClick={() => setExpand(!expand)}
          >
            <h5
              className="fw-bold text-[16px] mb-0"
              style={{ color: navyBlue }}
            >
              Seller Country
            </h5>
            <img
              src={expand ? arrowUp.src : arrowDown.src}
              alt="toggle"
              width={12}
            />
          </div>
          {expand && (
            <div className="mt-2">
              <input
                type="search"
                className="form-control mb-2"
                placeholder="Search countries..."
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
              />
              <div
                className="pe-2"
                style={{ maxHeight: '200px', overflowY: 'auto' }}
              >
                {countryData.length > 0 ? (
                  countryData.map((c) => (
                    <div key={c.name} className="form-check mb-1">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id={`${c.name}-${isMobile ? 'm' : 'd'}`}
                        value={c.name}
                        checked={selectedCountries.includes(c.name)}
                        onChange={handleCountryChange}
                      />
                      <label
                        className="form-check-label d-flex align-items-center gap-2 fw-medium"
                        htmlFor={`${c.name}-${isMobile ? 'm' : 'd'}`}
                        style={{ color: navyBlue }}
                      >
                        <ReactCountryFlag countryCode={c.countryCode} svg />
                        <span
                          className="text-truncate"
                          style={{ maxWidth: '150px' }}
                        >
                          {c.name}
                        </span>
                      </label>
                    </div>
                  ))
                ) : (
                  <p className="small text-muted">No countries found</p>
                )}
              </div>
            </div>
          )}
        </section>

        <div className="d-flex gap-2 mt-4 mb-5 mb-md-0 flex-column flex-sm-row">
          <button
            className=" w-100 fw-bold"
            style={{
              backgroundColor: navyBlue,
              color: 'white',
              borderRadius: '10px',
              height: '46px',
            }}
            onClick={applyAndClose}
          >
            Apply
          </button>
          <button
            className=" btn-outline-secondary w-100 fw-bold"
            style={{ borderRadius: '10px', height: '46px', border: 'none' }}
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: '100vw',
        height: 'calc(100vh - 90px)',
        marginTop: '90px',
        overflowY: 'auto',
        scrollbarWidth: 'none',
      }}
      className="d-flex flex-column flex-md-row gap-4 pl-2 pr-5"
    >
      {/* Dynamic Styling for Radio and Checkboxes */}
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
        <div
          className="col-12 col-md-4 col-lg-3 col-xl-2 border-end d-none d-md-block"
          style={{
            position: 'sticky',
            top: '0',
            height: '100%',
            overflowY: 'auto',
          }}
        >
          <FiltersSection />
        </div>

        {/* --- Product Listing Section --- */}
        <div className="col-12 col-md-8 col-lg-9 col-xl-10">
          <div className="mb-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
              <h1
                className="fw-bold display-6 mb-0"
                style={{ color: navyBlue }}
              >
                Find new products
              </h1>
              <button
                className="btn btn-outline-secondary d-md-none search-filter-btn"
                onClick={() => setShowMobileFilters(true)}
                type="button"
                aria-label="Open filters"
              >
                Filters
              </button>
            </div>
            <div className="position-relative mt-3 search-input-wrapper">
              <span className="position-absolute top-50 translate-middle-y ps-3">
                <Search size={18} className="text-muted" />
              </span>
              <input
                className="form-control search-input"
                type="search"
                value={searchValue}
                placeholder="Search by product name"
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setCurrentPage(0);
                }}
              />
              <button
                className="btn btn-outline-secondary d-md-none search-filter-inline"
                type="button"
                onClick={() => setShowMobileFilters(true)}
                aria-label="Open filters"
              >
                <i className="pi pi-sliders-h" />
              </button>
            </div>

            {/* Did You Mean Banner */}
            {showSpellCorrection && spellCorrection && (
              <div className="spell-correction-banner my-4">
                <div className="alert alert-info d-flex align-items-center justify-content-between">
                  <div className="d-flex align-items-center">
                    <i className="fa fa-lightbulb-o me-2"></i>
                    <span>
                      Showing products for &apos;<strong>{searchValue}</strong>
                      &apos;. Search instead for &apos;
                      <button
                        className="btn btn-link p-0 text-decoration-none fw-bold"
                        onClick={() => {
                          setSearchValue(spellCorrection);
                          setShowSpellCorrection(false);
                          setCurrentPage(0); // Reset pagination

                          // Trigger new search with corrected term
                          const filters = {
                            minRating,
                            minPrice,
                            maxPrice,
                            minOrder,
                            unitType,
                            countries: selectedCountries,
                            listingType,
                            productType,
                            productCategory:
                              productCategory === 'all'
                                ? undefined
                                : productCategory,
                            wtxApprovedSeller: wtxApprovedSeller || undefined,
                            wtxApprovedFarm: wtxApprovedFarm || undefined,
                          };

                          // Update search value and fetch products in one go
                          const searchWithCorrection = async () => {
                            setLoading(true);
                            setSpellCorrection(null);
                            setShowSpellCorrection(false);

                            try {
                              const searchFilters = {
                                ...filters,
                                minPrice: filters?.minPrice,
                                maxPrice: filters?.maxPrice,
                                minOrder: filters?.minOrder,
                                unitType: filters?.unitType,
                                averageRating: filters?.minRating,
                                countries:
                                  filters?.countries || selectedCountries,
                                from: 0, // Reset to first page
                                size: pageSize,
                              };

                              const result = await searchProducts(
                                spellCorrection,
                                searchFilters
                              );

                              // Process products
                              const list = result.products?.map(
                                (item: SearchProduct) => {
                                  return {
                                    title: item?.name,
                                    price: `${item?.unitPrice}`,
                                    quantity: item?.minQuantity,
                                    unit: item?.unitType,
                                    discount: `${item?.discountedPrice}`,
                                    rating: item?.rating,
                                    country: item?.country,
                                    Id: item?.id,
                                    thumbnailImageSrc:
                                      item?.image || WTXLogo.src,
                                    itemImageSrc: item?.images,
                                    isHarvest: item?.isFutureHarvest,
                                    type:
                                      item?.isFutureHarvest === false ||
                                      item?.isFutureHarvest === null
                                        ? 'Current Listing'
                                        : 'Future Listing',
                                    status:
                                      item?.isFutureHarvest === false ||
                                      item?.isFutureHarvest === null
                                        ? 'Harvested'
                                        : 'Not Harvested',
                                    wtxApprovedSeller: item?.wtxApprovedSeller,
                                    wtxApprovedFarm: item?.wtxApprovedFarm,
                                  };
                                }
                              );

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
                        style={{
                          color: '#0066cc',
                          textDecoration: 'underline',
                        }}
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
              </div>
            )}

            {/* Zero Product Result Mode: message when search had 0 results and we show all products */}
            {zeroResultMode && !loading && !hasActiveFilters && (
              <div
                className="alert alert-light border my-4 py-3 px-4"
                style={{ color: navyBlue }}
              >
                We don&apos;t have &quot;{searchValue}&quot; right now. But here
                are {totalResults.toLocaleString()} products available on
                WorldTradeX you may be interested in.
              </div>
            )}
          </div>

          <Spinner show={loading}>
            {productListData.length > 0 ? (
              <>
                {/* --- Row-Cols-LG-3 forces exactly 3 per row on Desktop --- */}
                <div className="search-results-grid">
                  {productListData.map((item, index) => (
                    <Fragment key={item.Id + index}>
                      <ProductCard3
                        items={item}
                        unique={index}
                        countryArray={countryArray}
                      />
                    </Fragment>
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
              </>
            ) : (
              !loading &&
              !initialLoad && (
                <div className="text-center py-5 my-5">
                  <Search size={64} className="text-muted mb-3" />
                  <h3 className="text-muted fw-bold">No Products Found</h3>
                  <button
                    className="btn btn-primary mt-3"
                    style={{ backgroundColor: navyBlue, border: 'none' }}
                    onClick={handleReset}
                  >
                    Clear all filters
                  </button>
                </div>
              )
            )}
          </Spinner>
        </div>
      </Fragment>

      {/* --- Mobile Filters Drawer --- */}
      {showMobileFilters && (
        <div className="mobile-filters-overlay d-md-none">
          <div className="mobile-filters-sheet">
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div
                className="d-flex align-items-center gap-2 cursor-pointer"
                onClick={() => setShowMobileFilters(false)}
              >
                <ArrowLeft size={20} color="black" />
                <span className="fw-bold" style={{ color: navyBlue }}>
                  Filters
                </span>
              </div>
              <button
                className="btn btn-link text-decoration-none text-muted"
                onClick={() => setShowMobileFilters(false)}
              >
                Close
              </button>
            </div>
            <FiltersSection
              isMobile
              onClose={() => setShowMobileFilters(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
