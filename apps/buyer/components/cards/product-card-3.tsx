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
        style={{
          width: '160px',
          height: '160px',
          display: 'block',
          borderRadius: 10,
        }}
      />
    );
  };
  const CountryCode = props?.countryArray?.filter(
    (item: any) => item?.name === props?.items?.country
  );
  console.log('CountryCode', CountryCode);

  const thumbnailTemplate = (item: any) => {
    return (
      <img
        src={item?.thumbnailImageSrc}
        alt={item?.alt}
        style={{ display: 'block', width: '160px', height: '160px' }}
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
            {props?.items?.title ? props?.items?.title : ''}
          </p>
          {props?.items?.discount ? (
            <p
              className="card-1-label"
              onClick={() => router.push(`/product/${props?.items?.Id}`)}
            >
              Price:{' '}
              <span className="text-strike-through">
                {props?.items?.price}
              </span>
              <span className="ms-2 fw-bold">{props?.items?.discount}</span>
            </p>
          ) : (
            <p
              className="card-1-label"
              onClick={() => router.push(`/product/${props?.items?.Id}`)}
            >
              {props?.items?.price
                ? `Price: ${props?.items?.price}`
                : 'Price: N/A'}
            </p>
          )}

          <div onClick={() => router.push(`/product/${props?.items?.Id}`)}>
            <small className="mb-0">
              Min. Order:{' '}
              {props?.items?.quantity ? props?.items?.quantity : '00'}{' '}
              {props?.items?.unit ? props?.items?.unit : ''}{' '}
            </small>
          </div>

          <div
            className="d-flex mt-3"
            onClick={() => router.push(`/product/${props?.items?.Id}`)}
          >
            <Star rating={props?.items?.rating} maxRating={5} />
            <ReactCountryFlag
              countryCode={CountryCode?.[0]?.countryCode}
              svg
              style={{
                width: '1.6em',
                height: '1.6em',
                marginLeft: 10,
              }}
            />
            <p className="ms-3">{CountryCode?.[0]?.countryCode}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard3;
