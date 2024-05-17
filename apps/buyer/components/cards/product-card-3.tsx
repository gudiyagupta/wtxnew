import React from 'react';
import ReactCountryFlag from 'react-country-flag';
import Star from '../star/star';
import { Galleria } from 'primereact/galleria';
import { useRouter } from 'next/navigation';

const ProductCard3 = (props: any) => {
  const router = useRouter();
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
    <div className="col cursor-pointer" key={props?.unique}>
      <div className="card">
        <Galleria
          value={props?.ImageArray}
          className="card-product-img p-0"
          circular
          showItemNavigators
          showIndicators
          showThumbnails={false}
          item={itemTemplate}
          thumbnail={thumbnailTemplate}
          showItemNavigatorsOnHover
        />

        <div className="card-body mt-2">
          <p
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6')
            }
            className="w-100 multiline-truncate text-left text-title-card"
          >
            {props?.items?.title
              ? props?.items?.title
              : 'Fresh Chinese garlic wholesale export prefential price and fresh branded exports'}
          </p>

          <p
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6')
            }
            className="card-1-label fw-bold fs-4 mb-4 mt-1"
          >
            {' '}
            {props?.items?.price ? props?.items?.price : '$0.03'}
          </p>
          <div
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6')
            }
          >
            <small className="mb-0">
              Min. Order:{' '}
              {props?.items?.quantity ? props?.items?.quantity : '50,000'}{' '}
              pieces
            </small>
          </div>

          {/* <div
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6')
            }
          >
            <small className="mb-0">
              {' '}
              {props?.items?.orders ? props?.items?.orders : 14} orders
            </small>
          </div> */}

          <a
            type="button"
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6/seller-id')
            }
            className="link-btn ms-0 link-card-search text-truncate mt-n1"
          >
            Garlico for Import and Export
          </a>

          <div
            className="d-flex mt-n3"
            onClick={() =>
              router.push('/product/f914a625-ae31-4006-935c-bf6109e07ef6')
            }
          >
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

          {/* <button
            onClick={() => {
              router.push('/app/message');
            }}
            className="ok-button-rounded bg-white cursor-pointer text-dark"
          >
            Chat now
          </button> */}
        </div>
      </div>
    </div>
  );
};

export default ProductCard3;
