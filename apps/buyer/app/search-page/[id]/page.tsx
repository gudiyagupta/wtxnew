'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AIFilterChips, { ParsedSearchIntent } from 'apps/buyer/components/ai-searchbar/AIFilterChips';
import DeepSearchPanel from 'apps/buyer/components/ai-searchbar/DeepSearchPanel';
import { getSearchOutcome, isUsableAiIntent } from 'apps/buyer/components/ai-searchbar/aiSearchState';

import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import '../spell-correction.css';
import '../scroll-performance.css';
import WTXLogo from '../../../assets/wtx-logo.png';

import ProductCard3 from '../../../components/cards/product-card-3';
import ProductCard3Skeleton from '../../../components/cards/product-card-3-skeleton';
import { CustomPagination } from 'apps/buyer/components';
import { searchProducts } from 'apps/buyer/utils/elasticsearch';
import { fetchAiQuery } from 'apps/buyer/utils/functions';
import { useDispatch } from 'react-redux';
import FiltersSection, { FilterValues } from './FiltersSection';
import {
  getSearchStateKey,
  readSearchPageScroll,
  readSearchPageState,
  saveSearchPageScroll,
  saveSearchPageState,
} from './searchStateStorage';
import {
  searchBarVariants,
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
type ProductCategory = 'all' | 'agricultural' | 'livestock';

type SearchFilters = {
  minRating?: string;
  minPrice?: string;
  maxPrice?: string;
  minOrder?: number | string;
  unitType?: string;
  countries?: string[];
  states?: string[];
  cities?: string[];
  listingType?: ListingType;
  productType?: ProductType;
  productCategory?: ProductCategory;
  averageRating?: number;
  from?: number;
  size?: number;
  cursor?: string | null;
  direction?: 'NEXT' | 'PREV';
  wtxApprovedSeller?: boolean;
  wtxApprovedFarm?: boolean;
  relevanceSort?: boolean;
  searchMode?: 'standard' | 'ai-strict';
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

type PageInfo = {
  startCursor: string | null;
  endCursor: string | null;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

type SearchResult = {
  products?: SearchProduct[];
  totalHits?: number;
  spellCorrection?: string | null;
  suggestions?: unknown;
  pageInfo?: PageInfo | null;
};

const getInitialFilterValues = (): FilterValues => ({
  minRating: '',
  minPrice: '',
  maxPrice: '',
  minOrder: '',
  unitType: '',
  selectedCountries: [],
  selectedStates: [],
  selectedCities: [],
  listingType: 'all',
  productType: 'all',
  productCategory: 'all',
  wtxApprovedSeller: false,
  wtxApprovedFarm: false,
});

const SearchPage = ({ params }: SearchPageProps) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const decodedId = params.id ? decodeURIComponent(params.id) : '';
  const navyBlue = '#183B59';

  const [loading, setLoading] = useState<boolean>(true);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [productListData, setProductListData] = useState<ProductCardItem[]>([]);
  const [totalResults, setTotalResults] = useState<number>(0);
  // Cursor pagination. `pageNumber` is display-only (Prev/Next click counter) —
  // cursor pagination has no page-number jump, unlike the old `from`/pageSize offset.
  const [cursor, setCursor] = useState<string | null>(null);
  const [direction, setDirection] = useState<'NEXT' | 'PREV'>('NEXT');
  const [pageNumber, setPageNumber] = useState(1);
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const pageSize = 12;

  const [searchValue, setSearchValue] = useState<string>(decodedId);
  const [spellCorrection, setSpellCorrection] = useState<string | null>(null);
  const [showSpellCorrection, setShowSpellCorrection] =
    useState<boolean>(false);

  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(getInitialFilterValues());
  const [aiIntent, setAiIntent] = useState<ParsedSearchIntent | null>(null);
  // Effective ES search term when AI is active (the parsed product), distinct from the
  // displayed phrase in searchValue. null => normal search using searchValue.
  const [aiSearchKeyword, setAiSearchKeyword] = useState<string | null>(null);
  const [isAiEnabled, setIsAiEnabled] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  // Gates the first fetch until the mount effect below has restored any persisted
  // filters / AI intent, so the initial search runs with them already applied.
  const [intentInitialized, setIntentInitialized] = useState(false);
  const [aiThinkingPhase, setAiThinkingPhase] = useState(0);

  const [countryArray, setCountryArray] = useState<Country[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [zeroResultMode, setZeroResultMode] = useState<boolean>(false);
  const latestSearchRequestRef = useRef(0);
  // Set when a restored snapshot already carries its result page, so the debounced search
  // below stands down once instead of re-running (and rebuilding) the query.
  const skipNextFetchRef = useRef(false);
  const [restoredScrollTop, setRestoredScrollTop] = useState<{
    content: number;
    window: number;
  } | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLElement>(null);
  const [gridColumns, setGridColumns] = useState(3);

  // Detect grid column count for responsive stagger animation
  useEffect(() => {
    const detectColumns = () => {
      if (!gridRef.current) return;
      const style = window.getComputedStyle(gridRef.current);
      const columns = style.getPropertyValue('grid-template-columns').split(' ').length;
      setGridColumns(columns);
    };

    detectColumns();
    window.addEventListener('resize', detectColumns, { passive: true });
    return () => window.removeEventListener('resize', detectColumns);
  }, [loading]);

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
      thumbnailImageSrc:
        item?.image || 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png',
      itemImageSrc: item?.images,
      isHarvest: item?.isFutureHarvest,
      type: item?.isFutureHarvest ? 'Future Listing' : 'Current Listing',
      status: item?.isFutureHarvest ? 'Not Harvested' : 'Harvested',
      wtxApprovedSeller: item?.wtxApprovedSeller,
      wtxApprovedFarm: item?.wtxApprovedFarm,
    }));

  const fetchProducts = useCallback(async (customSearchValue?: string) => {
    const requestId = ++latestSearchRequestRef.current;
    setLoading(true);
    // AI search keys ES off the parsed product (aiSearchKeyword); normal search uses searchValue.
    const searchTarget = customSearchValue ?? aiSearchKeyword ?? searchValue;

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
        states: appliedFilters.selectedStates,
        cities: appliedFilters.selectedCities,
        listingType: appliedFilters.listingType,
        productType: appliedFilters.productType,
        productCategory: appliedFilters.productCategory === 'all' ? undefined : appliedFilters.productCategory,
        wtxApprovedSeller: appliedFilters.wtxApprovedSeller || undefined,
        wtxApprovedFarm: appliedFilters.wtxApprovedFarm || undefined,
        relevanceSort: aiSearchKeyword != null,
        searchMode: aiSearchKeyword != null ? 'ai-strict' : 'standard',
        cursor,
        direction,
        size: pageSize,
      };

      const result: SearchResult = await searchProducts(
        searchTarget,
        filters
      );
      if (requestId !== latestSearchRequestRef.current) return;
      const outcome = getSearchOutcome(result);
      setProductListData(formatProducts(outcome.products));
      setTotalResults(outcome.totalHits);
      setZeroResultMode(outcome.hasNoResults);
      setPageInfo(result.pageInfo ?? null);

      if (result.spellCorrection && result.spellCorrection.toLowerCase() !== searchTarget.toLowerCase()) {
        setSpellCorrection(result.spellCorrection);
        setShowSpellCorrection(true);
      } else {
        setShowSpellCorrection(false);
      }
    } catch (error) {
      if (requestId !== latestSearchRequestRef.current) return;
      console.error('Search Error:', error);
      setProductListData([]);
      setTotalResults(0);
      setZeroResultMode(true);
      setPageInfo(null);
    } finally {
      if (requestId === latestSearchRequestRef.current) {
        setLoading(false);
        setInitialLoad(false);
      }
    }
  }, [searchValue, aiSearchKeyword, appliedFilters, cursor, direction, pageSize]);

  useEffect(() => {
    if (isAiThinking || !intentInitialized) return;
    if (skipNextFetchRef.current) {
      skipNextFetchRef.current = false;
      return;
    }
    const delayDebounce = setTimeout(() => {
      fetchProducts();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [fetchProducts, intentInitialized, isAiThinking]);

  const handleAiSearch = (query: string) => {
    if (!query.trim()) return;
    setIsAiThinking(true);
    setAiIntent(null);
    setAiSearchKeyword(null);
    setAppliedFilters(getInitialFilterValues());
    setAiThinkingPhase(1);

    // No immediate raw-phrase search here: searching the full phrase pulls in unrelated
    // products via the keywords OR-match. We wait for the parsed product and search that.
    // The Deep Search thinking panel covers the short streaming wait.

    let completed = false;
    const configuredRfqAiUrl = process.env.NEXT_PUBLIC_RFQ_AI_BE_URL;
    if (!configuredRfqAiUrl && process.env.NODE_ENV !== 'development') {
      console.error('NEXT_PUBLIC_RFQ_AI_BE_URL is required for AI search');
      setIsAiThinking(false);
      setAiThinkingPhase(0);
      return;
    }
    const rfqAiUrl = configuredRfqAiUrl || 'http://localhost:8000';
    const es = new EventSource(`${rfqAiUrl}/parse-search-intent/stream?query=${encodeURIComponent(query)}`);

    es.addEventListener('thinking', (e) => {
      try {
        const data = JSON.parse(e.data);
        const step = data.step as string;
        if (step === 'analyzing') setAiThinkingPhase(1);
        else if (step === 'processing') setAiThinkingPhase(2);
        else if (['product', 'location', 'feature', 'moq'].includes(step)) setAiThinkingPhase(3);
      } catch {
        // Ignore an individual malformed progress event; the final intent is validated separately.
      }
    });

    es.addEventListener('complete', (e) => {
      try {
        const data = JSON.parse(e.data);
        const intent = data.intent as ParsedSearchIntent;
        if (!isUsableAiIntent(intent)) {
          completed = true;
          setAiIntent(null);
          setAiSearchKeyword(null);
          setAiThinkingPhase(0);
          setIsAiThinking(false);
          es.close();
          return;
        }
        setAiIntent(intent);
        // Key the ES search off the parsed product (fall back to the raw query when no
        // product was detected). Setting this before the filters lets the resulting
        // fetchProducts run once with the product keyword + relevance sort.
        setAiSearchKeyword(intent.product || query);
        const updates: Partial<FilterValues> = {};
        if (intent.location?.country) updates.selectedCountries = [intent.location.country];
        if (intent.location?.state) updates.selectedStates = [intent.location.state];
        if (intent.location?.city) updates.selectedCities = [intent.location.city];
        if (intent.supplier_features?.verified_farm) updates.wtxApprovedFarm = true;
        if (intent.supplier_features?.verified_seller) updates.wtxApprovedSeller = true;
        if (intent.product_type === 'future_harvest') updates.listingType = 'future';
        else if (intent.product_type === 'ready_stock') updates.listingType = 'current';
        if (intent.harvest_status === 'harvested') updates.productType = 'harvested';
        else if (intent.harvest_status === 'not_harvested') updates.productType = 'not-harvested';
        if (intent.moq?.value) updates.minOrder = String(intent.moq.value);
        if (intent.price?.min !== null && intent.price?.min !== undefined) updates.minPrice = String(intent.price.min);
        if (intent.price?.max !== null && intent.price?.max !== undefined) updates.maxPrice = String(intent.price.max);
        if (Object.keys(updates).length > 0) {
          setAppliedFilters((prev) => ({ ...prev, ...updates }));
        }
        setAiThinkingPhase(4);
        completed = true;
      } catch (error) {
        completed = true;
        console.error('Invalid AI intent response:', error);
        setAiIntent(null);
        setAiSearchKeyword(null);
        setAiThinkingPhase(0);
      }
      setIsAiThinking(false);
      es.close();
    });

    es.addEventListener('error', () => {
      // EventSource also emits 'error' right after a normal close — only fall back to a
      // plain keyword search if intent never resolved.
      if (!completed) {
        setAiSearchKeyword(null);
      }
      setIsAiThinking(false);
      setAiThinkingPhase(0);
      es.close();
    });
  };

  // Results-page search dispatch (mirrors the homepage hero):
  // default (Ask AI OFF) runs the Python smart search; toggle ON restores the
  // original conversational AI pages (/ai-product | /ai-business-research).
  const runOriginalAiSearch = async (query: string) => {
    if (!query.trim()) return;
    try {
      const response = await fetchAiQuery(query, dispatch);
      window.location.href =
        response?.source === 'elasticsearch' ? '/ai-product/' : '/ai-business-research';
    } catch (error) {
      console.error('Error fetching data', error);
    }
  };

  const handleResultsSearch = () => {
    if (!searchValue.trim()) return;
    if (isAiEnabled) {
      runOriginalAiSearch(searchValue);
    } else {
      handleAiSearch(searchValue);
    }
  };

  const handleFilterApply = (values: FilterValues) => {
    setAppliedFilters(values);
    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  };

  const handleFilterReset = () => {
    setAppliedFilters(getInitialFilterValues());
    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  };

  const handleRemoveAiFilter = (key: string) => {
    if (!aiIntent) return;
    const updated = JSON.parse(JSON.stringify(aiIntent)) as ParsedSearchIntent;
    if (key === 'product') { updated.product = null; setAiSearchKeyword(null); }
    if (key === 'location.country') { updated.location.country = null; setAppliedFilters((p) => ({ ...p, selectedCountries: [] })); }
    if (key === 'location.state') { updated.location.state = null; setAppliedFilters((p) => ({ ...p, selectedStates: [] })); }
    if (key === 'location.city') { updated.location.city = null; setAppliedFilters((p) => ({ ...p, selectedCities: [] })); }
    if (key === 'supplier_features.verified_farm') { updated.supplier_features.verified_farm = null; setAppliedFilters((p) => ({ ...p, wtxApprovedFarm: false })); }
    if (key === 'supplier_features.verified_seller') { updated.supplier_features.verified_seller = null; setAppliedFilters((p) => ({ ...p, wtxApprovedSeller: false })); }
    if (key === 'product_type') { updated.product_type = null; setAppliedFilters((p) => ({ ...p, listingType: 'all' })); }
    if (key === 'harvest_status') { updated.harvest_status = null; setAppliedFilters((p) => ({ ...p, productType: 'all' })); }
    if (key === 'location.zipcode') { if (updated.location) updated.location.zipcode = null; }
    if (key === 'moq') { if (updated.moq) { updated.moq.value = null; updated.moq.unit = null; } setAppliedFilters((p) => ({ ...p, minOrder: '' })); }
    if (key === 'quantity') { if (updated.quantity) { updated.quantity.value = null; updated.quantity.unit = null; } }
    if (key === 'price') { if (updated.price) { updated.price.min = null; updated.price.max = null; } setAppliedFilters((p) => ({ ...p, minPrice: '', maxPrice: '' })); }
    setAiIntent(updated);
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

  // Restore the search state this term was left in (browser Back from a product detail page
  // remounts this route, which would otherwise drop every applied filter), otherwise:
  // arriving from the home-page hero search (?ai=1) runs the SAME streaming smart search as the
  // in-page search box so the Deep Search animation (phases 1→4) plays here, then results load.
  // handleAiSearch manages thinking state, filter mapping, and graceful fallback on failure.
  useEffect(() => {
    const searchKey = getSearchStateKey(decodedId);
    const restored = readSearchPageState<ProductCardItem>(searchKey);
    if (restored) {
      setSearchValue(restored.searchValue);
      setAppliedFilters(restored.appliedFilters);
      setAiIntent(restored.aiIntent);
      setAiSearchKeyword(restored.aiSearchKeyword);
      setCursor(restored.cursor);
      setDirection(restored.direction);
      setPageNumber(restored.pageNumber);
      setPageInfo(restored.pageInfo);
      setSpellCorrection(restored.spellCorrection);
      setShowSpellCorrection(restored.showSpellCorrection);
      if (restored.results) {
        // The exact page the buyer left — shown as-is, no query is re-run or re-derived.
        skipNextFetchRef.current = true;
        setProductListData(restored.results);
        setTotalResults(restored.totalResults);
        setZeroResultMode(restored.zeroResultMode);
        setLoading(false);
        setInitialLoad(false);
        const scroll = readSearchPageScroll(searchKey);
        if (scroll) {
          setRestoredScrollTop({
            content: scroll.contentScrollTop,
            window: scroll.windowScrollY,
          });
        }
      }
    } else if (searchParams.get('ai') === '1') {
      handleAiSearch(decodedId);
    }
    setIntentInitialized(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Put the buyer back where they were in the list once the restored cards are painted.
  useEffect(() => {
    if (!restoredScrollTop) return;
    const frame = requestAnimationFrame(() => {
      if (contentRef.current) contentRef.current.scrollTop = restoredScrollTop.content;
      if (restoredScrollTop.window) window.scrollTo(0, restoredScrollTop.window);
      setRestoredScrollTop(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [restoredScrollTop]);

  // Track the scroll offset under its own key so leaving the page never has to wait for a
  // scroll event — the latest position is always already stored.
  useEffect(() => {
    const searchKey = getSearchStateKey(decodedId);
    let frame = 0;
    const record = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        saveSearchPageScroll({
          searchKey,
          contentScrollTop: contentRef.current?.scrollTop ?? 0,
          windowScrollY: window.scrollY,
        });
      });
    };
    const content = contentRef.current;
    content?.addEventListener('scroll', record, { passive: true });
    window.addEventListener('scroll', record, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      content?.removeEventListener('scroll', record);
      window.removeEventListener('scroll', record);
    };
  }, [decodedId]);

  // Persist the current search state so it survives a product-detail round trip.
  // Skipped while the AI stream is in flight — filters are cleared at that point and
  // saving the intermediate empty state would defeat the restore above.
  useEffect(() => {
    if (!intentInitialized || isAiThinking) return;
    saveSearchPageState<ProductCardItem>({
      searchKey: getSearchStateKey(decodedId),
      searchValue,
      appliedFilters,
      aiIntent,
      aiSearchKeyword,
      // Mid-search the cached page belongs to the previous cursor, so it is dropped and
      // the restore re-runs the query rather than showing a mismatched page.
      results: loading ? null : productListData,
      totalResults,
      pageInfo,
      cursor,
      direction,
      pageNumber,
      zeroResultMode,
      spellCorrection,
      showSpellCorrection,
    });
  }, [
    intentInitialized,
    isAiThinking,
    decodedId,
    searchValue,
    appliedFilters,
    aiIntent,
    aiSearchKeyword,
    loading,
    productListData,
    totalResults,
    pageInfo,
    cursor,
    direction,
    pageNumber,
    zeroResultMode,
    spellCorrection,
    showSpellCorrection,
  ]);

  const handleSpellCorrectionSearch = async (correction: string) => {
    setLoading(true);
    setSpellCorrection(null);
    setShowSpellCorrection(false);

    try {
      const filters: SearchFilters = {
        minPrice: appliedFilters.minPrice,
        maxPrice: appliedFilters.maxPrice,
        minOrder: appliedFilters.minOrder,
        unitType: appliedFilters.unitType,
        averageRating: appliedFilters.minRating ? Number(appliedFilters.minRating) : undefined,
        countries: appliedFilters.selectedCountries,
        listingType: appliedFilters.listingType,
        productType: appliedFilters.productType,
        productCategory: appliedFilters.productCategory === 'all' ? undefined : appliedFilters.productCategory,
        wtxApprovedSeller: appliedFilters.wtxApprovedSeller || undefined,
        wtxApprovedFarm: appliedFilters.wtxApprovedFarm || undefined,
        relevanceSort: aiSearchKeyword != null,
        searchMode: aiSearchKeyword != null ? 'ai-strict' : 'standard',
        cursor: null,
        direction: 'NEXT',
        size: pageSize,
      };

      const result = await searchProducts(correction, filters);

      const list = result.products?.map((item: SearchProduct) => {
        return {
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
          status:
            item?.isFutureHarvest === false || item?.isFutureHarvest === null
              ? 'Harvested'
              : 'Not Harvested',
          wtxApprovedSeller: item?.wtxApprovedSeller,
          wtxApprovedFarm: item?.wtxApprovedFarm,
        };
      });

      setProductListData(list || []);
      setTotalResults(result.totalHits || 0);
      setPageInfo(result.pageInfo ?? null);
      setSearchValue(correction);
      setCursor(null);
      setDirection('NEXT');
      setPageNumber(1);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProductListData([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{ width: '100vw' }}
      className="d-flex flex-column flex-md-row gap-4 pl-2 pr-5"
    >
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

      <div className="search-page-layout">
        {/* --- Sidebar Filters (Desktop) --- */}
        <motion.aside
          className="search-page-sidebar d-none d-md-block"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <FiltersSection
            initialValues={appliedFilters}
            onApply={handleFilterApply}
            onReset={handleFilterReset}
            onCountryArrayFetched={handleCountryArrayFetched}
            onBack={() => router.back()}
          />
        </motion.aside>

        {/* --- Product Listing Section --- */}
        <section className="search-page-content" ref={contentRef}>
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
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
                onChange={(e) => {
                  setSearchValue(e.target.value);
                  setCursor(null);
                  setDirection('NEXT');
                  setPageNumber(1);
                  // Manual typing reverts to normal search.
                  setAiSearchKeyword(null);
                  setAiIntent(null);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchValue.trim()) {
                    e.preventDefault();
                    handleResultsSearch();
                  }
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
            </motion.div>

            <div className="d-flex align-items-center gap-2 mt-2">
              {/* Ask AI toggle commented out — smart search runs by default on this page.
              <button
                type="button"
                className="btn btn-sm d-flex align-items-center gap-2"
                style={{
                  backgroundColor: isAiEnabled ? navyBlue : '#f0f0f0',
                  color: isAiEnabled ? '#fff' : '#555',
                  borderRadius: '20px',
                  fontSize: '13px',
                  padding: '4px 14px',
                  border: 'none',
                }}
                onClick={() => setIsAiEnabled((v) => !v)}
                disabled={isAiThinking}
              >
                <span>Ask AI</span>
                <span
                  style={{
                    display: 'inline-block',
                    width: '28px',
                    height: '16px',
                    borderRadius: '8px',
                    backgroundColor: isAiEnabled ? '#fff' : '#bbb',
                    position: 'relative',
                    transition: 'background 0.2s',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: '2px',
                      left: isAiEnabled ? '14px' : '2px',
                      width: '12px',
                      height: '12px',
                      borderRadius: '50%',
                      backgroundColor: isAiEnabled ? navyBlue : '#fff',
                      transition: 'left 0.2s',
                    }}
                  />
                </span>
              </button>
              */}
              {!isAiThinking && (
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ backgroundColor: navyBlue, color: '#fff', borderRadius: '20px', fontSize: '13px', padding: '4px 14px', border: 'none' }}
                  onClick={handleResultsSearch}
                  disabled={!searchValue.trim()}
                >
                  Search
                </button>
              )}
            </div>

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
                        Showing products for &apos;<strong>{aiSearchKeyword ?? searchValue}</strong>&apos;. Search instead for &apos;
                        <button
                          className="btn btn-link p-0 text-decoration-none fw-bold"
                          onClick={() => handleSpellCorrectionSearch(spellCorrection)}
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

            <AIFilterChips filters={aiIntent} onRemoveFilter={handleRemoveAiFilter} />

            {/* Zero-results: intelligent suggestion when searching with no filters applied */}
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
            {zeroResultMode && !loading && hasActiveFilters && (
              <div
                className="alert alert-light border my-4 py-3 px-4"
                style={{ color: navyBlue }}
              >
                No products currently match all requirements for
                &quot;{searchValue}&quot;. Remove an applied filter or change
                the search to broaden the results.
              </div>
            )}
          </motion.div>

          <DeepSearchPanel parsedIntent={aiIntent} thinkingPhase={aiThinkingPhase} />

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="skeleton-grid"
                className="search-results-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {Array.from({ length: pageSize }).map((_, index) => (
                  <div key={`skeleton-${index}`}>
                    <ProductCard3Skeleton />
                  </div>
                ))}
              </motion.div>
            ) : productListData.length > 0 ? (
              <motion.div
                key="results-grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                <div className="search-results-grid" ref={gridRef}>
                  {productListData.map((item, index) => {
                    const rowIndex = Math.floor(index / gridColumns);
                    const delayS = rowIndex * 0.05;

                    return (
                      <motion.div
                        key={item.Id}
                        layout
                        initial={{ opacity: 0, y: 16, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{
                          duration: 0.28,
                          delay: delayS,
                          ease: [0.25, 0.46, 0.45, 0.94],
                        }}
                      >
                        <ProductCard3 items={item} unique={index} countryArray={countryArray} isPriority={index < gridColumns} />
                      </motion.div>
                    );
                  })}
                </div>
                <div className="d-flex justify-content-center mt-5 mb-5">
                  <CustomPagination
                    totalItems={totalResults}
                    currentPage={pageNumber - 1}
                    pageSize={pageSize}
                    variant="simple"
                    hasNextPage={pageInfo?.hasNextPage ?? false}
                    hasPreviousPage={pageInfo?.hasPreviousPage ?? false}
                    onNext={() => {
                      if (!pageInfo?.hasNextPage) return;
                      setCursor(pageInfo.endCursor ?? null);
                      setDirection('NEXT');
                      setPageNumber((prev) => prev + 1);
                      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onPrev={() => {
                      if (!pageInfo?.hasPreviousPage) return;
                      setCursor(pageInfo.startCursor ?? null);
                      setDirection('PREV');
                      setPageNumber((prev) => Math.max(1, prev - 1));
                      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </div>
              </motion.div>
            ) : !initialLoad ? (
              <motion.div
                key="empty-state"
                className="text-center py-5 my-5"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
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
            ) : null}
          </AnimatePresence>
        </section>
      </div>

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