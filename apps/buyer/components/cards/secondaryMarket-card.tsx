import React from 'react';
import './secondaryMarket-card.css';
import { NFTCard } from '../nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import { BUYER_SECONDARY_ORDER_VIEWDETAIL } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { useConvertedPrice } from 'apps/buyer/utils/currency';
import { NO_PROFILE_IMAGE } from '../../assets';
export const SecondaryMarketCard = (props: any) => {
  const { item, endTime, startTime, nftCardSize } = props;

  const { days, hours, minutes, seconds } = useCountdownTimer(
    endTime,
    startTime,
    item?.orderType
  );
  const { convertPrice } = useConvertedPrice();
  return (
    <div>
      <a
        onClick={() => {
          trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
            orderId: item?.id,
          });
          window.location.href = `/productdetailpage?id=${item?.id}`;
        }}
      >
        <div className="custom-card overflow-hidden position-relative">
          {item?.orderType === 'AUCTION' ? (
            <span className="badge bg-danger position-absolute">AUCTION</span>
          ) : (
            <span className="nft-card-badge position-absolute">
              Fixed Price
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
                quantity={item?.poDetails?.item?.quantity}
                unit={item?.poDetails?.item?.unit}
                size={nftCardSize || ''}
                productImage={item?.poDetails?.item?.image || NO_PROFILE_IMAGE}
              />
              
              {/* Hover Overlay */}
              <div className="nft-hover-overlay">
                <div className="overlay-content">
                  <div className="overlay-product-name">
                    {item?.productName || 'Mango pudding'}
                  </div>
                  <div className="overlay-quantity">
                    QTY: {item?.poDetails?.item?.quantity || '5'} {item?.poDetails?.item?.unit || 'kilograms'}
                  </div>
                  <div className="overlay-price-section">
                    <div className="overlay-price">
                      {convertPrice(item?.fixedPriceDetails?.price)}
                      {/* ${item?.fixedPriceDetails?.price || '5'} */}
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
