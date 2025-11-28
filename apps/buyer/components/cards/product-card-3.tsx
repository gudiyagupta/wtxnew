import React, { useEffect, useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import Star from '../star/star';
import { Galleria } from 'primereact/galleria';
import { useRouter } from 'next/navigation';
import mixpanel from 'mixpanel-browser';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_VIEWED } from 'apps/buyer/constants/mix_panel_constant';
import items from 'apps/buyer/data/admin_menu';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

const ProductCard3 = (props: any) => {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [galleryImages, setGalleryImages] = useState([]);
  const { convertPrice } = useConvertedPrice();
  const ImgArray = props?.items?.itemImageSrc?.map((item: any) => {
    return item?.url;
  });
  if (props?.items?.thumbnailImageSrc) {
    ImgArray?.push(props?.items?.thumbnailImageSrc);
  }

  const images =
    ImgArray?.length > 0 ? ImgArray : [props?.items?.thumbnailImageSrc];
  const onItemChange = (event: any) => {
    setCurrentIndex(event.index);
  };
  const CountryCode = props?.countryArray?.filter(
    (item: any) => item?.name === props?.items?.country
  );

  const thumbnailTemplate = (item: any) => {
    return (
      <img
        src={item}
        alt="thumbnail"
        className='object-fit-contain'
        style={{ display: 'block', width: '160px', height: '160px' }}
      />
    );
  };
  // useEffect(() => {

  //     setGalleryImages(images);

  // }, [images]);
  console.log("discount",props?.items?.discount)
  return (
    <div className="col cursor-pointer" key={props?.unique}>
      <div className="card" style={{ height: '380px' }}>
        <Galleria
          value={images}
          className="card-product-img p-0"
          circular
          showItemNavigators
          showIndicators
          showThumbnails={false}
          item={thumbnailTemplate}
          showItemNavigatorsOnHover
          onItemChange={onItemChange}
          activeIndex={currentIndex}
        />

        <div
          className="card-body mt-2"
          onClick={(e) => {
            e.preventDefault();
            trackMixpanelEvent(BUYER_PRODUCT_VIEWED, {
              product_id: props?.items?.Id,
            });
            // Mixpanel tracking

            // Navigate to the product page
            window.location.href = `/product/${props?.items?.Id}`;
          }}
        >
          <p
            onClick={() => router.push(`/product/${props?.items?.Id}`)}
            className="w-100 multiline-truncate text-left text-title-card"
          >
            {props?.items?.title ? props?.items?.title : ''}
          </p>
          <p
            className="card-1-label"
            onClick={() => router.push(`/product/${props?.items?.Id}`)}
          >
            Type:{' '}
            <span>{props?.items?.type}</span>
          </p>
          {(props?.items?.isHarvest || props?.items?.status) && (
            <p
              className="card-1-label"
              onClick={() => router.push(`/product/${props?.items?.Id}`)}
            >
              Product Status:{' '}
              <span >
                {props?.items?.status}
              </span>
            </p>
          )}
          {props?.items?.discount >0? (
       
            <p
              className="card-1-label"
              onClick={() => router.push(`/product/${props?.items?.Id}`)}
            >
              Price:{' '}
              <span className="text-strike-through">
                {convertPrice(props?.items?.price)}
              </span>
              <span className="ms-2 fw-bold">{convertPrice(props?.items?.discount)}</span>
            </p>
          ) : (
            <p
              className="card-1-label"
              onClick={() => router.push(`/product/${props?.items?.Id}`)}
            >
              {props?.items?.price
                ? `Price: ${convertPrice(props?.items?.price)}`
                : 'Price: N/A'}
            </p>
          )}

          <div onClick={() => router.push(`/product/${props?.items?.Id}`)}>
            <small className="mb-0">
              Min. Order:{' '}
              {props?.items?.quantity ? props?.items?.quantity : '0'}{' '}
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
