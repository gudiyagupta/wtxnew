/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState, useCallback, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import ReactCountryFlag from 'react-country-flag';
import { Galleria } from 'primereact/galleria';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PRODUCT_VIEWED } from 'apps/buyer/constants/mix_panel_constant';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { formatUnit } from '@wtx/helper';
import verifiedFarmBadge from '../../assets/verified_farm_badge.svg';
import verifiedSellerBadge from '../../assets/verified_seller_badge.svg';
import WTXLogo from '../../assets/blackLogo.png';


const ProductCard3 = (props: any) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { convertPrice } = useConvertedPrice();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const imageWrapperRef = useRef<HTMLDivElement>(null);
  const isPriority = props?.isPriority ?? false;

  // --- Logic for Images ---
  const rawImages = props?.items?.itemImageSrc?.map((item: any) => item?.url) || [];
  if (props?.items?.thumbnailImageSrc) {
    rawImages.push(props?.items?.thumbnailImageSrc);
  }
  const images = rawImages.length > 0 ? rawImages : [props?.items?.thumbnailImageSrc];

  // --- Logic for Country Flag ---
  const CountryCode = props?.countryArray?.filter(
    (item: any) => item?.name === props?.items?.country
  );

  // --- Parallax mouse handlers ---
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
    cardRef.current.style.setProperty('--px', `${x}px`);
    cardRef.current.style.setProperty('--py', `${y}px`);
  };

  const handleMouseLeave = () => {
    cardRef.current?.style.setProperty('--px', '0px');
    cardRef.current?.style.setProperty('--py', '0px');
  };

  // --- Navigation Handler ---
  const handleNavigate = () => {
    trackMixpanelEvent(BUYER_PRODUCT_VIEWED, {
      product_id: props?.items?.Id,
    });

    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      imageWrapperRef.current
    ) {
      (imageWrapperRef.current.style as any).viewTransitionName = 'product-hero';
      (document as any).startViewTransition(() => {
        router.push(`/product/${props?.items?.Id}`);
      });
    } else {
      router.push(`/product/${props?.items?.Id}`);
    }
  };

  const onItemChange = (event: any) => {
    setCurrentIndex(event.index);
  };

  const hasDiscount =
    props?.items?.discount !== null &&
    props?.items?.discount !== undefined &&
    Number(props?.items?.discount) > 0;

  const ratingLabel =
    props?.items?.rating || props?.items?.rating === 0
      ? Number(props?.items?.rating).toFixed(1)
      : null;

  // --- Badge Logic (Farm has priority) ---
  const showFarmBadge = props?.items?.wtxApprovedFarm === true;
  const showSellerBadge = props?.items?.wtxApprovedSeller === true && !showFarmBadge;

  // --- Item Template for Galleria ---
  const itemTemplate = useCallback((item: any) => {
    return (
      <div
        ref={imageWrapperRef}
        className="product-card3__image-wrapper"
        onClick={handleNavigate}
        style={{ cursor: 'pointer' }}
      >
        {item ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item}
          alt={props?.items?.title ? `${props?.items?.title} image` : 'Product image'}
          className="product-card3__image"
          style={{ objectFit: 'cover', width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 }}
          loading={isPriority ? 'eager' : 'lazy'}
          fetchPriority={isPriority ? 'high' : 'auto'}
        />
        ):(
          <Image src={WTXLogo.src} alt="Logo" fill sizes="80px" style={{ objectFit: 'contain' }} />
        )}

        {showFarmBadge && (
          <div className="product-card3__verified-badge" style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2 }}>
            <Image
              src={verifiedFarmBadge}
              alt="Verified Farm"
              width={32}
              height={32}
              style={{ height: '32px', width: 'auto' }}
            />
          </div>
        )}
        {showSellerBadge && (
          <div className="product-card3__verified-badge" style={{ position: 'absolute', top: '12px', left: '12px', zIndex: 2 }}>
            <Image
              src={verifiedSellerBadge}
              alt="Verified Seller"
              width={32}
              height={32}
              style={{ height: '32px', width: 'auto' }}
            />
          </div>
        )}
        {ratingLabel && (
          <div className="product-card3__rating-chip">
            <i className="bi bi-star-fill me-1" />
            <span>{ratingLabel}</span>
          </div>
        )}
      </div>
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props?.items?.title, showFarmBadge, showSellerBadge, ratingLabel]);

  return (
    <div
      ref={cardRef}
      key={props?.unique}
      className="product-card3 card h-100"
      style={{ border: "1px solid #DFDFDF", padding: "0px", borderRadius: "20px", overflow: "hidden" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Galleria Section (Image is now clickable via itemTemplate) */}
      <Galleria
        value={images}
        className="product-card3__galleria "
        circular
        showItemNavigators={images.length > 1}
        showIndicators={images.length > 1}
        showThumbnails={false}
        item={itemTemplate}
        showItemNavigatorsOnHover
        onItemChange={onItemChange}
        activeIndex={currentIndex}
      />

      {/* Content Section */}
      <div className="product-card3__content" onClick={handleNavigate} style={{ cursor: 'pointer' }}>
        <h5 className="product-card3__title">
          {props?.items?.title ? props?.items?.title : ''}
        </h5>

        {([props?.items?.type, props?.items?.status].filter(Boolean).length > 0) && (
          <p className="product-card3__subtitle">
            {[props?.items?.type, props?.items?.status].filter(Boolean).join(', ')}
          </p>
        )}

        <div className="product-card3__divider" />

        <div className="product-card3__footer">
          <div className="product-card3__pricing">
            <p className="product-card3__price-row" style={{margin:"0px"}}>
              <span className="product-card3__price">
                {convertPrice(
                  hasDiscount ? props?.items?.discount ?? props?.items?.price : props?.items?.price
                )}
              </span>
              {hasDiscount && (
                <span className="product-card3__old-price no-translate">
                  {convertPrice(props?.items?.price)}
                </span>
              )}
              {props?.items?.unit && (
                <span className="product-card3__unit no-translate">Per-{formatUnit(props?.items?.unit)}</span>
              )}
            </p>
            <p className="product-card3__min-order" style={{margin:"0px"}}>
              Min order- {props?.items?.quantity ? props?.items?.quantity : '0'}{' '}
              {props?.items?.unit ? formatUnit(props?.items?.unit) : ''}
            </p>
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
  );
};

export default ProductCard3;
