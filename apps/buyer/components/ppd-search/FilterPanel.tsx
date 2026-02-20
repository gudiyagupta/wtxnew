'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import { Minus, Plus, Search } from 'lucide-react';
import ReactCountryFlag from 'react-country-flag';
import {
  LIST_PPD_SERVICE_ORDER_SIZE_RANGES,
  LIST_PPD_SERVICE_PRODUCT_TYPES,
} from 'apps/ppd/graphql/queries';
import styles from '../seller-search/FilterPanel.module.css';
import { ratingOptions } from './filter-utils';

interface FilterPanelProps {
  minRating: string;
  selectedCountries: string[];
  selectedOrderSizes: string[];
  selectedProductTypes: string[];
  onRatingChange: (rating: string) => void;
  onCountryToggle: (countryCode: string) => void;
  onOrderSizeToggle: (orderSize: string) => void;
  onProductTypeToggle: (productType: string) => void;
  onApply: () => void;
  onReset: () => void;
}

export const PpdFilterPanel: React.FC<FilterPanelProps> = ({
  minRating,
  selectedCountries,
  selectedOrderSizes,
  selectedProductTypes,
  onRatingChange,
  onCountryToggle,
  onOrderSizeToggle,
  onProductTypeToggle,
  onApply,
  onReset,
}) => {
  const [isFiltersExpanded, setIsFiltersExpanded] = React.useState(true);
  const [isCountryExpanded, setIsCountryExpanded] = React.useState(true);
  const [isOrderSizeExpanded, setIsOrderSizeExpanded] = React.useState(true);
  const [isProductTypesExpanded, setIsProductTypesExpanded] = React.useState(true);
  const [countries, setCountries] = useState<Array<{ name: string; countryCode: string; value: string }>>([]);
  const [filteredCountries, setFilteredCountries] = useState<Array<{ name: string; countryCode: string; value: string }>>([]);
  const [countrySearch, setCountrySearch] = useState('');

  const { data: orderSizeData } = useQuery(LIST_PPD_SERVICE_ORDER_SIZE_RANGES, {
    context: { clientName: 'public' },
  });
  const { data: productTypesData } = useQuery(LIST_PPD_SERVICE_PRODUCT_TYPES, {
    context: { clientName: 'public' },
  });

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
    if (!countrySearch) {
      setFilteredCountries(countries);
    } else {
      const filtered = countries.filter((c) =>
        c.name.toLowerCase().includes(countrySearch.toLowerCase())
      );
      setFilteredCountries(filtered);
    }
  }, [countrySearch, countries]);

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
    setCountrySearch('');
    onReset();
  };

  return (
    <div className={styles.filterPanel}>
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
            <div className={styles.filterContent}>
              <h5 className={styles.filterSubtitle}>PPD Reviews</h5>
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

            <div className={styles.filterContent}>
              <div
                className={styles.sectionHeader}
                onClick={() => setIsCountryExpanded(!isCountryExpanded)}
              >
                <h5 className={styles.filterSubtitle}>Country</h5>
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
                      onChange={(e) => setCountrySearch(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                  <div className={styles.countryList}>
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((country) => (
                        <div key={country.value} className={styles.checkboxItem}>
                          <input
                            type="checkbox"
                            id={`country-${country.value}`}
                            checked={selectedCountries.includes(country.value)}
                            onChange={() => onCountryToggle(country.value)}
                            className={styles.checkboxInput}
                          />
                          <label htmlFor={`country-${country.value}`} className={styles.checkboxLabel}>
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

            <div className={styles.filterContent}>
              <div
                className={styles.sectionHeader}
                onClick={() => setIsProductTypesExpanded(!isProductTypesExpanded)}
              >
                <h5 className={styles.filterSubtitle}>Applicable Product Types</h5>
                {isProductTypesExpanded ? (
                  <Minus size={16} className={styles.expandIcon} />
                ) : (
                  <Plus size={16} className={styles.expandIcon} />
                )}
              </div>
              {isProductTypesExpanded &&
                renderCheckboxList(productTypes, selectedProductTypes, onProductTypeToggle, 'product-type')}
            </div>

            <div className={styles.filterContent}>
              <div
                className={styles.sectionHeader}
                onClick={() => setIsOrderSizeExpanded(!isOrderSizeExpanded)}
              >
                <h5 className={styles.filterSubtitle}>Order Size Range</h5>
                {isOrderSizeExpanded ? (
                  <Minus size={16} className={styles.expandIcon} />
                ) : (
                  <Plus size={16} className={styles.expandIcon} />
                )}
              </div>
              {isOrderSizeExpanded &&
                renderCheckboxList(orderSizes, selectedOrderSizes, onOrderSizeToggle, 'order-size')}
            </div>
          </>
        )}
      </section>

      {isFiltersExpanded && (
        <div className={styles.actions}>
          <button className={styles.applyBtn} onClick={onApply}>
            Apply
          </button>
          <button className={styles.resetBtn} onClick={handleReset}>
            Reset
          </button>
        </div>
      )}
    </div>
  );
};
