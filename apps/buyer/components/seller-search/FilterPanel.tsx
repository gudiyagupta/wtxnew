'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { Search, ChevronDown, ChevronUp, Plus, Minus } from 'lucide-react';
import ReactCountryFlag from 'react-country-flag';
import { LIST_PRODUCT_CATEGORIES } from '../../graphql/queries';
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
  countrySearch: string;
  verifiedFilter: string; // 'all', 'verified', 'non-verified'
  onRatingChange: (rating: string) => void;
  onCountryToggle: (country: string) => void;
  onCountrySearchChange: (search: string) => void;
  onVerifiedFilterChange: (filter: string) => void;
  onApply: () => void;
  onReset: () => void;
  showCategories?: boolean;
  onCategoryClick?: (categoryName: string, categoryId: string, subcategoryName?: string, subcategoryId?: string) => void;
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
}) => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const [isCountryExpanded, setIsCountryExpanded] = useState(true);
  const [isCategoriesExpanded, setIsCategoriesExpanded] = useState(true);
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Fetch categories from API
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

  // Map API response to Category interface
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
      .filter((cat: Category) => cat.name && cat.id); // Filter out categories without names or IDs
  }, [productCategoriesData]);

  // Set first category as expanded by default when categories are loaded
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
    // Fetch countries list
    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((res) => res.json())
      .then((result) => {
        const transformed = result?.data?.map((c: any) => ({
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
    if (!countrySearch) {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter((c) =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase())
      );
      setFilteredCountries(filtered);
    }
  }, [countrySearch, countries]);

  const ratingOptions = [
    { label: 'All', value: '' },
    { label: '1.0 & up', value: '1' },
    { label: '2.0 & up', value: '2' },
    { label: '3.0 & up', value: '3' },
    { label: '4.0 & up', value: '4' },
    { label: '5.0', value: '5' },
  ];

  return (
    <div className={styles.filterPanel}>
      {/* Categories Section */}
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
          {isCategoriesExpanded && (
            <div className={styles.categoriesList}>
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
                          isExpanded ? (
                            <ChevronDown size={14} className={styles.categoryChevron} />
                          ) : (
                            <ChevronDown size={14} className={styles.categoryChevron} style={{ transform: 'rotate(-90deg)' }} />
                          )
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
                      {hasSubcategories && isExpanded && (
                        <div className={styles.subcategoriesList}>
                          {category.subcategories.map((subcategory) => (
                            <div
                              key={subcategory.id}
                              className={styles.subcategoryItem}
                              onClick={() => onCategoryClick?.(category.name, category.id, subcategory.name, subcategory.id)}
                            >
                              {subcategory.name}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className={styles.loadingText}>No categories available</div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Filters Section */}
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
        {isFiltersExpanded && (
          <>
            {/* Product Reviews Section */}
            <div className={styles.filterContent}>
              <h5 className={styles.filterSubtitle}>Vendor Reviews</h5>
              <p className={styles.sectionSubtitle}>Based on a 5-star rating system</p>
              <div className={styles.radioGroup}>
                {ratingOptions.map((option) => (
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

            {/* Verification Status Section */}
            <div className={styles.filterContent}>
              <h5 className={styles.filterSubtitle}>Vendor Verification Status</h5>
              <div className={styles.radioGroup}>
                <div className={styles.radioItem}>
                  <input
                    type="radio"
                    id="verified-all"
                    name="verified"
                    value="all"
                    checked={verifiedFilter === 'all'}
                    onChange={(e) => onVerifiedFilterChange(e.target.value)}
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
                    checked={verifiedFilter === 'verified'}
                    onChange={(e) => onVerifiedFilterChange(e.target.value)}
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
                    checked={verifiedFilter === 'non-verified'}
                    onChange={(e) => onVerifiedFilterChange(e.target.value)}
                    className={styles.radioInput}
                  />
                  <label htmlFor="verified-non-verified" className={styles.radioLabel}>
                    Non-Verified
                  </label>
                </div>
              </div>
            </div>

            {/* Farmer Country/Region Section */}
            <div className={styles.filterContent}>
              <div
                className={styles.sectionHeader}
                onClick={() => setIsCountryExpanded(!isCountryExpanded)}
              >
                <h5 className={styles.filterSubtitle}>Vendor country/region</h5>
                {isCountryExpanded ? (
                  <Minus size={16} className={styles.expandIcon} />
                ) : (
                  <Plus size={16} className={styles.expandIcon} />
                )}
              </div>
        {isCountryExpanded && (
          <div className={styles.countrySection}>
            <div className={styles.searchWrapper}>
              <Search size={16} className={styles.searchIcon} />
              <input
                type="search"
                placeholder="Search"
                value={countrySearch}
                onChange={(e) => onCountrySearchChange(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            <div className={styles.countryList}>
              {filteredCountries.length > 0 ? (
                filteredCountries.map((country) => (
                  <div key={country.name} className={styles.checkboxItem}>
                    <input
                      type="checkbox"
                      id={`country-${country.name}`}
                      checked={selectedCountries.includes(country.name)}
                      onChange={() => onCountryToggle(country.name)}
                      className={styles.checkboxInput}
                    />
                    <label
                      htmlFor={`country-${country.name}`}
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
                ))
              ) : (
                <p className={styles.noResults}>No countries found</p>
              )}
              </div>
            </div>
            )}
            </div>
          </>
        )}
      </section>

      {/* Action Buttons */}
      {isFiltersExpanded && (
        <div className={styles.actions}>
        <button className={styles.applyBtn} onClick={onApply}>
          Apply
        </button>
          <button className={styles.resetBtn} onClick={onReset}>
            Reset
          </button>
        </div>
      )}
    </div>
  );
};

