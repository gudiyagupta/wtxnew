'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { Search, ChevronDown, Plus, Minus } from 'lucide-react';
import ReactCountryFlag from 'react-country-flag';
import { motion, AnimatePresence } from 'framer-motion';
import { LIST_PRODUCT_CATEGORIES } from '../../graphql/queries';
import {
  LIST_PPD_SERVICE_ORDER_SIZE_RANGES,
  LIST_PPD_SERVICE_PRODUCT_TYPES,
} from 'apps/buyer/graphql/queries/ppd-search';
import styles from './FilterPanel.module.css';

interface Country {
  name: string;
  countryCode: string;
  value: string;
}

interface Subcategory {
  name: string;
  id: string;
}

interface Category {
  name: string;
  id: string;
  subcategories: Subcategory[];
}

interface FilterPanelProps {
  minRating: string;
  selectedCountries: string[];
  countrySearch?: string;
  verifiedFilter?: string; // 'all', 'verified', 'non-verified'
  onRatingChange: (rating: string) => void;
  onCountryToggle: (country: string) => void;
  onCountrySearchChange?: (search: string) => void;
  onVerifiedFilterChange?: (filter: string) => void;
  onApply: () => void;
  onReset: () => void;
  showCategories?: boolean;
  onCategoryClick?: (
    categoryName: string,
    categoryId: string,
    subcategoryName?: string,
    subcategoryId?: string
  ) => void;
  showVerificationFilter?: boolean;
  ratingTitle?: string;
  ratingSubtitle?: string;
  ratingOptions?: Array<{ label: string; value: string }>;
  countryValueKey?: 'name' | 'value';
  showOrderSizes?: boolean;
  selectedOrderSizes?: string[];
  onOrderSizeToggle?: (orderSize: string) => void;
  showProductTypes?: boolean;
  selectedProductTypes?: string[];
  onProductTypeToggle?: (productType: string) => void;
  orderSizeTitle?: string;
  productTypesTitle?: string;
  countryTitle?: string;
  selectedStates?: string[];
  onStateToggle?: (state: string) => void;
  selectedCities?: string[];
  onCityToggle?: (city: string) => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  minRating,
  selectedCountries,
  countrySearch,
  verifiedFilter,
  onRatingChange,
  onCountryToggle,
  onCountrySearchChange,
  onVerifiedFilterChange,
  onApply,
  onReset,
  showCategories = false,
  onCategoryClick,
  showVerificationFilter = true,
  ratingTitle = 'Vendor Reviews',
  ratingSubtitle = 'Based on a 5-star rating system',
  ratingOptions,
  countryValueKey = 'name',
  showOrderSizes = false,
  selectedOrderSizes = [],
  onOrderSizeToggle,
  showProductTypes = false,
  selectedProductTypes = [],
  onProductTypeToggle,
  orderSizeTitle = 'Order Size Range',
  productTypesTitle = 'Applicable Product Types',
  countryTitle = 'Vendor country/region',
  selectedStates = [],
  onStateToggle,
  selectedCities = [],
  onCityToggle,
}) => {
  const [localCountrySearch, setLocalCountrySearch] = useState('');
  const [countries, setCountries] = useState<Country[]>([]);
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const [isCountryExpanded, setIsCountryExpanded] = useState(true);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true);
  const [isAgriculturalExpanded, setIsAgriculturalExpanded] = useState(false);
  const [isLivestockExpanded, setIsLivestockExpanded] = useState(true);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [isOrderSizeExpanded, setIsOrderSizeExpanded] = useState(true);
  const [isProductTypesExpanded, setIsProductTypesExpanded] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set()
  );
  const [stateOptions, setStateOptions] = useState<Array<{name: string; country: string}>>([]);
  const [cityOptions, setCityOptions] = useState<Array<{name: string; state: string; country: string}>>([]);
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [isStateExpanded, setIsStateExpanded] = useState(true);
  const [isCityExpanded, setIsCityExpanded] = useState(true);

  const effectiveCountrySearch = countrySearch ?? localCountrySearch;
  const handleCountrySearchChange =
    onCountrySearchChange ?? setLocalCountrySearch;
  const effectiveVerifiedFilter = verifiedFilter ?? 'all';

  const {
    data: agriculturalCategoriesData,
    loading: agriculturalCategoriesLoading,
  } = useQuery(LIST_PRODUCT_CATEGORIES, {
    variables: {
      input: {
        filter: {
          active: true,
          productType: 'Agricultural',
        },
      },
    },
    skip: !showCategories,
  });

  const { data: livestockCategoriesData, loading: livestockCategoriesLoading } =
    useQuery(LIST_PRODUCT_CATEGORIES, {
      variables: {
        input: {
          filter: {
            active: true,
            productType: 'Livestock',
          },
        },
      },
      skip: !showCategories,
    });

  const { data: orderSizeData } = useQuery(LIST_PPD_SERVICE_ORDER_SIZE_RANGES, {
    context: { clientName: 'public' },
    skip: !showOrderSizes,
  });

  const { data: productTypesData } = useQuery(LIST_PPD_SERVICE_PRODUCT_TYPES, {
    context: { clientName: 'public' },
    skip: !showProductTypes,
  });

  const mapCategories = (data: any): Category[] => {
    if (!data?.listProductCategories?.items) return [];

    return data.listProductCategories.items
      .filter((item: any) => item.active)
      .map((item: any) => ({
        id: item.id || '',
        name: item.name || '',
        subcategories: (item.productSubCategories || [])
          .filter((sub: any) => sub.active !== false)
          .map((sub: any) => ({
            id: sub.id || '',
            name: sub.name || '',
          })),
      }))
      .filter((cat: Category) => cat.name && cat.id);
  };

  const agriculturalCategories: Category[] = useMemo(
    () => mapCategories(agriculturalCategoriesData),
    [agriculturalCategoriesData]
  );

  const livestockCategories: Category[] = useMemo(
    () => mapCategories(livestockCategoriesData),
    [livestockCategoriesData]
  );

  const categoriesLoading =
    agriculturalCategoriesLoading || livestockCategoriesLoading;

  const orderSizes = useMemo(
    () =>
      (orderSizeData?.listPpdServiceOrderSizeRanges?.data || []).map(
        (item: any) => ({
          id: item.id,
          name: item.name,
        })
      ),
    [orderSizeData]
  );

  const productTypes = useMemo(
    () =>
      (productTypesData?.listPpdServiceProductTypes?.data || []).map(
        (item: any) => ({
          id: item.id,
          name: item.name,
        })
      ),
    [productTypesData]
  );

  useEffect(() => {
    const firstAgriculturalCategory = agriculturalCategories[0]?.name;
    const firstLivestockCategory = livestockCategories[0]?.name;

    if (
      (firstAgriculturalCategory || firstLivestockCategory) &&
      expandedCategories.size === 0
    ) {
      const initialExpanded = firstAgriculturalCategory
        ? `Agricultural:${firstAgriculturalCategory}`
        : `Livestock:${firstLivestockCategory}`;
      setExpandedCategories(new Set([initialExpanded]));
    }
  }, [agriculturalCategories, livestockCategories, expandedCategories.size]);

  const toggleCategory = (categoryKey: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryKey)) {
        newSet.delete(categoryKey);
      } else {
        newSet.add(categoryKey);
      }
      return newSet;
    });
  };

  const renderCategoriesByType = (
    categories: Category[],
    productType: 'Agricultural' | 'Livestock'
  ) => {
    if (categories.length === 0) {
      return <div className={styles.loadingText}>No categories available</div>;
    }

    return categories.map((category) => {
      const categoryKey = `${productType}:${category.name}`;
      const isExpanded = expandedCategories.has(categoryKey);
      const hasSubcategories = category.subcategories.length > 0;

      return (
        <div key={categoryKey} className={styles.categoryItem}>
          <div
            className={styles.categoryHeader}
            onClick={() => hasSubcategories && toggleCategory(categoryKey)}
          >
            {hasSubcategories ? (
              isExpanded ? (
                <ChevronDown size={14} className={styles.categoryChevron} />
              ) : (
                <ChevronDown
                  size={14}
                  className={styles.categoryChevron}
                  style={{ transform: 'rotate(-90deg)' }}
                />
              )
            ) : (
              <span
                className={styles.categoryChevron}
                style={{ width: '14px' }}
              />
            )}
            <span
              className={styles.categoryName}
              onClick={(e) => {
                if (!hasSubcategories) {
                  e.stopPropagation();
                  onCategoryClick?.(category.name, category.id);
                }
              }}
            >
              {category.name}
            </span>
          </div>
          {hasSubcategories && isExpanded && (
            <div className={styles.subcategoriesList}>
              {category.subcategories.map((subcategory) => (
                <div
                  key={subcategory.id}
                  className={styles.subcategoryItem}
                  onClick={() =>
                    onCategoryClick?.(
                      category.name,
                      category.id,
                      subcategory.name,
                      subcategory.id
                    )
                  }
                >
                  {subcategory.name}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    });
  };

  useEffect(() => {
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((res) => res.json())
      .then((result) => {
        const transformed =
          result?.data?.map((c: any) => ({
            name: c.name,
            countryCode: c.iso2,
            value: c.iso2?.toLowerCase() || '',
          })) || [];
        setCountries(transformed);
        setFilteredCountries(transformed);
      })
      .catch((err) => console.error('Country Fetch Error:', err));
  }, []);

  useEffect(() => {
    if (!effectiveCountrySearch) {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter((c) =>
        c.name.toLowerCase().includes(effectiveCountrySearch.toLowerCase())
      );
      setFilteredCountries(filtered);
    }
  }, [effectiveCountrySearch, countries]);

  useEffect(() => {
    if (!selectedCountries.length) { setStateOptions([]); setCityOptions([]); return; }
    // Resolve ISO code or name → full country name for countriesnow API (PPD uses ISO codes)
    const resolveCountryName = (key: string) => countries.find((c) => c.value === key || c.name === key)?.name || key;
    Promise.all(
      selectedCountries.map((country) => {
        const countryName = resolveCountryName(country);
        return fetch('https://countriesnow.space/api/v0.1/countries/states', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: countryName }),
        })
          .then((r) => r.json())
          .then((res) => (res?.data?.states || []).map((s: any) => ({ name: s.name || s, country: countryName })))
          .catch(() => []);
      })
    ).then((results) => {
      const flat = results.flat() as Array<{name: string; country: string}>;
      const seen = new Set<string>();
      setStateOptions(flat.filter((s) => {
        const key = `${s.country}|${s.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
      setCityOptions([]);
    });
  }, [selectedCountries, countries]);

  useEffect(() => {
    if (!selectedStates.length) { setCityOptions([]); return; }
    Promise.all(
      selectedStates.map((state) => {
        // Use the country stored in stateOptions for this state (already resolved to full name)
        const stateCountry = stateOptions.find((s) => s.name === state)?.country || selectedCountries[0];
        return fetch('https://countriesnow.space/api/v0.1/countries/state/cities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country: stateCountry, state }),
        })
          .then((r) => r.json())
          .then((res) => (res?.data || []).map((city: string) => ({ name: city, state, country: stateCountry })))
          .catch(() => []);
      })
    ).then((results) => {
      const flat = results.flat() as Array<{name: string; state: string; country: string}>;
      const seen = new Set<string>();
      setCityOptions(flat.filter((c) => {
        const key = `${c.country}|${c.state}|${c.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
    });
  }, [selectedStates, selectedCountries, stateOptions]);

  const defaultRatingOptions = [
    { label: 'All', value: '' },
    { label: '1.0 & up', value: '1' },
    { label: '2.0 & up', value: '2' },
    { label: '3.0 & up', value: '3' },
    { label: '4.0 & up', value: '4' },
    { label: '5.0', value: '5' },
  ];

  const ratingOptionsToUse = ratingOptions ?? defaultRatingOptions;

  const renderSectionHeader = (
    title: string,
    expanded: boolean,
    onToggle: () => void
  ) => (
    <div className={styles.sectionHeader} onClick={onToggle}>
      <h5 className={styles.filterSubtitle}>{title}</h5>
      {expanded ? (
        <Minus size={16} className={styles.expandIcon} />
      ) : (
        <Plus size={16} className={styles.expandIcon} />
      )}
    </div>
  );

  const renderCheckboxList = (
    items: Array<{ id: string; name: string }>,
    selected: string[],
    onToggle: (value: string) => void,
    idPrefix: string
  ) => (
    <div className={styles.countryList}>
      {items.map((item) => (
        <div key={item.id} className={styles.checkboxItem}>
          <input
            type="checkbox"
            id={`${idPrefix}-${item.id}`}
            checked={selected.includes(item.id)}
            onChange={() => onToggle(item.id)}
            className={styles.checkboxInput}
          />
          <label
            htmlFor={`${idPrefix}-${item.id}`}
            className={styles.checkboxLabel}
          >
            <span>{item.name}</span>
          </label>
        </div>
      ))}
    </div>
  );

  const handleReset = () => {
    if (!onCountrySearchChange) {
      setLocalCountrySearch('');
    }
    onReset();
  };

  return (
    <div className={styles.filterPanel}>
      {showCategories && (
        <section className={styles.section}>
          <div
            className={styles.sectionHeader}
            onClick={() => setIsCategoriesExpanded(!isCategoriesExpanded)}
          >
            <h3
              className={`${styles.sectionTitle} ${styles.categorySectionTitle}`}
            >
              Category
            </h3>
            {isCategoriesExpanded ? (
              <Minus size={16} className={styles.expandIcon} />
            ) : (
              <Plus size={16} className={styles.expandIcon} />
            )}
          </div>
          <AnimatePresence initial={false}>
            {isCategoriesExpanded && (
              <motion.div
                className={styles.categoriesList}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0, 0, 0.2, 1] }}
                style={{ overflow: 'hidden' }}
              >
                {categoriesLoading ? (
                  <div className={styles.loadingText}>Loading categories...</div>
                ) : agriculturalCategories.length > 0 ||
                  livestockCategories.length > 0 ? (
                  <>
                    <div className={styles.categoryItem}>
                      <div
                        className={styles.categoryHeader}
                        onClick={() => setIsAgriculturalExpanded((prev) => !prev)}
                      >
                        {isAgriculturalExpanded ? (
                          <ChevronDown
                            size={14}
                            className={styles.categoryChevron}
                          />
                        ) : (
                          <ChevronDown
                            size={14}
                            className={styles.categoryChevron}
                            style={{ transform: 'rotate(-90deg)' }}
                          />
                        )}
                        <span
                          className={`${styles.categoryName} ${styles.productTypeName}`}
                        >
                          Agricultural
                        </span>
                      </div>
                      {isAgriculturalExpanded && (
                        <div className={styles.productTypeCategoriesList}>
                          {renderCategoriesByType(
                            agriculturalCategories,
                            'Agricultural'
                          )}
                        </div>
                      )}
                    </div>

                    <div className={styles.categoryItem}>
                      <div
                        className={styles.categoryHeader}
                        onClick={() => setIsLivestockExpanded((prev) => !prev)}
                      >
                        {isLivestockExpanded ? (
                          <ChevronDown
                            size={14}
                            className={styles.categoryChevron}
                          />
                        ) : (
                          <ChevronDown
                            size={14}
                            className={styles.categoryChevron}
                            style={{ transform: 'rotate(-90deg)' }}
                          />
                        )}
                        <span
                          className={`${styles.categoryName} ${styles.productTypeName}`}
                        >
                          Livestock
                        </span>
                      </div>
                      {isLivestockExpanded && (
                        <div className={styles.productTypeCategoriesList}>
                          {renderCategoriesByType(
                            livestockCategories,
                            'Livestock'
                          )}
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className={styles.loadingText}>
                    No categories available
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}

      <section className={styles.section}>
        <div
          className={styles.sectionHeader}
          onClick={() => setIsFiltersExpanded(!isFiltersExpanded)}
        >
          <h3 className={styles.sectionTitle}>Filters</h3>
          {isFiltersExpanded ? (
            <Minus size={16} className={styles.expandIcon} />
          ) : (
            <Plus size={16} className={styles.expandIcon} />
          )}
        </div>
        <AnimatePresence initial={false}>
        {isFiltersExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0, 0, 0.2, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div className={styles.filterContent}>
              <h5 className={styles.filterSubtitle}>{ratingTitle}</h5>
              <p className={styles.sectionSubtitle}>{ratingSubtitle}</p>
              <div className={styles.radioGroup}>
                {ratingOptionsToUse.map((option) => (
                  <div key={option.value} className={styles.radioItem}>
                    <input
                      type="radio"
                      id={`rating-${option.value}`}
                      name="rating"
                      value={option.value}
                      checked={minRating === option.value}
                      onChange={(e) => onRatingChange(e.target.value)}
                      className={styles.radioInput}
                    />
                    <label
                      htmlFor={`rating-${option.value}`}
                      className={styles.radioLabel}
                    >
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {showVerificationFilter && (
              <div className={styles.filterContent}>
                <h5 className={styles.filterSubtitle}>
                  Vendor Verification Status
                </h5>
                <div className={styles.radioGroup}>
                  <div className={styles.radioItem}>
                    <input
                      type="radio"
                      id="verified-all"
                      name="verified"
                      value="all"
                      checked={effectiveVerifiedFilter === 'all'}
                      onChange={(e) => onVerifiedFilterChange?.(e.target.value)}
                      className={styles.radioInput}
                    />
                    <label htmlFor="verified-all" className={styles.radioLabel}>
                      All
                    </label>
                  </div>
                  <div className={styles.radioItem}>
                    <input
                      type="radio"
                      id="verified-verified"
                      name="verified"
                      value="verified"
                      checked={effectiveVerifiedFilter === 'verified'}
                      onChange={(e) => onVerifiedFilterChange?.(e.target.value)}
                      className={styles.radioInput}
                    />
                    <label
                      htmlFor="verified-verified"
                      className={styles.radioLabel}
                    >
                      Verified
                    </label>
                  </div>
                  <div className={styles.radioItem}>
                    <input
                      type="radio"
                      id="verified-non-verified"
                      name="verified"
                      value="non-verified"
                      checked={effectiveVerifiedFilter === 'non-verified'}
                      onChange={(e) => onVerifiedFilterChange?.(e.target.value)}
                      className={styles.radioInput}
                    />
                    <label
                      htmlFor="verified-non-verified"
                      className={styles.radioLabel}
                    >
                      Non-Verified
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className={styles.filterContent}>
              {renderSectionHeader(countryTitle, isCountryExpanded, () =>
                setIsCountryExpanded(!isCountryExpanded)
              )}
              {isCountryExpanded && (
                <div className={styles.countrySection}>
                  <div className={styles.searchWrapper}>
                    <Search size={16} className={styles.searchIcon} />
                    <input
                      type="search"
                      placeholder="Search"
                      value={effectiveCountrySearch}
                      onChange={(e) =>
                        handleCountrySearchChange(e.target.value)
                      }
                      className={styles.searchInput}
                    />
                  </div>
                  <div className={styles.countryList}>
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((country) => {
                        const countryKey =
                          countryValueKey === 'value'
                            ? country.value
                            : country.name;
                        return (
                          <div key={countryKey} className={styles.checkboxItem}>
                            <input
                              type="checkbox"
                              id={`country-${countryKey}`}
                              checked={selectedCountries.includes(countryKey)}
                              onChange={() => onCountryToggle(countryKey)}
                              className={styles.checkboxInput}
                            />
                            <label
                              htmlFor={`country-${countryKey}`}
                              className={styles.checkboxLabel}
                            >
                              {country.countryCode && (
                                <ReactCountryFlag
                                  countryCode={country.countryCode}
                                  svg
                                  style={{ width: '30px', height: '20px' }}
                                />
                              )}
                              <span>{country.name}</span>
                            </label>
                          </div>
                        );
                      })
                    ) : (
                      <p className={styles.noResults}>No countries found</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {stateOptions.length > 0 && onStateToggle && (
              <div className={styles.filterContent}>
                {renderSectionHeader('Seller State/Region', isStateExpanded, () =>
                  setIsStateExpanded(!isStateExpanded)
                )}
                {isStateExpanded && (
                  <div className={styles.countrySection}>
                    <div className={styles.searchWrapper}>
                      <Search size={16} className={styles.searchIcon} />
                      <input
                        type="search"
                        placeholder="Search states"
                        value={stateSearch}
                        onChange={(e) => setStateSearch(e.target.value)}
                        className={styles.searchInput}
                      />
                    </div>
                    <div className={styles.countryList}>
                      {stateOptions
                        .filter((s) => !stateSearch || s.name.toLowerCase().includes(stateSearch.toLowerCase()))
                        .map((s) => (
                          <div key={`${s.country}-${s.name}`} className={styles.checkboxItem}>
                            <input
                              type="checkbox"
                              id={`state-${s.country}-${s.name}`}
                              checked={selectedStates.includes(s.name)}
                              onChange={() => onStateToggle(s.name)}
                              className={styles.checkboxInput}
                            />
                            <label htmlFor={`state-${s.country}-${s.name}`} className={styles.checkboxLabel}>
                              <span className={styles.countryHierarchy}>{s.country} ›</span> {s.name}
                            </label>
                          </div>
                        ))}
                      {stateOptions.filter((s) => !stateSearch || s.name.toLowerCase().includes(stateSearch.toLowerCase())).length === 0 && (
                        <p className={styles.noResults}>No states found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {cityOptions.length > 0 && onCityToggle && (
              <div className={styles.filterContent}>
                {renderSectionHeader('Seller City', isCityExpanded, () =>
                  setIsCityExpanded(!isCityExpanded)
                )}
                {isCityExpanded && (
                  <div className={styles.countrySection}>
                    <div className={styles.searchWrapper}>
                      <Search size={16} className={styles.searchIcon} />
                      <input
                        type="search"
                        placeholder="Search cities"
                        value={citySearch}
                        onChange={(e) => setCitySearch(e.target.value)}
                        className={styles.searchInput}
                      />
                    </div>
                    <div className={styles.countryList}>
                      {cityOptions
                        .filter((c) => !citySearch || c.name.toLowerCase().includes(citySearch.toLowerCase()))
                        .map((c) => (
                          <div key={`${c.country}-${c.state}-${c.name}`} className={styles.checkboxItem}>
                            <input
                              type="checkbox"
                              id={`city-${c.country}-${c.state}-${c.name}`}
                              checked={selectedCities.includes(c.name)}
                              onChange={() => onCityToggle(c.name)}
                              className={styles.checkboxInput}
                            />
                            <label htmlFor={`city-${c.country}-${c.state}-${c.name}`} className={styles.checkboxLabel}>
                              <span className={styles.countryHierarchy}>{c.country} › {c.state} ›</span> {c.name}
                            </label>
                          </div>
                        ))}
                      {cityOptions.filter((c) => !citySearch || c.name.toLowerCase().includes(citySearch.toLowerCase())).length === 0 && (
                        <p className={styles.noResults}>No cities found</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {showProductTypes && onProductTypeToggle && (
              <div className={styles.filterContent}>
                {renderSectionHeader(
                  productTypesTitle,
                  isProductTypesExpanded,
                  () => setIsProductTypesExpanded(!isProductTypesExpanded)
                )}
                {isProductTypesExpanded &&
                  renderCheckboxList(
                    productTypes,
                    selectedProductTypes,
                    onProductTypeToggle,
                    'product-type'
                  )}
              </div>
            )}

            {showOrderSizes && onOrderSizeToggle && (
              <div className={styles.filterContent}>
                {renderSectionHeader(orderSizeTitle, isOrderSizeExpanded, () =>
                  setIsOrderSizeExpanded(!isOrderSizeExpanded)
                )}
                {isOrderSizeExpanded &&
                  renderCheckboxList(
                    orderSizes,
                    selectedOrderSizes,
                    onOrderSizeToggle,
                    'order-size'
                  )}
              </div>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {isFiltersExpanded && (
          <motion.div
            className={styles.actions}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.button
              className={styles.applyBtn}
              onClick={onApply}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.1 }}
            >
              Apply
            </motion.button>
            <motion.button
              className={styles.resetBtn}
              onClick={handleReset}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.1 }}
            >
              Reset
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
