'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLazyQuery, useQuery } from '@apollo/client';
import { Search, ArrowLeft } from 'lucide-react';
import { Spinner, TagOverflow } from '@wtx/shared/ui';
import { useDebounce } from 'apps/buyer/hooks/useDebounce';
import { PpdFilterPanel } from 'apps/buyer/components/ppd-search/FilterPanel';
import { PPD_SEARCH, PPD_SEARCH_SUGGESTION } from 'apps/ppd/graphql/queries';
import styles from './page.module.css';

const PpdSearchPage = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialSearchQuery = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(initialSearchQuery);
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const [minRating, setMinRating] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedOrderSizes, setSelectedOrderSizes] = useState<string[]>([]);
  const [selectedProductTypes, setSelectedProductTypes] = useState<string[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    minRating: '',
    selectedCountries: [] as string[],
    selectedOrderSizes: [] as string[],
    selectedProductTypes: [] as string[],
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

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
      skip: 0,
      search: debouncedSearchQuery || null,
      productTypeIds: appliedFilters.selectedProductTypes.filter(Boolean),
      orderSizeRangeIds: appliedFilters.selectedOrderSizes.filter(Boolean),
      limit: 5,
      country: appliedFilters.selectedCountries.filter(Boolean),
    };
  }, [debouncedSearchQuery, appliedFilters]);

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
        };
      });
      const ppdInfo = ppd.matchedServices?.[0]?.ppd || {};
      return {
        id: ppd.ppdId,
        name: ppd.businessName || ppd.fullName || ppdInfo.businessName || ppdInfo.fullName || 'PPD',
        rating: ppdInfo.averageRating || 0,
        reviews: ppdInfo.totalRatingCount || 0,
        country: ppd.country || ppdInfo.country || '',
        services,
      };
    });
  }, [data]);

  const totalCount = data?.ppdSearch?.data?.totalResults || 0;

  const handleApply = () => {
    setAppliedFilters({
      minRating,
      selectedCountries,
      selectedOrderSizes,
      selectedProductTypes,
    });
  };

  const handleReset = () => {
    setMinRating('');
    setSelectedCountries([]);
    setSelectedOrderSizes([]);
    setSelectedProductTypes([]);
    setAppliedFilters({
      minRating: '',
      selectedCountries: [],
      selectedOrderSizes: [],
      selectedProductTypes: [],
    });
  };

  const [fetchSuggestions, { data: suggestionData }] = useLazyQuery(PPD_SEARCH_SUGGESTION, {
    context: { clientName: 'public' },
  });
  const suggestions = suggestionData?.ppdSearchSuggestion?.data || [];

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length >= 2) {
      fetchSuggestions({ variables: { prefix: query } });
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [searchQuery, fetchSuggestions]);

  return (
    <div className={styles.pageContainer}>
      <div className={styles.content}>
        <aside className={styles.filtersSidebar}>
          <button
            className={styles.backButton}
            onClick={() => router.back()}
            type="button"
          >
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>
          <PpdFilterPanel
            minRating={minRating}
            selectedCountries={selectedCountries}
            selectedOrderSizes={selectedOrderSizes}
            selectedProductTypes={selectedProductTypes}
            onRatingChange={setMinRating}
            onCountryToggle={(country) =>
              setSelectedCountries((prev) =>
                prev.includes(country) ? prev.filter((c) => c !== country) : [...prev, country]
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
        </aside>

        <main className={styles.resultsSection}>
          <h3 className="p-5">Find Packers, Processors and Distributors</h3>
          <div className={styles.searchBarContainer}>
            <form className={styles.searchForm}>
              <div className={styles.searchInputWrapper}>
                <Search size={20} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search for services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={styles.searchInput}
                  onFocus={() => searchQuery.trim().length >= 2 && setShowSuggestions(true)}
                />
                {showSuggestions && suggestions.length > 0 && (
                  <div className={styles.suggestionList}>
                    {suggestions.map((item: string) => (
                      <button
                        key={item}
                        type="button"
                        className={styles.suggestionItem}
                        onClick={() => {
                          setSearchQuery(item);
                          setShowSuggestions(false);
                        }}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </form>
          </div>

          <div className={styles.resultsHeader}>
            <h2 className={styles.resultsCount}>
              {totalCount} PPDs found
            </h2>
          </div>

          <Spinner show={loading}>
          {error && <div>Error loading PPDs.</div>}
          {ppdList.length > 0 ? (
            <div className={styles.ppdList}>
              {ppdList.map((ppd: any) => (
                <div key={ppd.id} className={styles.ppdCard}>
                  <div className={styles.ppdHeader}>
                    <div className={styles.ppdMeta}>
                      <div className={styles.ppdLogo}>{ppd.name.slice(0, 2).toUpperCase()}</div>
                      <div>
                        <p className={styles.ppdTitle}>{ppd.name}</p>
                        <p className={styles.ppdSub}>
                          {ppd.country} · {ppd.rating} / 5.0 (
                          <button type="button" className={styles.reviewLink}>
                            {ppd.reviews} reviews
                          </button>
                          )
                        </p>
                      </div>
                    </div>
                    <button className={styles.chatBtn} type="button">
                      Chat Now
                    </button>
                  </div>
                  <div className={styles.serviceRow}>
                    {ppd.services.slice(0, 3).map((service: any) => (
                      <div key={service.id} className={styles.serviceCard}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={service.image || ''}
                          alt={service.title}
                          className={styles.serviceImage}
                        />
                        <div className={styles.serviceBody}>
                          <p className={styles.serviceTitle}>{service.title}</p>
                          <p className={styles.serviceDesc}>{service.desc}</p>
                          {service.products && service.products.length > 0 && (
                            <TagOverflow items={service.products} visibleCount={2} className={styles.tagRow} />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !error && (
              <div className={styles.noResults}>
                No PPDs found.
              </div>
            )
          )}
          </Spinner>
        </main>
      </div>
    </div>
  );
};

export default PpdSearchPage;
