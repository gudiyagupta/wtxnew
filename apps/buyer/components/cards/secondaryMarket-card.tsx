import React from 'react';
import './secondaryMarket-card.css';
import { NFTCard } from '../nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';
import { BUYER_SECONDARY_ORDER_VIEWDETAIL } from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
export const SecondaryMarketCard = (props: any) => {
  const { item, endTime, startTime } = props;

  const { days, hours, minutes, seconds } = useCountdownTimer(
    endTime,
    startTime,
    item?.orderType
  );

  return (
    <div>
      <a
        onClick={() => {
          trackMixpanelEvent(BUYER_SECONDARY_ORDER_VIEWDETAIL, {
            orderId: item?.id,
          });
          window.location.href = `/productdetailpage?id=${item?.id}`;
        }}
        // href="#"
        className="custom-card-link"
      >
        <div className="custom-card position-relative">
          {item?.orderType === 'AUCTION' ? (
            <span className="badge bg-danger position-absolute">AUCTION</span>
          ) : (
            <span className="badge bg-danger position-absolute">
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
            <div className="custom-card-image">
              <NFTCard
                id={item?.id}
                name={item?.productName}
                quantity={item?.poDetails?.item?.quantity}
                unit={item?.poDetails?.item?.unit}
              />
            </div>
            <div className="custom-card-details">
              <p className="custom-card-title">{item?.productName || 'N/A'}</p>,
              <p className="custom-card-weight">
                {item?.poDetails?.item?.quantity} {item?.poDetails?.item?.unit}
              </p>
            </div>
            <p className="custom-card-price">
              {item?.orderType === 'AUCTION'
                ? `Highest Bid: $${
                    item.highestBid === '0'
                      ? item?.auctionDetails?.startingBid
                      : item?.highestBid
                  }`
                : `Price: $${item?.fixedPriceDetails?.price}`}
            </p>
          </div>
        </div>
      </a>
    </div>
  );
};
