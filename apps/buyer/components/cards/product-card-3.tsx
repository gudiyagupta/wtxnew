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
        style={{ width: '160px', height: "160px", display: 'block', borderRadius: 10 }}
      />
    );
  };
  const CountryCode = props?.countryArray?.filter((item: any) => item?.name === props?.items?.country)
  console.log("CountryCode", CountryCode)

  const thumbnailTemplate = (item: any) => {
    return (
      <img
        src={item?.thumbnailImageSrc}
        alt={item?.alt}
        style={{ display: 'block', width: '160px', height: "160px" }}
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
              : ''}
          </p>

          <p
            onClick={() =>
              router.push(`/product/${props?.items?.Id}`)
            }
            className="card-1-label fw-bold fs-5 mb-4 mt-1"
          >
            {' '}
            pirce -{props?.items?.price ? props?.items?.price : '$0.03'}
            <br />
           Discount - {props?.items?.discount ? props?.items?.discount : '$0.03'}
          </p>
          <div
            onClick={() =>
              router.push(`/product/${props?.items?.Id}`)
            }
          >
            <small className="mb-0">
              Min. Order:{' '}
              {props?.items?.quantity ? props?.items?.quantity : '00'}{' '}
              {props?.items?.unit ? props?.items?.unit : ''}{' '}
            </small>
          </div>

          {/* <a
            type="button"
            onClick={() =>
              router.push(
                '/product/f914a625-ae31-4006-935c-bf6109e07ef6/seller-id'
              )
            }
            className="link-btn ms-0 link-card-search text-truncate mt-n1"
          >
            Garlico for Import and Export
          </a> */}

          <div
            className="d-flex mt-3"
            onClick={() =>
              router.push(`/product/${props?.items?.Id}`)
            }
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
