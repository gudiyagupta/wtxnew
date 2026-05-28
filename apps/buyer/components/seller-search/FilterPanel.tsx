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
} from 'apps/ppd/graphql/queries';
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
}) => {
  const [localCountrySearch, setLocalCountrySearch] = useState('');
  const [countries, setCountries] = useState<Country[]>([]);
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const [isCountryExpanded, setIsCountryExpanded] = useState(true);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [isOrderSizeExpanded, setIsOrderSizeExpanded] = useState(true);
  const [isProductTypesExpanded, setIsProductTypesExpanded] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const effectiveCountrySearch = countrySearch ?? localCountrySearch;
  const handleCountrySearchChange = onCountrySearchChange ?? setLocalCountrySearch;
  const effectiveVerifiedFilter = verifiedFilter ?? 'all';

  const { data: productCategoriesData, loading: categoriesLoading } = useQuery(
    LIST_PRODUCT_CATEGORIES,
    {
      variables: {
        input: {
          filter: {
            active: true,
          },
        },
      },
    }
  );

  const { data: orderSizeData } = useQuery(LIST_PPD_SERVICE_ORDER_SIZE_RANGES, {
    context: { clientName: 'public' },
    skip: !showOrderSizes,
  });

  const { data: productTypesData } = useQuery(LIST_PPD_SERVICE_PRODUCT_TYPES, {
    context: { clientName: 'public' },
    skip: !showProductTypes,
  });

  const categories: Category[] = useMemo(() => {
    if (!productCategoriesData?.listProductCategories?.items) return [];

    return productCategoriesData.listProductCategories.items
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
  }, [productCategoriesData]);

  const orderSizes = useMemo(
    () =>
      (orderSizeData?.listPpdServiceOrderSizeRanges?.data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
      })),
    [orderSizeData]
  );

  const productTypes = useMemo(
    () =>
      (productTypesData?.listPpdServiceProductTypes?.data || []).map((item: any) => ({
        id: item.id,
        name: item.name,
      })),
    [productTypesData]
  );

  useEffect(() => {
    if (categories.length > 0 && expandedCategories.size === 0) {
      setExpandedCategories(new Set([categories[0].name]));
    }
  }, [categories, expandedCategories.size]);

  const toggleCategory = (categoryName: string) => {
    setExpandedCategories((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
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
          <label htmlFor={`${idPrefix}-${item.id}`} className={styles.checkboxLabel}>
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
            <h3 className={styles.sectionTitle}>Category</h3>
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
                ) : categories.length > 0 ? (
                  categories.map((category) => {
                    const isExpanded = expandedCategories.has(category.name);
                    const hasSubcategories = category.subcategories.length > 0;
                    return (
                      <div key={category.name} className={styles.categoryItem}>
                        <div
                          className={styles.categoryHeader}
                          onClick={() => hasSubcategories && toggleCategory(category.name)}
                        >
                          {hasSubcategories ? (
                            <motion.span
                              animate={{ rotate: isExpanded ? 0 : -90 }}
                              transition={{ duration: 0.18 }}
                              style={{ display: 'inline-flex' }}
                            >
                              <ChevronDown size={14} className={styles.categoryChevron} />
                            </motion.span>
                          ) : (
                            <span className={styles.categoryChevron} style={{ width: '14px' }} />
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
                        <AnimatePresence initial={false}>
                          {hasSubcategories && isExpanded && (
                            <motion.div
                              className={styles.subcategoriesList}
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.18, ease: [0, 0, 0.2, 1] }}
                              style={{ overflow: 'hidden' }}
                            >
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
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })
                ) : (
                  <div className={styles.loadingText}>No categories available</div>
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
                    <label htmlFor={`rating-${option.value}`} className={styles.radioLabel}>
                      {option.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {showVerificationFilter && (
              <div className={styles.filterContent}>
                <h5 className={styles.filterSubtitle}>Vendor Verification Status</h5>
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
                    <label htmlFor="verified-verified" className={styles.radioLabel}>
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
                    <label htmlFor="verified-non-verified" className={styles.radioLabel}>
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
                      onChange={(e) => handleCountrySearchChange(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                  <div className={styles.countryList}>
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((country) => {
                        const countryKey = countryValueKey === 'value' ? country.value : country.name;
                        return (
                          <div key={countryKey} className={styles.checkboxItem}>
                            <input
                              type="checkbox"
                              id={`country-${countryKey}`}
                              checked={selectedCountries.includes(countryKey)}
                              onChange={() => onCountryToggle(countryKey)}
                              className={styles.checkboxInput}
                            />
                            <label htmlFor={`country-${countryKey}`} className={styles.checkboxLabel}>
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

            {showProductTypes && onProductTypeToggle && (
              <div className={styles.filterContent}>
                {renderSectionHeader(productTypesTitle, isProductTypesExpanded, () =>
                  setIsProductTypesExpanded(!isProductTypesExpanded)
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
