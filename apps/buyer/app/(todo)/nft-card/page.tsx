'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const NftCard = (props: any) => {
  const router = useRouter();
  // const [isFlipped, setIsFlipped] = useState(false);
  const { order, onClose, handleQRClick, PoType } = props;

  return (
    <div className="nft-card-box">
      {/* Top Section */}
      <div className="nft-card-header">
        <Image src={Logo} height={150} width={150} alt="logo" />
        <p className="nft-card-title">{order?.item?.name}</p>
        <p className="nft-card-id"># {order?.id}</p>
      </div>

      {/* Middle Section */}
      <div className="nft-card-details">
        <p>Quantity: {order?.item?.quantity} {order?.item?.unit}</p>
        <p>
          Sold By: {PoType === 'Seller' ? order?.seller?.businessName || 'N/A' : ''}
        </p>
      </div>

      {/* QR Code Section */}
      <div className="nft-card-footer">
        {order?.item?.image && (
          <img src={order?.item?.image} alt="product-img" className="nft-card-img" />
        )}
        <Image
          src={QR}
          height={58}
          width={58}
          alt="qr"
          className="nft-card-qr"
          onClick={handleQRClick}
        />
      </div>
    </div>
  );
};

export default NftCard;
