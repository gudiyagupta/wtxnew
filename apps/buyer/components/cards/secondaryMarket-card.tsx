import React from 'react';
import './secondaryMarket-card.css';
import { NFTCard } from '../nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import { BUYER_SECONDARY_ORDER_VIEWDETAIL } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { formatUnit } from '@wtx/helper';
import { NO_PROFILE_IMAGE } from '../../assets';
import { SecondaryMarketItem } from '../secondary-market/types';

interface SecondaryMarketCardProps {
  item: SecondaryMarketItem;
  endTime?: string | null;
  startTime?: string | null;
  nftCardSize?: string;
  cardVariant?: 'default' | 'livestock-in-transit';
}

export const SecondaryMarketCard = (props: SecondaryMarketCardProps) => {
  const { item, endTime, startTime, nftCardSize, cardVariant = 'default' } = props;
  const isDummyCard = !!item?.isDummy;
  const isLivestockInTransitCard = cardVariant === 'livestock-in-transit';
  const badgeLabel = isLivestockInTransitCard
    ? 'IN TRANSIT'
    : item?.statusLabel || (item?.orderType === 'AUCTION' ? 'AUCTION' : 'Fixed Price');
  const isStatusBadge = isLivestockInTransitCard || Boolean(item?.statusLabel);

  const { days, hours, minutes, seconds } = useCountdownTimer(
    endTime ?? "",
    startTime ?? "",
    item?.orderType ??""
  );
  const { convertPrice } = useConvertedPrice();
  const formatLocation = () => {
    if (item?.locationLabel) return item.locationLabel;

    const sources = [
      item?.poDetails?.pickupAddress,
      item?.poDetails?.farmData?.location,
      item?.buyerDetails?.address,
      item?.poDetails?.buyer?.address,
    ];

    for (const source of sources) {
      if (!source) continue;
      const parts = [source.city, source.state, source.country].filter(Boolean);
      if (parts.length > 0) return parts.join(', ');
    }

    return 'N/A';
  };

  const formatEta = () => {
    if (item?.etaLabel) return item.etaLabel;

    const expectedDate = item?.poDetails?.expectedDeliveryDate;
    if (expectedDate) {
      const now = new Date();
      const etaDate = new Date(expectedDate);
      if (!Number.isNaN(etaDate.getTime())) {
        const dayDiff = Math.max(
          Math.ceil((etaDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
          0
        );
        return `${dayDiff} ${dayDiff === 1 ? 'Day' : 'Days'}`;
      }
    }

    if (item?.estimatedPreparationTime) {
      return `${item.estimatedPreparationTime} Days`;
    }

    return 'N/A';
  };

  const handleCardClick = () => {
    if (!item?.id) {
      return;
    }

    if (!isDummyCard) {
      trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
        orderId: item?.id,
      });
    }

    const detailPageParams = new URLSearchParams({
      id: item.id,
    });
    window.location.href = `/productdetailpage?${detailPageParams.toString()}`;
  };

  return (
    <div>
      <a
        onClick={handleCardClick}
      >
        <div className="custom-card overflow-hidden position-relative">
          {item?.orderType === 'AUCTION' ? (
            <span className="badge bg-danger position-absolute">AUCTION</span>
          ) : (
            <span className={`nft-card-badge position-absolute ${isStatusBadge ? 'nft-card-badge-status' : ''}`}>
              {badgeLabel}
            </span>
          )}

          {/* Timer for Auction */}
          {item?.orderType === 'AUCTION' && (
            <span className="badge-2 position-absolute top-0 end-0">
              {/* //   Ending in {days}d:{hours}h:{minutes}m:{seconds}s */}
              {days === 0 && hours === 0 && minutes === 0 && seconds === 0 ? (
                <span className="text-danger">Order Expired</span>
              ) : (
                <>
                  Ending in {days}d:{hours}h:{minutes}m:{seconds}s
                </>
              )}
            </span>
          )}
          <div className="custom-card-body">
            <div className={`custom-card-image nft-card-container ${nftCardSize === 'secondary-market' ? 'secondary-market-card' : ''}`}>
              <NFTCard
                id={item?.id}
                name={item?.productName}
                quantity={item?.poDetails?.item?.quantity || item?.quantity}
                unit={item?.poDetails?.item?.unit || item?.unit}
                size={nftCardSize || ''}
                productImage={item?.poDetails?.item?.image || item?.image || NO_PROFILE_IMAGE}
              />
              
              {/* Hover Overlay */}
              <div className="nft-hover-overlay">
                <div className={`overlay-content ${isLivestockInTransitCard ? 'overlay-content-livestock' : ''}`}>
                  <div className="overlay-product-name">
                    {item?.productName || 'Mango pudding'}
                  </div>
                  <div className="overlay-quantity">
                    QTY: {item?.poDetails?.item?.quantity || item?.quantity || '5'} {formatUnit(item?.poDetails?.item?.unit || item?.unit) || 'kilograms'}
                  </div>
                  {isLivestockInTransitCard && (
                    <div className="overlay-meta-row">
                      <div className="overlay-meta-item">
                        <div className="overlay-meta-label">Location</div>
                        <div className="overlay-meta-value">{formatLocation()}</div>
                      </div>
                      <div className="overlay-meta-item">
                        <div className="overlay-meta-label notranslate" translate="no">
                          ETA
                        </div>
                        <div className="overlay-meta-value">{formatEta()}</div>
                      </div>
                    </div>
                  )}
                  <div className="overlay-price-section">
                    <div className="overlay-price">
                      {convertPrice(item?.fixedPriceDetails?.price ?? '0')}
                      {/* ${item?.fixedPriceDetails?.
                      price || '5'} */}
                    </div>
                    <div className="overlay-expand-icon">
                      <i className="bi bi-arrow-up-right"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </a>
    </div>
  );
};
