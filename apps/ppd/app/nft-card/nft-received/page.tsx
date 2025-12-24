'use client';
import React, { useEffect } from 'react';
import { useSpring, animated } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import '../nft-card.css';

const NftReceivedCard = (props: any) => {
  const {
    id,
    name,
    order,
    setshowNftReceivedCard,
    handleClick,
    refetchData
  } = props;

  // Don't render if order is not available
  if (!order || !id) {
    return null;
  }

  // --- React Spring for smooth fly + flip ---
  const [styles] = useSpring(() => ({
    from: {
      transform: 'translateY(-200px) rotateY(0deg) scale(0.8)',
      opacity: 0,
    },
    to: async (next) => {
      // Fly down and flip twice smoothly
      await next({
        transform: 'translateY(0px) rotateY(720deg) scale(1)',
        opacity: 1,
        config: { mass: 2, tension: 80, friction: 18, clamp: true },
      });
      // Small settle for realism
      await next({
        transform: 'translateY(0px) rotateY(720deg) scale(1)',
        config: { tension: 50, friction: 10 },
      });
    },
  }));

  useEffect(() => {
    if (handleClick) {
      const timer = setTimeout(() => {
        handleClick();
        if (refetchData) refetchData();
      }, 9000);
      return () => clearTimeout(timer);
    }
  }, [handleClick, refetchData]);

  return (
    <div
      className="modal show d-block"
      style={{
        background: '#00000080',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        width: '100vw',
        overflow: 'hidden',
        zIndex: 1000,
      }}
      onClick={() => setshowNftReceivedCard(false)}
    >
      <animated.div
        className="nft-card cursor-pointer" // Keep your existing class
        style={{
          ...styles,
          transformOrigin: 'center center',
          perspective: 1000,
          top:"14%"
        }}
      >
        <div className="inner-nft-card">
          <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
            <Image src={Logo} height={150} width={150} alt="logo" />
            <p className="nft-title">{order?.item?.name}</p>
            <p className="nft-subtitle">PO ID: {id}</p>
            <div className="container mt-2">
              <div className="row">
                <div className="col-8">
                  <p className="nft-subtitle-1">
                    Quantity: {order?.item?.quantity} {order?.item?.unit}
                  </p>
                  <p className="nft-subtitle">Sold By: {name}</p>
                </div>
                <div className="col-4">
                  <Image src={QR} height={58} width={58} alt="qr" />
                </div>
              </div>
            </div>
          </div>
          <div className="sub-inner-nft-card-2">
            {order?.item?.image && (
              <div className="nft-product-card">
                <img
                  src={order?.item?.image}
                  alt="product-img"
                  className="nft-product-image"
                />
              </div>
            )}
            {order?.item?.extraImage &&
              order?.item?.extraImage
                .slice(0, 2)
                .map((i: any, index: number) => (
                  <div className="nft-product-card" key={index}>
                    <img
                      src={i?.url}
                      alt="product-img"
                      className="nft-product-image"
                    />
                  </div>
                ))}
          </div>
        </div>
      </animated.div>
    </div>
  );
};

export default NftReceivedCard;


