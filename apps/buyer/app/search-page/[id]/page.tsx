'use client';
import React, { useCallback, useEffect, useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import 'primeicons/primeicons.css';
import arrowDown from '../../../assets/arrow-down.png';
import arrowUp from '../../../assets/arrow-up.png';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import ProductCard3 from '../../../components/cards/product-card-3';
import { useLazyQuery } from '@apollo/client';
import { SEARCH_PRODUCT_LIST_DATA } from 'apps/buyer/graphql/queries';
import toast from 'react-hot-toast';
import { Spinner } from '@wtx/shared/ui';

const SearchPage = (props: any) => {
  const { params } = props;
  const { id } = params;
  const NewId = id?.replace(/%20/g, ' ');
  const [loading, setLoading] = useState<boolean>(false);
  const [ProductListData, setProductListData] = useState<any>([]);
  const [min, setMin] = useState<any>('');
  const [max, setMax] = useState<any>('');
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [countryArray,setCountryArray]=useState<any>([])
  const [quantity, setQuantity] = useState<any>('');
  const [countrySearch, SetCountrySearch] = useState('');
  const [resetClick, setresetClick] = useState<boolean>(true);
  const [unit, setUnit] = useState<any>('tons');
  const [ListProducts] = useLazyQuery(SEARCH_PRODUCT_LIST_DATA);
  const [expand, setExpand] = useState(true);
  const [searchValue, setSearchValue] = useState<any>(NewId);
  const [CountryData, setCountryData] = useState<any>('');
  const [filterValue, setFilterValue] = useState<any>({
    search: searchValue,
    minRating: undefined,
    minOrder: undefined,
    minMax: undefined,
    sellerCountry: [],
  });
  useEffect(() => {

    // Get list of countries and states logic start here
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
          countryCode: country.iso2,  // Assuming `iso2` is the country code
          value: country.iso2.toLowerCase(),
        }));
        setCountryArray(transformedData)
        setCountryData(transformedData)
        console.log("result?.data",transformedData)
        // setCountriesAndStates(result?.data);
      })
      .catch((error) => console.log('error', error));
    // Get list of countries and states logic end here
  }, []);
  const getProductList = async (isLoadMore: any = false) => {
    setLoading(true);
    try {
      const { data } = await ListProducts({
        variables: {
          input: { ...filterValue, lastKey: isLoadMore ? lastKey : null },
          // input: filterValue,
        },
      });

      if (data?.listProducts?.success) {
        const list = data?.listProducts?.items?.map((item: any) => {
          return {
            title: item?.name,
            price: `$ ${item?.unitPrice}`,
            quantity: item?.minQuantity,
            unit: item?.unitType,
            discount: `$ ${item?.discountedPrice}`,
            rating: item?.rating,
            country: item?.country,
            Id: item?.id,
            thumbnailImageSrc: item?.image,
            itemImageSrc: item?.images,
          };
        });
        setProductListData((prevData: any) =>
          isLoadMore ? [...prevData, ...list] : list
        );
        setLastKey(data?.listProducts?.lastKey || null);
        // setProductListData(list);

        setLoading(false);
      } else {
        // toast.error(data?.ListProducts?.message);
        setLoading(false);
      }
    } catch (err: any) {
      console.log(err);
      // toast.error(err.message);
      setLoading(false);
    }
  };
  const handleScroll = useCallback(() => {
    const { scrollTop, scrollHeight, clientHeight } = document.documentElement;

    // Check if the user has scrolled to the bottom (or near the bottom)
    if (scrollTop + clientHeight >= scrollHeight - 10 && lastKey && !loading) {
      console.log('Reached bottom, loading more items...');
      getProductList(true); // Load more products if lastKey exists
    }
  }, [loading, lastKey]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  useEffect(() => {
    getProductList();
  }, [searchValue, resetClick]);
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
  }, [countrySearch]);
  console.log("filterValue",filterValue)
  return (
    <div className="container-fluid ps-10 pe-10">
      <div className="row mt-3">
        <div className="col-md-3">
          <h3 className="mb-3 filter-title">Filters</h3>
          <h3 className="mb-2 filter-sub-title">Product Reviews</h3>
          <p className="filter-sub-title-1">
            Based on a 5-star rating <br />
            system
          </p>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 0,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                All
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 1,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                1.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 2,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                2.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 3,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                3.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 4,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                4.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input
                className="form-check-input"
                type="radio"
                name="minRating"
                id="inlineRadio1"
                value="Yes"
                onChange={(e: any) => {
                  setFilterValue({
                    ...filterValue,
                    minRating: 5,
                  });
                }}
              />
              <label className="form-check-label" htmlFor="customRadio">
                5.0
              </label>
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
                  value={min}
                  onChange={(e) => {
                    const value = e.target.value;
                    const minimum = value === "" ? undefined : Number(value);
                    setFilterValue({
                      ...filterValue,
                      minMax: {
                        max: max?Number(max):undefined,
                        min: minimum,
                      },
                    });
                    setMin(value);
                  }}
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
                  value={max}
                  onChange={(e) => {
                    const value = e.target.value;
                    const maximum = value === "" ? undefined : Number(value);
                    // const maximum = Number(e.target.value);
                    setFilterValue({
                      ...filterValue,
                      minMax: {
                        max: maximum,
                        min: min?Number(min):undefined,
                      },
                    });
                    setMax(value);
                  }}
                />
              </div>

              {/* <div className="col-3 ps-1 ms-1">
                <button className="btn-filled">OK</button>
              </div> */}
            </div>
          </div>

          <div className="mb-5">
            <h5 className="mt-4 filter-sub-title">Min. Order</h5>
            <div className="container">
              <div className="row align-items-center">
                <div className="col-4 p-0">
                  <input
                    type="number"
                    id="minOrder"
                    className="form-control custom-input"
                    name="minOrder"
                    value={quantity}
                    placeholder="quantity"
                    onChange={(e) => {
                      const value = e.target.value;
                      const quantity = value === "" ? undefined : Number(value);
                      setFilterValue({
                        ...filterValue,
                        minOrder: {
                          minQuantity: quantity,
                          unitType: unit,
                        },
                      });
                      setQuantity(value);
                    }}
                  />
                </div>
                <div className="col-5 ps-1 pe-0 ms-2">
                  <select
                    className="form-select "
                    value={unit}
                    onChange={(e) => {
                      const unitdata = e.target.value;
                      setFilterValue({
                        ...filterValue,
                        minOrder: {
                          minQuantity: quantity,
                          unitType: unitdata,
                        },
                      });
                      setUnit(unitdata);
                    }}
                  >
                    <option value="tons">Tons</option>
                    <option value="kilograms">Kilogram</option>
                    <option value="meters">Meters</option>
                    <option value="units">Units</option>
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
                      {CountryData &&
                        CountryData?.map((country: any, index: number) => (
                          <div className="form-check custom-check" key={index}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={filterValue?.sellerCountry?.includes(
                                country?.name
                              )}
                              id={country?.value}
                              name={`${country?.name}`.toLowerCase()}
                              onChange={(e) => {
                                const isChecked = e.target.checked;
                                const countryName = country?.name;
                                // setIsChecked(e.target.checked)

                                // Create a new array with the updated values
                                const updatedSellerCountry = isChecked
                                  ? [...filterValue?.sellerCountry, countryName]
                                  : filterValue?.sellerCountry?.filter(
                                      (name: string) => name !== countryName
                                    );

                                // Update the state with the new array
                                setFilterValue({
                                  ...filterValue,
                                  sellerCountry: updatedSellerCountry,
                                });
                              }}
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
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="d-flex mb-6 mt-10">
            <button
              className="btn-filled"
              onClick={() => {
                getProductList(false);
                // setLastKey(null);
              }}
            >
              Apply
            </button>
            <button
              className="btn-contained ms-2"
              onClick={() => {
                setFilterValue({
                  search: searchValue,
                  minRating: undefined,
                  minOrder: undefined,
                  minMax: undefined,
                  sellerCountry: [],
                });
                setQuantity('');
                setMax('');
                setMin('');
                setUnit('tons');
                SetCountrySearch('');
                setLastKey(null);
                setresetClick(!resetClick);
              }}
            >
              Reset
            </button>
          </div>
        </div>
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
                        setFilterValue({
                          ...filterValue,
                          search: e.target.value,
                        });
                        localStorage.setItem('searchValue', e.target.value);
                        setSearchValue(e.target.value);
                        setLastKey(null);
                      }}
                      onKeyDown={(e) => {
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
              <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3">
                {ProductListData?.map((items: any, index: number) => (
                  <ProductCard3
                    key={index}
                    items={items}
                    unique={index}
                    // ImageArray={ImageArrayData}
                    countryArray={countryArray}
                  />
                ))}
              </div>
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
