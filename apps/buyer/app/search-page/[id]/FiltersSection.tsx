'use client';

import { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import ReactCountryFlag from 'react-country-flag';
import { ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import arrowDown from '../../../assets/arrow-down.png';
import arrowUp from '../../../assets/arrow-up.png';
import { chipVariants } from 'apps/buyer/utils/motionVariants';

type ListingType = 'all' | 'future' | 'current';
type ProductType = 'all' | 'harvested' | 'not-harvested';
type ProductCategory = 'all' | 'agricultural' | 'livestock';

export type FilterValues = {
  minRating: string;
  minPrice: string;
  maxPrice: string;
  minOrder: string;
  unitType: string;
  selectedCountries: string[];
  selectedStates: string[];
  selectedCities: string[];
  listingType: ListingType;
  productType: ProductType;
  productCategory: ProductCategory;
  wtxApprovedSeller: boolean;
  wtxApprovedFarm: boolean;
};

type Country = {
  name: string;
  countryCode: string;
  value: string;
};

type FiltersSectionProps = {
  initialValues: FilterValues;
  onApply: (values: FilterValues) => void;
  onReset: () => void;
  onCountryArrayFetched?: (countries: Country[]) => void;
  isMobile?: boolean;
  onClose?: () => void;
  onBack?: () => void;
};

const FiltersSection: React.FC<FiltersSectionProps> = ({
  initialValues,
  onApply,
  onReset,
  onCountryArrayFetched,
  isMobile = false,
  onClose,
  onBack,
}) => {
  const navyBlue = "#183B59";

  const [countryArray, setCountryArray] = useState<Country[]>([]);
  const [countrySearch, setCountrySearch] = useState('');
  const [countryData, setCountryData] = useState<Country[]>([]);
  const [expand, setExpand] = useState(true);

  const [stateData, setStateData] = useState<Array<{name: string; country: string}>>([]);
  const [cityData, setCityData] = useState<Array<{name: string; state: string; country: string}>>([]);
  const [stateSearch, setStateSearch] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [statesExpand, setStatesExpand] = useState(true);
  const [citiesExpand, setCitiesExpand] = useState(true);

  useEffect(() => {
    if (countryArray.length > 0 && onCountryArrayFetched) {
      onCountryArrayFetched(countryArray);
    }
  }, [countryArray, onCountryArrayFetched]);

  useEffect(() => {
    if (countryArray.length > 0) return;

    fetch('https://countriesnow.space/api/v0.1/countries/states')
      .then((res) => res.json())
      .then((result) => {
        const transformed = result?.data.map((c: { name: string; iso2: string }) => ({
          name: c.name,
          countryCode: c.iso2,
          value: c.iso2.toLowerCase(),
        }));
        setCountryArray(transformed);
        setCountryData(transformed);
      })
      .catch((err) => console.error('Country Fetch Error:', err));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formik = useFormik<FilterValues>({
    initialValues,
    enableReinitialize: true,
    onSubmit: () => {
      // We handle apply/reset via handleApply/handleReset, not form submission
    },
  });

  const handleCountryChange = (countryName: string) => {
    const current = formik.values.selectedCountries;
    const updated = current.includes(countryName)
      ? current.filter((c) => c !== countryName)
      : [...current, countryName];
    formik.setFieldValue('selectedCountries', updated);
    formik.setFieldValue('selectedStates', []);
    formik.setFieldValue('selectedCities', []);
    setStateData([]);
    setCityData([]);
  };

  useEffect(() => {
    const countries = formik.values.selectedCountries;
    if (!countries.length) { setStateData([]); setCityData([]); return; }
    Promise.all(
      countries.map((country) =>
        fetch('https://countriesnow.space/api/v0.1/countries/states', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country }),
        })
          .then((r) => r.json())
          .then((res) => (res?.data?.states || []).map((s: any) => ({ name: s.name || s, country })))
          .catch(() => [])
      )
    ).then((results) => {
      const flat = results.flat() as Array<{name: string; country: string}>;
      const seen = new Set<string>();
      setStateData(flat.filter((s) => {
        const key = `${s.country}|${s.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
    });
  }, [formik.values.selectedCountries]);

  useEffect(() => {
    const states = formik.values.selectedStates;
    if (!states.length) { setCityData([]); return; }
    Promise.all(
      states.map((state) => {
        const stateCountry = stateData.find((s) => s.name === state)?.country || formik.values.selectedCountries[0];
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
      setCityData(flat.filter((c) => {
        const key = `${c.country}|${c.state}|${c.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }));
    });
  }, [formik.values.selectedStates, stateData]);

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

  const handleApply = () => {
    onApply(formik.values);
    if (onClose) onClose();
  };

  const handleReset = () => {
    formik.resetForm();
    onReset();
  };

  return (
    <div className={`filters-section-wrapper ${isMobile ? 'filters-section-mobile' : ''}`}>
      <div className="filters-section-header">
        {!isMobile && onBack && (
          <div
            className="d-flex align-items-center gap-2 cursor-pointer mb-3"
            onClick={onBack}
          >
            <ArrowLeft size={20} color="black" />
            <span className="font-bold text-[16px] text-black">Back</span>
          </div>
        )}
        <h3 className="fw-bold" style={{ fontSize: '24px', color: navyBlue }}>Filters</h3>
      </div>

      <div className="filters-section-content">
        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Product Reviews</h5>
          {['All', '1.0 & up', '2.0 & up', '3.0 & up', '4.0 & up', '5.0'].map((label, idx) => {
            const val = idx === 0 ? '' : idx.toString();
            return (
              <div key={label} className="form-check mb-1">
                <input
                  className="form-check-input"
                  type="radio"
                  name={`rating-${isMobile ? 'mobile' : 'desktop'}`}
                  id={`rating-${isMobile ? 'm' : 'd'}-${idx}`}
                  checked={formik.values.minRating === val}
                  onChange={() => formik.setFieldValue('minRating', val)}
                />
                <label className="form-check-label fw-medium" htmlFor={`rating-${isMobile ? 'm' : 'd'}-${idx}`} style={{ color: navyBlue }}>
                  {label}
                </label>
              </div>
            );
          })}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Product Category</h5>
          {(['all', 'agricultural', 'livestock'] as ProductCategory[]).map((category) => (
            <div key={category} className="form-check mb-1">
              <input
                className="form-check-input"
                type="radio"
                name={`productCategory-${isMobile ? 'mobile' : 'desktop'}`}
                id={`${category}-${isMobile ? 'm' : 'd'}-category`}
                checked={formik.values.productCategory === category}
                onChange={() => formik.setFieldValue('productCategory', category)}
              />
              <label className="form-check-label fw-medium" htmlFor={`${category}-${isMobile ? 'm' : 'd'}-category`} style={{ color: navyBlue }}>
                {category === 'all' ? 'All' : category.charAt(0).toUpperCase() + category.slice(1)}
              </label>
            </div>
          ))}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Product Type</h5>
          {(['all', 'current', 'future'] as ListingType[]).map((type) => (
            <div key={type} className="form-check mb-1">
              <input
                className="form-check-input"
                type="radio"
                name={`listingType-${isMobile ? 'mobile' : 'desktop'}`}
                id={`${type}-${isMobile ? 'm' : 'd'}`}
                checked={formik.values.listingType === type}
                onChange={() => formik.setFieldValue('listingType', type)}
              />
              <label className="form-check-label fw-medium" htmlFor={`${type}-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
                {type.charAt(0).toUpperCase() + type.slice(1)} Listing
              </label>
            </div>
          ))}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Harvest Status</h5>
          {(['all', 'harvested', 'not-harvested'] as ProductType[]).map((status) => (
            <div key={status} className="form-check mb-1">
              <input
                className="form-check-input"
                type="radio"
                name={`productType-${isMobile ? 'mobile' : 'desktop'}`}
                id={`${status}-${isMobile ? 'm' : 'd'}`}
                checked={formik.values.productType === status}
                onChange={() => formik.setFieldValue('productType', status)}
              />
              <label className="form-check-label fw-medium" htmlFor={`${status}-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
                {status.replace('-', ' ').toUpperCase()}
              </label>
            </div>
          ))}
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Price Range</h5>
          <div className="filter-inline-row">
            <input
              type="number"
              placeholder="Min"
              className="form-control"
              value={formik.values.minPrice}
              onChange={(e) => formik.setFieldValue('minPrice', e.target.value)}
            />
            <span className="filter-inline-dash" style={{ color: navyBlue }}>-</span>
            <input
              type="number"
              placeholder="Max"
              className="form-control"
              value={formik.values.maxPrice}
              onChange={(e) => formik.setFieldValue('maxPrice', e.target.value)}
            />
          </div>
        </section>

        <section className="mb-4">
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Min. Order</h5>
          <div className="filter-inline-row">
            <input
              type="number"
              placeholder="Quantity"
              className="form-control"
              value={formik.values.minOrder}
              onChange={(e) => formik.setFieldValue('minOrder', e.target.value)}
            />
            <span className="filter-inline-dash" style={{ color: navyBlue }}>-</span>
            <select
              className="form-select"
              value={formik.values.unitType}
              onChange={(e) => formik.setFieldValue('unitType', e.target.value)}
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
          <h5 className="mb-2 fw-bold text-[16px]" style={{ color: navyBlue }}>Supplier Feature</h5>
          <div className="form-check mb-1">
            <input
              className="form-check-input"
              type="checkbox"
              name={`supplierFeature-${isMobile ? 'mobile' : 'desktop'}`}
              id={`verified-farm-${isMobile ? 'm' : 'd'}`}
              checked={formik.values.wtxApprovedFarm}
              onChange={(e) => formik.setFieldValue('wtxApprovedFarm', e.target.checked)}
            />
            <label className="form-check-label fw-medium" htmlFor={`verified-farm-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
              Verified Farm
            </label>
          </div>
        </section>

        <section className="mb-4">
          <div
            className="d-flex justify-content-between align-items-center cursor-pointer mb-2"
            onClick={() => setExpand(!expand)}
          >
            <h5 className="fw-bold text-[16px] mb-0" style={{ color: navyBlue }}>Seller Country</h5>
            <motion.img
              src={expand ? arrowUp.src : arrowDown.src}
              alt="toggle"
              width={12}
              animate={{ rotate: expand ? 0 : 180 }}
              transition={{ duration: 0.2 }}
            />
          </div>
          <AnimatePresence initial={false}>
            {expand && (
              <motion.div
                className="mt-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: [0, 0, 0.2, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <input
                  type="search"
                  className="form-control mb-2"
                  placeholder="Search countries..."
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                />
                {countryData.length > 0 ? (
                  <div className="pe-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {countryData.map((_, idx) => (
                      <CountryRow
                        key={idx}
                        index={idx}
                        countries={countryData}
                        selectedCountries={formik.values.selectedCountries}
                        onCountryChange={handleCountryChange}
                        isMobile={isMobile}
                        navyBlue={navyBlue}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="small text-muted">No countries found</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        {stateData.length > 0 && (
          <section className="mb-4">
            <div
              className="d-flex justify-content-between align-items-center cursor-pointer mb-2"
              onClick={() => setStatesExpand(!statesExpand)}
            >
              <h5 className="fw-bold text-[16px] mb-0" style={{ color: navyBlue }}>Seller State</h5>
              <img src={statesExpand ? arrowUp.src : arrowDown.src} alt="toggle" width={12} />
            </div>
            {statesExpand && (
              <div className="mt-2">
                <input
                  type="search"
                  className="form-control mb-2"
                  placeholder="Search states..."
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                />
                <div className="pe-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {stateData
                    .filter((s) => !stateSearch || s.name.toLowerCase().includes(stateSearch.toLowerCase()))
                    .map((s) => (
                      <div key={`${s.country}-${s.name}`} className="form-check mb-1">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`state-${s.country}-${s.name}-${isMobile ? 'm' : 'd'}`}
                          value={s.name}
                          checked={formik.values.selectedStates.includes(s.name)}
                          onChange={() => {
                            const cur = formik.values.selectedStates;
                            const upd = cur.includes(s.name) ? cur.filter((x) => x !== s.name) : [...cur, s.name];
                            formik.setFieldValue('selectedStates', upd);
                            formik.setFieldValue('selectedCities', []);
                          }}
                        />
                        <label className="form-check-label fw-medium" htmlFor={`state-${s.country}-${s.name}-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
                          <span className="text-xs" style={{ color: '#888' }}>{s.country} ›</span> {s.name}
                        </label>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}

        {cityData.length > 0 && (
          <section className="mb-4">
            <div
              className="d-flex justify-content-between align-items-center cursor-pointer mb-2"
              onClick={() => setCitiesExpand(!citiesExpand)}
            >
              <h5 className="fw-bold text-[16px] mb-0" style={{ color: navyBlue }}>Seller City</h5>
              <img src={citiesExpand ? arrowUp.src : arrowDown.src} alt="toggle" width={12} />
            </div>
            {citiesExpand && (
              <div className="mt-2">
                <input
                  type="search"
                  className="form-control mb-2"
                  placeholder="Search cities..."
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                />
                <div className="pe-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {cityData
                    .filter((c) => !citySearch || c.name.toLowerCase().includes(citySearch.toLowerCase()))
                    .map((c) => (
                      <div key={`${c.country}-${c.state}-${c.name}`} className="form-check mb-1">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`city-${c.country}-${c.state}-${c.name}-${isMobile ? 'm' : 'd'}`}
                          value={c.name}
                          checked={formik.values.selectedCities.includes(c.name)}
                          onChange={() => {
                            const cur = formik.values.selectedCities;
                            const upd = cur.includes(c.name) ? cur.filter((x) => x !== c.name) : [...cur, c.name];
                            formik.setFieldValue('selectedCities', upd);
                          }}
                        />
                        <label className="form-check-label fw-medium" htmlFor={`city-${c.country}-${c.state}-${c.name}-${isMobile ? 'm' : 'd'}`} style={{ color: navyBlue }}>
                          <span className="text-xs" style={{ color: '#888' }}>{c.country} › {c.state} ›</span> {c.name}
                        </label>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>

      <div className="filters-section-footer">
        <div className="d-flex gap-2 flex-column flex-sm-row">
          <motion.button
            className="w-100 fw-bold"
            style={{ backgroundColor: navyBlue, color: "white", borderRadius: "10px", height: "46px", border: 'none', cursor: 'pointer' }}
            onClick={handleApply}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.1 }}
          >
            Apply
          </motion.button>
          <motion.button
            className="btn-outline-secondary w-100 fw-bold"
            style={{ borderRadius: "10px", height: "46px", border: "none", cursor: 'pointer' }}
            onClick={handleReset}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.1 }}
          >
            Reset
          </motion.button>
        </div>
      </div>
    </div>
  );
};

type CountryRowProps = {
  index: number;
  countries: Country[];
  selectedCountries: string[];
  onCountryChange: (name: string) => void;
  isMobile: boolean;
  navyBlue: string;
};

const CountryRow = ({
  index,
  countries,
  selectedCountries,
  onCountryChange,
  isMobile,
  navyBlue,
}: CountryRowProps) => {
  const c = countries[index];
  if (!c) return null;

  return (
    <div className="form-check mb-1" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <input
        className="form-check-input"
        type="checkbox"
        id={`${c.countryCode}-${isMobile ? 'm' : 'd'}`}
        value={c.name}
        checked={selectedCountries.includes(c.name)}
        onChange={() => onCountryChange(c.name)}
        style={{ margin: 0, flexShrink: 0 }}
      />
      <label
        className="d-flex align-items-center gap-2 fw-medium"
        htmlFor={`${c.countryCode}-${isMobile ? 'm' : 'd'}`}
        style={{ color: navyBlue, cursor: 'pointer', margin: 0 }}
      >
        <ReactCountryFlag countryCode={c.countryCode} svg />
        <span className="text-truncate" style={{ maxWidth: '150px' }}>{c.name}</span>
      </label>
    </div>
  );
};

export default FiltersSection;