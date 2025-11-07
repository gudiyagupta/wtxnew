'use client';
import React, { useEffect, useState } from 'react';
import axios from 'axios'; // Import Axios
import ReactCountryFlag from 'react-country-flag';
import 'primeicons/primeicons.css';
import arrowDown from '../../../assets/arrow-down.png';
import arrowUp from '../../../assets/arrow-up.png';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import ProductCard3 from '../../../components/cards/product-card-3';
import { Spinner } from '@wtx/shared/ui';
import NoDataFound from 'apps/buyer/components/no-data-found';
import { ELASTIC_SEARCH_PRODUCT_URL } from 'apps/buyer/constants/env';
import { searchProducts } from 'apps/buyer/utils/elasticsearch';
import '../spell-correction.css';
import { WTX_LOGO } from 'apps/buyer/assets';
import { CustomPagination } from 'apps/buyer/components';

const SearchPage = (props: any) => {
  const { params } = props;
  const { id } = params;
  const NewId = id?.replace(/%20/g, ' ') ?? '';
  const [loading, setLoading] = useState<boolean>(true);
  const [ProductListData, setProductListData] = useState<any>([]);
  const [initialLoad, setInitialLoad] = useState<boolean>(true);
  const [countryArray, setCountryArray] = useState<any>([]);
  const [countrySearch, SetCountrySearch] = useState('');
  const [expand, setExpand] = useState(true);
  const [searchValue, setSearchValue] = useState<any>(NewId);
  const [CountryData, setCountryData] = useState<any>('');
  const [minRating, setMinRating] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [resetClick, setResetClick] = useState<boolean>(true);
  const [listingType, setListingType] = useState<string>('all'); // "all", "future" or "current"
  const [productType, setProductType] = useState<string>('all'); // "all", "harvested" or "not-harvested"

  const [unitType, setUnitType] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<any>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [spellCorrection, setSpellCorrection] = useState<string | null>(null);
  const [showSpellCorrection, setShowSpellCorrection] = useState<boolean>(false);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [pageSize, setPageSize] = useState(12);
  const SearchUrl = `${ELASTIC_SEARCH_PRODUCT_URL}`;

  // Fetch Countries and States on component mount
  useEffect(() => {
    const requestOptions: any = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch(
      'https://countriesnow.space/api/v0.1/countries/states',
      requestOptions
    )
      .then((response) => response?.json())
      .then((result) => {
        const transformedData = result?.data.map((country: any) => ({
          name: country.name,
          countryCode: country.iso2, // Assuming `iso2` is the country code
          value: country.iso2.toLowerCase(),
        }));

        setCountryArray(transformedData);
        setCountryData(transformedData);
      })
      .catch((error) => console.log('error', error));
  }, []);

  // Filter country list based on search input
  useEffect(() => {
    if (countrySearch === '') {
      setCountryData(countryArray);
    } else {
      const filteredCountry = countryArray?.filter((product: any) => {
        const searchTerm = countrySearch.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(searchTerm);
        return matchesName;
      });
      setCountryData(filteredCountry);
    }
  }, [countrySearch, countryArray]);
  const handleCountryChange = (e: any) => {
    const value = e.target.id;
    setSelectedCountries((prev: any) =>
      prev.includes(value)
        ? prev.filter((country: any) => country !== value)
        : [...prev, value]
    );
  };
  const handleApplyFilters = () => {
    const filters = {
      minRating,
      minPrice,
      maxPrice,
      minOrder,
      unitType,
      countries: selectedCountries,
      listingType,
      productType,
    };

    fetchProducts(filters);
  };

  // Enhanced Product Search with Fuzzy Matching and Spell Correction
  const fetchProducts = async (filters?: any) => {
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
        countries: filters?.countries || selectedCountries,
        from: currentPage * pageSize,
        size: pageSize
      };

      const result = await searchProducts(searchValue, searchFilters);
      
      // Process products
      const list = result.products?.map((item: any) => {
      // const products = response.data.hits.hits.map((hit: any) => hit._source);
      //  setTotalHits(response?.data?.hits?.total?.value);
      // const list = products?.map((item: any) => {
        return {
          title: item?.name,
          price: `${item?.unitPrice}`,
          quantity: item?.minQuantity,
          unit: item?.unitType,
          discount: item?.discountedPrice,
          rating: item?.rating,
          country: item?.country,
          Id: item?.id,
          thumbnailImageSrc: item?.image || 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png',
          itemImageSrc: item?.images,
          isHarvest: item?.isFutureHarvest,
          type: item?.isFutureHarvest === false || item?.isFutureHarvest === null ? 'Current Listing' : 'Future Listing',
          status:
            item?.isFutureHarvest === false || item?.isFutureHarvest === null
              ? 'Harvested'
              : 'Not Harvested',
        };
      });

      setProductListData(list || []);
      setTotalResults(result.totalHits || 0);

      // Handle spell correction - show for every spell correction suggestion from API
      if (result.spellCorrection && 
          result.spellCorrection.toLowerCase() !== searchValue.toLowerCase()) {
        setSpellCorrection(result.spellCorrection);
        setShowSpellCorrection(true);
        
        // Log for debugging
        console.log('Spell correction detected:', {
          original: searchValue,
          suggestion: result.spellCorrection,
          suggestions: result.suggestions,
          totalHits: result.totalHits
        });
      } else {
        setSpellCorrection(null);
        setShowSpellCorrection(false);
      }

    } catch (error) {
      console.error('Error fetching products:', error);
      setProductListData([]);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const filters = {
        searchValue,
        minRating,
        minPrice,
        maxPrice,
        minOrder,
        countries: selectedCountries,
        listingType,
        productType
      };

      fetchProducts(filters);
    }, 100); // Adjust delay as needed

    return () => clearTimeout(timeoutId);
  }, [searchValue, resetClick, currentPage, minRating, minPrice, maxPrice, minOrder, selectedCountries, listingType, productType]);
   const handlePageChange = (selectedPage: any) => {
    setCurrentPage(selectedPage);
  };
  return (
    <div className="container-fluid ps-10 pe-10 mt-16">
      <div className="row mt-17 mt-md-3">
        {/* Filter Section */}
        <div className="col-md-3">
          <h3 className="mb-3 filter-title">Filters</h3>
          <h3 className="mb-2 filter-sub-title">Product Reviews</h3>
          <p className="filter-sub-title-1">
            Based on a 5-star rating <br />
            system
          </p>

          {['All', '1.0 & up', '2.0 & up', '3.0 & up', '4.0 & up', '5.0'].map(
            (label, idx) => {
              const value = idx === 0 ? '' : idx.toString();
              const id = `inlineRadio${idx + 1}`;
              return (
                <div key={id}>
                  <div className="form-check form-check-inline">
                    <input
                      className="form-check-input"
                      type="radio"
                      name="minRating"
                      id={id}
                      value={value}
                      checked={minRating === value}
                      onChange={(e) => setMinRating(e.target.value)}
                    />
                    <label className="form-check-label" htmlFor={id}>
                      {label}
                    </label>
                  </div>
                </div>
              );
            }
          )}

          {/* Listing Type */}
          <div className="mb-5">
            <h5 className="mt-4 filter-sub-title">Product Type</h5>
            <div className="row">
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="listingType"
                  id="allListing"
                  value="all"
                  checked={listingType === 'all'}
                  onChange={(e) => setListingType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="allListing">
                  All
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="listingType"
                  id="currentListing"
                  value="current"
                  checked={listingType === 'current'}
                  onChange={(e) => setListingType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="currentListing">
                  Current Listing
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="listingType"
                  id="futureListing"
                  value="future"
                  checked={listingType === 'future'}
                  onChange={(e) => setListingType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="futureListing">
                  Future Listing
                </label>
              </div>
            </div>
          </div>

          {/* Product Type */}
          <div className="mb-5">
            <h5 className="mt-4 filter-sub-title">Harvest Status</h5>
            <div className="row">
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="productType"
                  id="allHarvest"
                  value="all"
                  checked={productType === 'all'}
                  onChange={(e) => setProductType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="allHarvest">
                  All
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="productType"
                  id="harvested"
                  value="harvested"
                  checked={productType === 'harvested'}
                  onChange={(e) => setProductType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="harvested">
                  Harvested
                </label>
              </div>
              <div className="form-check form-check-inline">
                <input
                  className="form-check-input"
                  type="radio"
                  name="productType"
                  id="notHarvested"
                  value="not-harvested"
                  checked={productType === 'not-harvested'}
                  onChange={(e) => setProductType(e.target.value)}
                />
                <label className="form-check-label" htmlFor="notHarvested">
                  Not Harvested
                </label>
              </div>
            </div>
          </div>

          <h5 className="mt-4 filter-sub-title">Price</h5>
          <div className="container">
            <div className="row align-items-center">
              <div className="col-4 p-0">
                <input
                  type="text"
                  placeholder="Min"
                  id="min"
                  className="form-control custom-input"
                  name="min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>
              <span className="align-self-center text-center p-0 minus">-</span>
              <div className="col-4 p-0">
                <input
                  type="text"
                  placeholder="Max"
                  id="max"
                  className="form-control custom-input w-100"
                  name="max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="mb-5">
            <h5 className="mt-4 filter-sub-title">Min. Order</h5>
            <div className="container">
              <div className="row align-items-center">
                <div className="col-4 p-0">
                  <input
                    type="text"
                    id="minOrder"
                    className="form-control custom-input"
                    name="minOrder"
                    placeholder="quantity"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                  />
                </div>
                <div className="col-5 ps-1 pe-0 ms-2">
                  <select
                    className="form-select"
                    value={unitType}
                    onChange={(e) => setUnitType(e.target.value)}
                  >
                    <option value="" disabled>
                      Select
                    </option>
                    <option value="tons">Tons</option>
                    <option value="kilograms">Kilograms</option>
                    <option value="meters">Meters</option>
                    <option value="units">Units</option>
                    <option value="liters">Litres</option>
                     <option value="count">Count</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="d-flex justify-content-between">
              <div>
                <h3 className="filter-sub-title">Seller</h3>
                <h5 className="filter-sub-title-1">country/region</h5>
              </div>
              <div onClick={() => setExpand(!expand)}>
                <img
                  src={expand ? arrowUp.src : arrowDown.src}
                  alt="drpdown"
                  className="drop-icon"
                />
              </div>
            </div>
            {expand && (
              <div className="container">
                <div className="row">
                  <div className="col-11 ps-0">
                    <div className="mb-2">
                      <div className="search_bar mt-5">
                        <input
                          className="form-control rounded"
                          type="search"
                          placeholder="Search"
                          value={countrySearch}
                          onChange={(e) => SetCountrySearch(e.target.value)}
                        />
                        <div className="search_icon cursor-pointer">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#767676"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="feather feather-search"
                          >
                            <circle cx={11} cy={11} r={8} />
                            <line x1={21} y1={21} x2="16.65" y2="16.65" />
                          </svg>
                        </div>
                      </div>
                    </div>

                    <div className="parent-country-div">
                      {CountryData && CountryData.length > 0 ? (
                        CountryData?.map((country: any, index: number) => (
                          <div className="form-check custom-check" key={index}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={selectedCountries?.includes(
                                country?.name
                              )}
                              id={country?.name}
                              name={`${country?.name}`.toLowerCase()}
                              onChange={handleCountryChange}
                            />
                            <label
                              className="form-check-label"
                              htmlFor="flexCheckDefault"
                            >
                              <div className="d-flex align-items-center">
                                <ReactCountryFlag
                                  countryCode={country?.countryCode}
                                  svg
                                  style={{
                                    width: '1.6em',
                                    height: '1.6em',
                                  }}
                                />
                                <p className="checkbox-label1 mb-0 ms-3">
                                  {country?.name}
                                </p>
                              </div>
                            </label>
                          </div>
                        ))
                      ) : (
                        <NoDataFound type="Data" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="d-flex mb-6 mt-10">
            <button className="btn-filled" onClick={handleApplyFilters}>
              Apply
            </button>
            <button
              className="btn-contained ms-2"
              onClick={() => {
                setMinRating('');
                setMinPrice('');
                setMaxPrice('');
                setMinOrder('');
                setUnitType('');
                setSelectedCountries([]);
                setProductType('all');
                setListingType('all');
                setResetClick(!resetClick);
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Product Listing Section */}
        <div className="col-md-9">
          <div className="d-flex align-items-center w-100 mb-5">
            <div className="container p-0 m-0 max-width-none">
              <div className="row p-0 m-0 justify-content-end">
                <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                  {/* <form className="d-flex justify-content-end" role="search">
                    <input
                      className="form-control max-width-none"
                      type="search"
                      value={searchValue}
                      placeholder="Search"
                      aria-label="Search"
                      onChange={(e: any) => {
                        setSearchValue(e.target.value);
                      }}
                      onKeyDown={(e: any) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                        }
                      }}
                    />
                  </form> */}
                </div>
              </div>
            </div>
          </div>
          
          {/* Did You Mean Banner */}
          {showSpellCorrection && spellCorrection && (
            <div className="spell-correction-banner mb-4">
              <div className="alert alert-info d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center">
                  <i className="fa fa-lightbulb-o me-2"></i>
                  <span>
                    Showing products for '<strong>{searchValue}</strong>'. Search instead for '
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
                          productType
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
                              countries: filters?.countries || selectedCountries,
                              from: 0, // Reset to first page
                              size: pageSize
                            };

                            const result = await searchProducts(spellCorrection, searchFilters);
                            
                            // Process products
                            const list = result.products?.map((item: any) => {
                              return {
                                title: item?.name,
                                price: `${item?.unitPrice}`,
                                quantity: item?.minQuantity,
                                unit: item?.unitType,
                                discount: `${item?.discountedPrice}`,
                                rating: item?.rating,
                                country: item?.country,
                                Id: item?.id,
                                thumbnailImageSrc: item?.image || 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png',
                                itemImageSrc: item?.images,
                                isHarvest: item?.isFutureHarvest,
                                type: item?.isFutureHarvest === false || item?.isFutureHarvest === null ? 'Current Listing' : 'Future Listing',
                                status:
                                  item?.isFutureHarvest === false || item?.isFutureHarvest === null
                                    ? 'Harvested'
                                    : 'Not Harvested',
                              };
                            });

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
                      style={{color: '#0066cc', textDecoration: 'underline'}}
                    >
                      {spellCorrection}
                    </button>
                    ' 
                    {/* <i className="fa fa-arrow-right ms-1"></i> */}
                  </span>
                </div>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setShowSpellCorrection(false)}
                  style={{fontSize: '12px'}}
                >
                  ✕
                </button>
              </div>
            </div>
          )}
          
          {/* Search Results Header */}
          {!loading && !initialLoad && searchValue && (
            <div className="search-results-header mb-3">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h4 className="mb-1">Search Results</h4>
                  <p className="text-muted mb-0">
                    Found {totalResults} product{totalResults !== 1 ? 's' : ''} for "{searchValue}"
                  </p>
                </div>
                <div className="text-muted">
                  Page {currentPage + 1} of {Math.ceil(totalResults / pageSize)}
                </div>
              </div>
            </div>
          )}
          
          <Spinner show={loading}>
            {ProductListData && ProductListData?.length > 0 ? (
              <>
                <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3">
                  {ProductListData?.map((items: any, index: number) => (
                    <ProductCard3
                      key={index}
                      items={items}
                      unique={index}
                      countryArray={countryArray}
                    />
                  ))}
                  <br />
                </div>
                <div className="d-flex mt-4 justify-content-center align-items-center mb-4">
                  {/* <div className="d-flex gap-2 align-items-center">
                    <button
                      className={
                        currentPage === 0 ? 'disabled-btn' : 'custom-btn'
                      }
                      onClick={handlePreviousPage}
                      disabled={currentPage === 0}
                    >
                      Previous
                    </button>
                    <span>Page {currentPage + 1}</span>
                    <button
                      className="custom-btn"
                      onClick={handleNextPage}
                      disabled={ProductListData.length < pageSize}
                    >
                      Next
                    </button>
                  </div> */}
                      {ProductListData?.length !== 0 && (
                    <div className="mt-7">
                      <CustomPagination
                        totalItems={totalResults}
                        currentPage={currentPage}
                        pageSize={pageSize}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  )}
                </div>
              </>
            ) : !initialLoad && !loading ? (
              <div className="d-flex flex-column justify-content-center align-items-center h-25 py-5">
                <div className="text-center">
                  <i className="fa fa-search fa-3x text-muted mb-3" />
                  <h3 className="text-muted mb-2">No Products Found</h3>
                  <p className="text-muted mb-3">
                    {searchValue ? 
                      `We couldn't find any products matching "${searchValue}". Try adjusting your search terms or filters.` :
                      'Start by searching for products or adjusting your filters.'
                    }
                  </p>
                </div>
              </div>
            ) : null}
          </Spinner>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
