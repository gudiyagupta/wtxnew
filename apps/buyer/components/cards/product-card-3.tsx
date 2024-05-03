import React from 'react';
import ReactCountryFlag from 'react-country-flag';
import Star from '../star/star';
import { Galleria } from 'primereact/galleria';


const ProductCard3 = (props: any) => {
  const itemTemplate = (item: any) => {
    return (
      <img
        src={item?.itemImageSrc}
        alt={item?.alt}
        style={{ width: '100%', display: 'block', borderRadius: 10 }}
      />
    );
  };

  const thumbnailTemplate = (item: any) => {
    return (
      <img
        src={item?.thumbnailImageSrc}
        alt={item?.alt}
        style={{ display: 'block' }}
      />
    );
  };
  return (
    <div className="col" key={props?.unique}>
      <div className="card">
        <Galleria
          value={props?.ImageArray}
          className="card-product-img"
          circular
          showItemNavigators
          showIndicators
          showThumbnails={false}
          item={itemTemplate}
          thumbnail={thumbnailTemplate}
        />

        <div className="card-body">
          <p className="w-100 multiline-truncate text-left text-title-card">
            {props?.items?.title
              ? props?.items?.title
              : 'Fresh Chinese garlic wholesale export prefential price and fresh branded exports'}
          </p>

          <p className="card-1-label fw-bold fs-4 mb-4 mt-1">
            {' '}
            {props?.items?.price ? props?.items?.price : '$0.03'}
          </p>
          <div>
            <small className="mb-0">
              Min. Order:{' '}
              {props?.items?.quantity ? props?.items?.quantity : '50,000'}{' '}
              pieces
            </small>
          </div>

          <div>
            <small className="mb-0">
              {' '}
              {props?.items?.orders ? props?.items?.orders : 14} orders
            </small>
          </div>

          <a
            type="button"
            href="javascript:void(0)"
            className="link-btn ms-0 link-card-search text-truncate"
          >
            Garlico for Import and Export
          </a>

          <div className="d-flex">
            <Star rating={3} maxRating={5} />
            <ReactCountryFlag
              countryCode="CN"
              svg
              style={{
                width: '1.6em',
                height: '1.6em',
                marginLeft: 10,
              }}
            />
            <p className="ms-3">CN</p>
          </div>

          <button className="ok-button-rounded bg-white cursor-pointer text-dark">
            Chat now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard3;
