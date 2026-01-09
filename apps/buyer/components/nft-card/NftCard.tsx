import React from 'react';
import './NftCard.css';
import Image from 'next/image';
import wtxlogo from '../../assets/wtx-logo.png';
import qr from '../../assets/qr.png';

export const NFTCard = (props: any) => {
  const { name, id, quantity, unit, size = '', productImage } = props;

  return (
    <div className={`nft-card-2 ${size}`}>
      <div className="inner-nft-2">
        <div className="sub-inner-2">
          <div className="nft-logo-section-2">
            <Image
              src={wtxlogo}
              width={80}
              height={80}
              alt="wtx-logo"
              className="nft-image-size"
            />
          </div>
          <div className="nft-title-2">
            <h2>{name || 'N/A'}</h2>
            <p className="nft-id-2" title={id || 'N/A'}>
              {`#${id || 'N/A'} `}
            </p>{' '}
          </div>
          <div className="d-flex flex-row justify-content-between p-2">
            <div className="nft-details-2">
              <p>
                Quantity: {quantity} {unit}
              </p>
              <p>Sold By: Buyer</p>
            </div>
            <div className="nft-qr-2">
              <Image
                src={qr}
                width={40}
                height={40}
                alt="gr-code"
                className="nft-qr-image-size"
              />
            </div>
          </div>
          {/* Product Image Section at Bottom */}
          {productImage && (
            <div className="nft-product-image-section">
              <img
                src={productImage}
                alt={name || 'Product'}
                className="nft-product-image"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
