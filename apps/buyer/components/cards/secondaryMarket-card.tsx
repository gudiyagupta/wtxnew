import React, { useMemo } from 'react';
import './secondaryMarket-card.css';
import { NFTCard } from '../nft-card/NftCard';
import { useCountdownTimer } from 'apps/buyer/hooks/useCountdownTimer';

// const endTime = new Date();
// endTime.setHours(endTime.getHours() + 2);

export const SecondaryMarketCard = (props: any) => {
  const { item, limit, endTime } = props;
  const isAuction = true;

  // const endTime = new Date().getTime() + 7200000; // Default to 1 hour from now

  console.log('endtime', endTime);

  const { hours, minutes, seconds } = useCountdownTimer(endTime);
  console.log(hours, minutes, seconds);

  return (
    <div>
      <a
        href={`${item?.id ? `/product/${item?.id}` : '#'}`}
        className="custom-card-link"
      >
        <div className="custom-card position-relative">
          {/* Auction or Fixed Price Tag */}
          {isAuction ? (
            <span className="badge bg-danger position-absolute">AUCTION</span>
          ) : (
            <span className="badge bg-danger position-absolute">
              Fixed Price
            </span>
          )}

          {/* Timer for Auction */}
          {isAuction && (
            <span className="badge-2 position-absolute top-0 end-0">
              Ending in {hours}:{minutes}:{seconds}
            </span>
          )}
          <div className="custom-card-body">
            <div className="custom-card-image">
              <NFTCard />
            </div>
            <div className="custom-card-details">
              <p className="custom-card-title">
                {item?.name || 'Product Name'}
              </p>
              ,<p className="custom-card-weight">{item?.unitSize || '10Kgs'}</p>
            </div>
            <p className="custom-card-price">
              {item?.unitPrice ? `Price: $${item.unitPrice}` : 'Price: $100'}
            </p>
          </div>
        </div>
      </a>
    </div>
  );
};
