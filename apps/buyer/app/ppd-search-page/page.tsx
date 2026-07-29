'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSearchParams, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import {
  Search,
  ArrowLeft,
  MessageCircle,
  AlertCircle,
  Star,
  MapPin,
  Package,
  ExternalLink,
} from 'lucide-react';
import { TagOverflow } from '@wtx/shared/ui';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/buyer/assets';
import { PPD_URL } from 'apps/buyer/constants/env';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { FilterPanel } from 'apps/buyer/components/seller-search/FilterPanel';
import { PPD_SEARCH } from 'apps/buyer/graphql/queries/ppd-search';
import { CustomerReviewsModal } from 'apps/buyer/components/seller-search/CustomerReviewsModal';
import { PpdCardSkeletonList } from './PpdCardSkeleton';
import styles from './page.module.css';
import { searchBarVariants } from 'apps/buyer/utils/motionVariants';

const FALLBACK_IMAGE =
  typeof NO_IMAGE_AVAILABLE_ICON === 'string'
    ? NO_IMAGE_AVAILABLE_ICON
    : NO_IMAGE_AVAILABLE_ICON.src;

const PPD_SITE_URL = (PPD_URL || '').replace(/\/+$/, '');

/**
 * Services live on the PPD site, e.g.
 * https://stage-ppd.worldtradex.com/services/export-ready-packaging-<serviceId>
 *
 * `slug` comes back from ppdSearch as an absolute URL, but tolerate a bare
 * path/title slug too. The PPD route resolves the service from the trailing id
 * segment (`rawId.split('-').pop()`), so the id is always appended when missing.
 */
const buildServiceUrl = (slug?: string | null, id?: string | null) => {
  const rawSlug = (slug || '').trim();
  if (/^https?:\/\//i.test(rawSlug)) return rawSlug;
  if (!PPD_SITE_URL) return '';

  const path = rawSlug.replace(/^\/+/, '');
  if (!path) return id ? `${PPD_SITE_URL}/services/${id}` : '';

  const withId = id && !path.endsWith(id) ? `${path}-${id}` : path;
  return path.startsWith('services/')
    ? `${PPD_SITE_URL}/${withId}`
    : `${PPD_SITE_URL}/services/${withId}`;
};

const PpdSearchPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialSearchQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [isReviewsModalOpen, setIsReviewsModalOpen] = useState(false);
  const [selectedPpdForReview, setSelectedPpdForReview] = useState<any>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const [minRating, setMinRating] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedOrderSizes, setSelectedOrderSizes] = useState<string[]>([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    minRating: '',
    selectedCountries: [] as string[],
    selectedStates: [] as string[],
    selectedCities: [] as string[],
    selectedOrderSizes: [] as string[],
    selectedProductTypes: [] as string[],
  });

  // Pagination state (cursor-based). `pageNumber` is display-only — cursor pagination
  // has no page-number jump, unlike the old hardcoded skip:0/limit:5 + client-side slice.
  const [cursor, setCursor] = useState<string | null>(null);
  const [direction, setDirection] = useState<'NEXT' | 'PREV'>('NEXT');
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 3;
  const contentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    setSearchQuery(urlQuery);
  }, [searchParams]);


  useEffect(() => {
    const currentQuery = searchParams.get('q') || '';
    const debouncedQuery = debouncedSearchQuery.trim();

    if (debouncedQuery && debouncedQuery !== currentQuery) {
      router.push(`/ppd-search-page?q=${encodeURIComponent(debouncedQuery)}`);
    } else if (!debouncedQuery && currentQuery) {
      router.push('/ppd-search-page');
    }
  }, [debouncedSearchQuery, searchParams, router]);

  const queryInput = useMemo(() => {
    return {
      cursor,
      direction,
      search: debouncedSearchQuery || null,
      productTypeIds: appliedFilters.selectedProductTypes.filter(Boolean),
      orderSizeRangeIds: appliedFilters.selectedOrderSizes.filter(Boolean),
      limit: pageSize,
      country: appliedFilters.selectedCountries.filter(Boolean),
      state: appliedFilters.selectedStates.filter(Boolean),
      city: appliedFilters.selectedCities.filter(Boolean),
    };
  }, [debouncedSearchQuery, appliedFilters, cursor, direction, pageSize]);

  const { data, loading, error } = useQuery(PPD_SEARCH, {
    variables: { input: queryInput },
    fetchPolicy: 'network-only',
    context: { clientName: 'public' },
  });

  const ppdList = useMemo(() => {
    const items = data?.ppdSearch?.data?.ppds || [];
    return items.map((ppd: any) => {
      const services = (ppd.matchedServices || []).map((service: any) => {
        const media =
          service.thumbnailUrl ||
          service.serviceMedia?.[0]?.thumbnailUrl ||
          service.serviceMedia?.[0]?.url ||
          '';
        const products = (service.useCases || [])
          .flatMap((useCase: any) => useCase.productTypes || [])
          .filter(Boolean);
        const uniqueProducts = Array.from(new Set(products));
        return {
          id: service.id,
          title: service.title,
          desc: service.shortDescription || service.detailedDescription || '',
          image: media,
          products: uniqueProducts,
          url: buildServiceUrl(service.slug, service.id),
        };
      });
      const ppdInfo = ppd.matchedServices?.[0]?.ppd || {};
      return {
        id: ppd.ppdId,
        name: ppd.businessName || ppd.fullName || ppdInfo.businessName || ppdInfo.fullName || 'PPD',
        image: ppd.image || ppdInfo.image || '',
        rating: ppd.averageRating ?? ppdInfo.averageRating ?? 0,
        reviews: ppd.totalRatingCount ?? ppdInfo.totalRatingCount ?? 0,
        country: ppd.country || ppdInfo.country || '',
        services,
      };
    });
  }, [data]);

  const totalCount = data?.ppdSearch?.data?.totalResults || 0;
  const apiMessage = data?.ppdSearch?.message?.trim();
  const isExactMatch = data?.ppdSearch?.data?.isExactMatch;
  const searchMessage =
    apiMessage || `${totalCount} PPD${totalCount === 1 ? '' : 's'} found`;
  const showWarningMessage = isExactMatch === false;
  const showResultsMessage = !loading && !error;

  const pageInfo = data?.ppdSearch?.data?.pageInfo;
  // Display-only — total page count comes from totalResults/pageSize, same as the
  // 'simple' CustomPagination variant on the other two screens. Prev/Next enabled
  // state still comes from pageInfo.hasNextPage/hasPreviousPage, never from this.
  const totalPages = Math.ceil(totalCount / pageSize);

  // Reset to first page when search or filters change
  useEffect(() => {
    setCursor(null);
    setDirection('NEXT');
    setPageNumber(1);
  }, [debouncedSearchQuery, appliedFilters]);

  const handleApply = () => {
    setAppliedFilters({
      minRating,
      selectedCountries,
      selectedStates,
      selectedCities,
      selectedOrderSizes,
      selectedProductTypes,
    });
  };

  const handleReset = () => {
    setMinRating('');
    setSelectedCountries([]);
    setSelectedStates([]);
    setSelectedCities([]);
    setSelectedOrderSizes([]);
    setSelectedProductTypes([]);
    setAppliedFilters({
      minRating: '',
      selectedCountries: [],
      selectedStates: [],
      selectedCities: [],
      selectedOrderSizes: [],
      selectedProductTypes: [],
    });
  };

  const handleChatNow = (ppd: any) => {
    if (ppd.id) {
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          ppdId: ppd.id,
          name: ppd.name,
          image: ppd.image,
        })
      );
      window.location.href = '/app/message';
    }
  };

  const handleViewReviews = (ppd: any) => {
    setSelectedPpdForReview(ppd);
    setIsReviewsModalOpen(true);
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.content}>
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
            selectedStates={selectedStates}
            selectedCities={selectedCities}
            selectedOrderSizes={selectedOrderSizes}
            selectedProductTypes={selectedProductTypes}
            showOrderSizes
            showProductTypes
            showVerificationFilter={false}
            countryValueKey="value"
            ratingTitle="PPD Reviews"
            countryTitle="Country"
            onRatingChange={setMinRating}
            onCountryToggle={(country) =>
              setSelectedCountries((prev) =>
                prev.includes(country) ? prev.filter((c) => c !== country) : [...prev, country]
              )
            }
            onStateToggle={(state) =>
              setSelectedStates((prev) =>
                prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]
              )
            }
            onCityToggle={(city) =>
              setSelectedCities((prev) =>
                prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city]
              )
            }
            onOrderSizeToggle={(orderSize) =>
              setSelectedOrderSizes((prev) =>
                prev.includes(orderSize) ? prev.filter((m) => m !== orderSize) : [...prev, orderSize]
              )
            }
            onProductTypeToggle={(productType) =>
              setSelectedProductTypes((prev) =>
                prev.includes(productType) ? prev.filter((m) => m !== productType) : [...prev, productType]
              )
            }
            onApply={handleApply}
            onReset={handleReset}
          />
        </motion.aside>

        <main className={styles.resultsSection} ref={contentRef}>
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
          <h3 className={styles.pageTitle}>Find Packers, Processors and Distributors</h3>
          <div className={styles.searchBarContainer}>
            <form className={styles.searchForm}>
              <motion.div
                className={styles.searchInputWrapper}
                variants={searchBarVariants}
                animate={searchFocused ? 'focused' : 'idle'}
                style={{ borderRadius: '8px' }}
              >
                <Search size={20} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search for services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className={styles.searchInput}
                />
              </motion.div>
            </form>
          </div>

          {showResultsMessage && (
            <div className={styles.resultsHeader}>
              <div
                className={`${styles.resultsMessage} ${
                  showWarningMessage ? styles.resultsMessageWarning : styles.resultsMessageDefault
                }`}
              >
                {showWarningMessage && <AlertCircle size={18} className={styles.resultsMessageIcon} />}
                <p className={styles.resultsMessageText}>{searchMessage}</p>
              </div>
            </div>
          )}
          </motion.div>

          <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="ppd-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={styles.ppdListContainer}
            >
              <div className={styles.ppdList}>
                <PpdCardSkeletonList count={3} />
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
          {error && <div>Error loading PPDs.</div>}
          {ppdList.length > 0 ? (
            <>
              <motion.div
                key="ppd-results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className={styles.ppdListContainer}
              >
                <div className={styles.ppdList}>
                  {ppdList.map((ppd: any, index: number) => (
                    <motion.div
                      key={ppd.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28, delay: index * 0.07, ease: [0.25, 0.46, 0.45, 0.94] }}
                      className={styles.ppdCard}
                    >
                      <div className={styles.ppdHeader}>
                        <div className={styles.ppdMeta}>
                          <div className={styles.ppdLogo}>
                            {ppd.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={ppd.image} alt={ppd.name} className={styles.ppdLogoImage} />
                            ) : (
                              <span>{ppd.name.slice(0, 2).toUpperCase()}</span>
                            )}
                          </div>
                          <div className={styles.ppdInfo}>
                            <div className={styles.ppdTitleRow}>
                              <p className={styles.ppdTitle}>{ppd.name}</p>
                              <span className={styles.ratingBadge}>
                                <Star size={13} className={styles.ratingStar} />
                                {Number(ppd.rating || 0).toFixed(1)}
                                <span className={styles.ratingMax}>/5</span>
                              </span>
                              <button
                                type="button"
                                className={styles.reviewLink}
                                onClick={() => handleViewReviews(ppd)}
                              >
                                {ppd.reviews} {ppd.reviews === 1 ? 'review' : 'reviews'}
                              </button>
                            </div>
                            <div className={styles.ppdChips}>
                              {ppd.country && (
                                <span className={styles.ppdChip}>
                                  <MapPin size={12} />
                                  {ppd.country}
                                </span>
                              )}
                              <span className={styles.ppdChip}>
                                <Package size={12} />
                                {ppd.services.length}{' '}
                                {ppd.services.length === 1 ? 'service' : 'services'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button className={styles.chatBtn} type="button" onClick={() => handleChatNow(ppd)}>
                          <MessageCircle size={16} />
                          <span>Chat Now</span>
                        </button>
                      </div>
                      {ppd.services.length > 0 && (
                        <div className={styles.serviceList}>
                          {ppd.services.slice(0, 3).map((service: any) => (
                            <div
                              key={service.id}
                              className={`${styles.serviceItem} ${
                                service.url ? styles.serviceItemLinked : ''
                              }`}
                            >
                              <div className={styles.serviceThumb}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={service.image || FALLBACK_IMAGE}
                                  alt={service.title}
                                  className={styles.serviceImage}
                                  loading="lazy"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                                  }}
                                />
                              </div>
                              <div className={styles.serviceBody}>
                                {/* The anchor's ::after covers the whole row, so clicking
                                    anywhere opens the service on the PPD site in a new tab
                                    while keeping real link behaviour (middle/cmd click). */}
                                {service.url ? (
                                  <a
                                    href={service.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.serviceTitleLink}
                                    title={service.title}
                                  >
                                    <span className={styles.serviceTitle}>{service.title}</span>
                                    <ExternalLink
                                      size={13}
                                      className={styles.serviceLinkIcon}
                                      aria-hidden="true"
                                    />
                                  </a>
                                ) : (
                                  <p className={styles.serviceTitle} title={service.title}>
                                    {service.title}
                                  </p>
                                )}
                                {service.desc && (
                                  <p className={styles.serviceDesc}>{service.desc}</p>
                                )}
                              </div>
                              {service.products && service.products.length > 0 && (
                                <div className={styles.serviceTags}>
                                  <span className={styles.serviceTagsLabel}>Products</span>
                                  <TagOverflow
                                    items={service.products}
                                    visibleCount={2}
                                    className={styles.tagRow}
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                          {ppd.services.length > 3 && (
                            <p className={styles.serviceMore}>
                              +{ppd.services.length - 3} more{' '}
                              {ppd.services.length - 3 === 1 ? 'service' : 'services'}
                            </p>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Pagination */}
              {(pageInfo?.hasNextPage || pageInfo?.hasPreviousPage) && (
                <div className={styles.paginationContainer}>
                  <button
                    className={styles.paginationButton}
                    onClick={() => {
                      if (!pageInfo?.hasPreviousPage) return;
                      setCursor(pageInfo.startCursor ?? null);
                      setDirection('PREV');
                      setPageNumber((prev) => Math.max(1, prev - 1));
                      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={!pageInfo?.hasPreviousPage}
                  >
                    {'< Prev'}
                  </button>

                  <div className={styles.paginationInfo}>
                    Page {pageNumber} of {totalPages}
                  </div>

                  <button
                    className={styles.paginationButton}
                    onClick={() => {
                      if (!pageInfo?.hasNextPage) return;
                      setCursor(pageInfo.endCursor ?? null);
                      setDirection('NEXT');
                      setPageNumber((prev) => prev + 1);
                      contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    disabled={!pageInfo?.hasNextPage}
                  >
                    {'Next >'}
                  </button>
                </div>
              )}
            </>
          ) : (
            !error && (
              <motion.div
                key="no-ppd"
                className={styles.noResults}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
              >
                No PPDs found.
              </motion.div>
            )
          )}
          </AnimatePresence>
          )}
          </AnimatePresence>
        </main>
      </div>

      {/* Customer Reviews Modal */}
      <CustomerReviewsModal
        isOpen={isReviewsModalOpen}
        onClose={() => setIsReviewsModalOpen(false)}
        vendorName={selectedPpdForReview?.name || ''}
        overallRating={selectedPpdForReview?.rating || 0}
        totalReviews={selectedPpdForReview?.reviews || 0}
        sellerId={selectedPpdForReview?.id || ''}
        reviewType="ppd"
      />
    </div>
  );
};

export default PpdSearchPage;
