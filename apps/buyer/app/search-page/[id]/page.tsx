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
import { CustomPagination } from 'apps/buyer/components';

const SearchPage = (props: any) => {
  const { params } = props;
  const { id } = params;
  const NewId = id?.replace(/%20/g, ' ') ?? '';
  const [loading, setLoading] = useState<boolean>(false);
  const [ProductListData, setProductListData] = useState<any>([]);
  const [countryArray, setCountryArray] = useState<any>([]);
  const [countrySearch, SetCountrySearch] = useState('');
  const [expand, setExpand] = useState(true);
  const [searchValue, setSearchValue] = useState<any>(NewId);
  const [CountryData, setCountryData] = useState<any>('');
  const [minRating, setMinRating] = useState('');
   const [totalHits, setTotalHits] = useState<number>(0);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minOrder, setMinOrder] = useState('');
  const [resetClick, setResetClick] = useState<boolean>(true);
  const [unitType, setUnitType] = useState('');
  const [selectedCountries, setSelectedCountries] = useState<any>([]);
  const [currentPage, setCurrentPage] = useState(0);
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
    };

    fetchProducts(filters);
  };

  // Fetch Product List based on search value

  const token = Buffer.from(
    `${process.env.NEXT_PUBLIC_USER_NAME}:${process.env.NEXT_PUBLIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');
  const fetchProducts = async (filters?: any) => {
    setLoading(true);

    // const requestData =
    //   searchValue?.length > 0
    //     ?
    //     {
    //       query: {
    //         bool: {
    //           must: [
              
    //             searchValue.includes(" ")
    //               ? {
    //                 match_phrase: {
    //                   name: searchValue.toLowerCase(),
    //                 },
    //               }
    //               : {
    //                 wildcard: {
    //                   name: `*${searchValue.toLowerCase()}*`,
    //                 },
    //               },
    //             filters.minRating && {
    //               term: { averageRating: Number(filters.minRating) },
    //             },
    //             filters.minPrice && {
    //               range: {
    //                 discountedPrice: {
    //                   ...(filters.minPrice && { gte: filters.minPrice }), // Include minPrice if it exists
    //                   ...(filters.maxPrice && { lte: filters.maxPrice }),
    //                 },
    //               },
    //             },
    //             filters.minOrder && {
    //               range: {
    //                 minQuantity: {
    //                   gte: Number(filters.minOrder),
    //                 },
    //               },
    //             },
    //             filters.unitType && {
    //               term: { unitType: filters.unitType },
    //             },
    //             filters.countries.length > 0 && {
    //               terms: { country: filters.countries },
    //             },
    //           ].filter(Boolean),
    //         },
    //       },
    //       from: currentPage * pageSize, // Starting index for fetching results
    //       size: pageSize, //
    //     }
    //     : {
    //       query: {
    //         bool: {
    //           must: [
    //             filters.minRating && {
    //               term: { averageRating: Number(filters.minRating) },
    //             },
    //             filters.minPrice && {
    //               range: {
    //                 discountedPrice: {
    //                   ...(filters.minPrice && { gte: filters.minPrice }), // Include minPrice if it exists
    //                   ...(filters.maxPrice && { lte: filters.maxPrice }),
    //                 },
    //               },
    //             },
    //             filters.minOrder && {
    //               range: {
    //                 minQuantity: {
    //                   gte: Number(filters.minOrder),
    //                 },
    //               },
    //             },
    //             filters.unitType && {
    //               term: { unitType: filters.unitType },
    //             },
    //             filters.countries.length > 0 && {
    //               terms: { country: filters.countries },
    //             },
    //           ].filter(Boolean),
    //         },
    //       },
    //       from: currentPage * pageSize, // Starting index for fetching results
    //       size: pageSize, //
    //     };
    const requestData =
      searchValue?.length > 0
        ?
        {
          query: {
            bool: {
              must: [
                searchValue.includes(" ")
                  ? {
                    match_phrase: {
                      name: searchValue.toLowerCase(),
                    },
                  }
                  : {
                    wildcard: {
                      name: `*${searchValue.toLowerCase()}*`,
                    },
                  },
                filters.minRating && {
                  term: { averageRating: Number(filters.minRating) },
                },
                (filters.minPrice || filters.maxPrice) && {
                  bool: {
                    should: [
                      {
                        range: {
                          discountedPrice: {
                            ...(filters.minPrice && { gte: filters.minPrice }),
                            ...(filters.maxPrice && { lte: filters.maxPrice }),
                          },
                        },
                      },
                      {
                        range: {
                          
                         unitPrice
                           : {
                            ...(filters.minPrice && { gte: filters.minPrice }),
                            ...(filters.maxPrice && { lte: filters.maxPrice }),
                          },
                        },
                      },
                    ],
                    minimum_should_match: 1,
                  },
                },
                filters.minOrder && {
                  range: {
                    minQuantity: {
                      gte: Number(filters.minOrder),
                    },
                  },
                },
                 filters.unitType &&
    (filters.unitType.toLowerCase() === "liters" || filters.unitType.toLowerCase() === "litres"
      ? {
          bool: {
            should: [
              { term: { "unitType.keyword": "liters" } },
              { term: { "unitType.keyword": "litres" } },
            ],
            minimum_should_match: 1,
          },
        }
      : { term: { "unitType.keyword": filters.unitType } }),
                //   (filters.unitType )&&
                //   {
                //     "bool": {
                //         "should": [
                //             {
                //                 "term": {
                //                     "unitType.keyword": filters.unitType
                //                 }
                //             },
                //             {
                //                 "term": {
                //                     "unitType.keyword": filters.unitType
                //                 }
                //             }
                //         ],
                //         "minimum_should_match": 1
                //     }
                // },
              // filters.unitType && {
              //     term: { 'unitType.keyword': filters.unitType },
              //   },
                filters.countries.length > 0 && {
                  terms: { country: filters.countries },
                },
              ].filter(Boolean),
            },
          },
          from: currentPage * pageSize,
          size: pageSize,
        }
        : {
          query: {
            bool: {
              must: [
                filters.minRating && {
                  term: { averageRating: Number(filters.minRating) },
                },
                (filters.minPrice || filters.maxPrice) && {
                  bool: {
                    should: [
                      {
                        range: {
                          discountedPrice: {
                            ...(filters.minPrice && { gte: filters.minPrice }),
                            ...(filters.maxPrice && { lte: filters.maxPrice }),
                          },
                        },
                      },
                      {
                        range: {
                          price: {
                            ...(filters.minPrice && { gte: filters.minPrice }),
                            ...(filters.maxPrice && { lte: filters.maxPrice }),
                          },
                        },
                      },
                    ],
                    minimum_should_match: 1,
                  },
                },
                filters.minOrder && {
                  range: {
                    minQuantity: {
                      gte: Number(filters.minOrder),
                    },
                  },
                },
                 filters.unitType &&
    (filters.unitType.toLowerCase() === "liters" || filters.unitType.toLowerCase() === "litres"
      ? {
          bool: {
            should: [
              { term: { "unitType.keyword": "liters" } },
              { term: { "unitType.keyword": "litres" } },
            ],
            minimum_should_match: 1,
          },
        }
      : { term: { "unitType.keyword": filters.unitType } }),
                //   (filters.unitType )&&
                //   {
                //     "bool": {
                //         "should": [
                //             {
                //                 "term": {
                //                     "unitType.keyword": filters.unitType
                //                 }
                //             },
                //             {
                //                 "term": {
                //                     "unitType.keyword": filters.unitType
                //                 }
                //             }
                //         ],
                //         "minimum_should_match": 1
                //     }
                // },
                // filters.unitType && {
                //   term: { 'unitType.keyword': filters.unitType },
                // },
                filters.countries.length > 0 && {
                  terms: { country: filters.countries },
                },
              ].filter(Boolean),
            },
          },
          from: currentPage * pageSize,
          size: pageSize,
        };

    const config = {
      headers: {
        Authorization: `Basic ${token}`,
        'Content-Type': 'application/json',
      },
    };

    try {
      const response = await axios.post(SearchUrl, requestData, config);

      const products = response.data.hits.hits.map((hit: any) => hit._source);
       setTotalHits(response?.data?.hits?.total?.value);
      const list = products?.map((item: any) => {
        return {
          title: item?.name,
          price: `${item?.unitPrice}`,
          quantity: item?.minQuantity,
          unit: item?.unitType,
          discount: item?.discountedPrice,
          rating: item?.rating,
          country: item?.country,
          Id: item?.id,
          thumbnailImageSrc: item?.image,
          itemImageSrc: item?.images,
        };
      });

      setProductListData(list);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching products ', error);
      setLoading(false);
    } finally {
      setLoading(false);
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
      };

      fetchProducts(filters);
    }, 100); // Adjust delay as needed

    return () => clearTimeout(timeoutId);
  }, [searchValue, resetClick, currentPage]);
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

          {['All', '1.0 & up', '2.0 & up', '3.0 & up', '4.0 & up', '5.0'].map((label, idx) => {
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
          })}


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
                     <option value="count">Counts</option>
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
                  <form className="d-flex justify-content-end" role="search">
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
                  </form>
                </div>
              </div>
            </div>
          </div>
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
                        totalItems={totalHits}
                        currentPage={currentPage}
                        pageSize={pageSize}
                        onPageChange={handlePageChange}
                      />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="d-flex justify-content-center align-items-center h-25">
                <h3 className="m-0 text-muted py-4">
                  <i className="fa fa-warning me-2" />
                  No Product Available
                </h3>
              </div>
            )}
          </Spinner>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
