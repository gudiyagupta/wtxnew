import React, { useState } from 'react';
import ReactCountryFlag from 'react-country-flag';
import { Galleria } from 'primereact/galleria';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_VIEWED } from 'apps/buyer/constants/mix_panel_constant';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

const ProductCard3 = (props: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);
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

  const handleNavigate = () => {
    trackMixpanelEvent(BUYER_PRODUCT_VIEWED, {
      product_id: props?.items?.Id,
    });
    window.location.href = `/product/${props?.items?.Id}`;
  };

  const hasDiscount =
    props?.items?.discount !== null &&
    props?.items?.discount !== undefined &&
    Number(props?.items?.discount) > 0;

  const ratingLabel =
    props?.items?.rating || props?.items?.rating === 0
      ? Number(props?.items?.rating).toFixed(1)
      : null;

  const itemTemplate = (item: any) => {
    return (
      <div className="product-card3__image-wrapper">
        <img
          src={item}
          alt={props?.items?.title ? `${props?.items?.title} image` : 'Product image'}
          className="product-card3__image"
        />
        {ratingLabel && (
          <div className="product-card3__rating-chip">
            <i className="bi bi-star-fill me-1" />
            <span>{ratingLabel}</span>
          </div>
        )}
      </div>
    );
  };
  return (
    <div className="col cursor-pointer" key={props?.unique}>
      <div className="product-card3 card h-100">
        <Galleria
          value={images}
          className="product-card3__galleria"
          circular
          showItemNavigators={images.length > 1}
          showIndicators={images.length > 1}
          showThumbnails={false}
          item={itemTemplate}
          showItemNavigatorsOnHover
          onItemChange={onItemChange}
          activeIndex={currentIndex}
        />

        <div className="product-card3__content" onClick={handleNavigate}>
          <p className="product-card3__title">
            {props?.items?.title ? props?.items?.title : ''}
          </p>
          {([props?.items?.type, props?.items?.status].filter(Boolean).length > 0) && (
            <p className="product-card3__subtitle">
              {[props?.items?.type, props?.items?.status].filter(Boolean).join(', ')}
            </p>
          )}

          <div className="product-card3__divider" />

          <div className="product-card3__footer">
            <div className="product-card3__pricing">
              <div className="product-card3__price-row">
                <span className="product-card3__price">
                  {convertPrice(
                    hasDiscount ? props?.items?.discount ?? props?.items?.price : props?.items?.price
                  )}
                </span>
                {hasDiscount && (
                  <span className="product-card3__old-price">
                    {convertPrice(props?.items?.price)}
                  </span>
                )}
                {props?.items?.unit && (
                  <span className="product-card3__unit">Per {props?.items?.unit}</span>
                )}
              </div>
              <div className="product-card3__min-order">
                Min order- {props?.items?.quantity ? props?.items?.quantity : '0'}{' '}
                {props?.items?.unit ? props?.items?.unit : ''}
              </div>
            </div>
            {CountryCode?.[0]?.countryCode && (
              <div className="product-card3__flag">
                <ReactCountryFlag
                  countryCode={CountryCode?.[0]?.countryCode}
                  svg
                  aria-label={props?.items?.country ?? 'Country flag'}
                  className="product-card3__flag-icon"
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard3;
