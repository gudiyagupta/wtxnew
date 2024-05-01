'use client';
import React, { useState } from 'react';
import SearchProduct from 'apps/buyer/components/search-producet/search-product-variant';
import ReactCountryFlag from 'react-country-flag';
import 'primeicons/primeicons.css';
import arrowDown from '../../../assets/arrow-down.png';
import arrowUp from '../../../assets/arrow-up.png';
import 'primeflex/primeflex.css';
import 'primereact/resources/primereact.css';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import ProductCard3 from '../../../components/cards/product-card-3';

const SearchPage = (props: any) => {
  const { params } = props;
  const [expand, setExpand] = useState(true);
  const [value, setValue] = useState(params?.id);
  const ImageArray = [
    {
      itemImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria1.jpg',
      thumbnailImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria1s.jpg',
      alt: 'Description for Image 1',
      title: 'Title 1',
    },
    {
      itemImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria2.jpg',
      thumbnailImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria2s.jpg',
      alt: 'Description for Image 2',
      title: 'Title 2',
    },
    {
      itemImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria3.jpg',
      thumbnailImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria3s.jpg',
      alt: 'Description for Image 3',
      title: 'Title 3',
    },
    {
      itemImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria4.jpg',
      thumbnailImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria4s.jpg',
      alt: 'Description for Image 4',
      title: 'Title 4',
    },
    {
      itemImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria5.jpg',
      thumbnailImageSrc:
        'https://primefaces.org/cdn/primereact/images/galleria/galleria5s.jpg',
      alt: 'Description for Image 5',
      title: 'Title 5',
    },
  ];

  const countryArray = [
    { name: 'Austrailia', countryCode: 'AU', value: 'au' },
    { name: 'Austria', countryCode: 'AT', value: 'at' },
    { name: 'Bangladesh', countryCode: 'BD', value: 'bd' },
    { name: 'Belarus', countryCode: 'BY', value: 'by' },
    { name: 'Belgium', countryCode: 'BE', value: 'be' },
    { name: 'Brazil', countryCode: 'BR', value: 'br' },
    { name: 'Bulgaria', countryCode: 'BG', value: 'bg' },
    { name: 'Canada', countryCode: 'CA', value: 'ca' },
    { name: 'China', countryCode: 'CN', value: 'cn' },
    { name: 'Columbia', countryCode: 'CO', value: 'co' },
    { name: 'Denmark', countryCode: 'DK', value: 'dk' },
    { name: 'Egypt', countryCode: 'EG', value: 'eg' },
    { name: 'India', countryCode: 'IN', value: 'in' },
  ];

  const CardData = [
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
    {
      title:
        'Fresh Chinese garlic wholesale export prefential price and fresh branded exports',
      price: '$0.03',
      quantity: '10,000',
      orders: 15,
    },
  ];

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
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                All
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                1.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                2.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                3.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                4.0 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
              <label className="form-check-label" htmlFor="customRadio">
                4.5 & up
              </label>
            </div>
          </div>

          <div>
            <div className="form-check form-check-inline">
              <input className="form-check-input" type="radio" name="all" />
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
                  id="applicant_email_address"
                  className="form-control custom-input"
                  name="applicant_email_address"
                  placeholder="Min"
                />
              </div>
              <span className="align-self-center text-center p-0 minus">-</span>
              <div className="col-4 p-0">
                <input
                  type="text"
                  placeholder="Max"
                  id="applicant_email_address"
                  className="form-control custom-input w-100"
                  name="applicant_email_address"
                />
              </div>

              <div className="col-3 ps-1 ms-1">
                <button className="btn-filled">OK</button>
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
                    placeholder=""
                  />
                </div>
                <div className="col-4 ps-1 pe-0 ms-2">
                  <select className="form-select">
                    <option selected>Unit</option>
                    <option value="kg">KG</option>
                    <option value="tons">Tons</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>

                <div className="col-3 ps-1 ms-2">
                  <button className="btn-filled">OK</button>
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
                      <SearchProduct />
                    </div>

                    <div className="parent-country-div">
                      {countryArray?.map((country: any, index: number) => (
                        <div className="form-check custom-check" key={index}>
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={country?.value}
                            name={`${country?.name}`.toLowerCase()}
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

          {/* <div className="mt-3 mb-4">
            <h3>Seller Type</h3>

            <div>
              <div className="form-check form-check-inline">
                <input className="form-check-input" type="radio" name="all" />
                <label className="form-check-label" htmlFor="customRadio">
                  All
                </label>
              </div>
            </div>

            <div>
              <div className="form-check form-check-inline">
                <input className="form-check-input" type="radio" name="all" />
                <label className="form-check-label" htmlFor="customRadio">
                  Verified Only
                </label>
              </div>
            </div>
          </div> */}

          <div className="d-flex mb-6 mt-10">
            <button className="btn-filled">Apply</button>
            <button className="btn-contained ms-2">Reset</button>
          </div>
        </div>
        <div className="col-md-9">
          <div className="d-flex align-items-center w-100 mb-5">
            <div className="container p-0 m-0 max-width-none">
              <div className="row p-0 m-0 justify-content-end">
                <div className="col-lg-4 col-md-6 col-12 p-0 mt-5 mt-md-0">
                  <form
                    className="d-flex justify-content-end"
                    role="search"
                    // onSubmit={handleFormSubmit}
                  >
                    <input
                      className="form-control max-width-none"
                      type="search"
                      value={value}
                      placeholder="Search"
                      aria-label="Search"
                      onChange={(e: any) => {
                        setValue(e.target.value);
                      }}
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3">
            {CardData?.map((items: any, index: number) => (
              <ProductCard3
                key={index}
                items={items}
                unique={index}
                ImageArray={ImageArray}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
