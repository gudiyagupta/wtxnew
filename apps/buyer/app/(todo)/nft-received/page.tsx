'use client';
import React, { useEffect, useState } from 'react';
import { useSpring, animated } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const NftReceivedCard = (props: any) => {
  const {
    id,
    name,
    order,
    setshowNftReceivedCard,
    handleClick,
    refetchData,
    vanished: externalVanished,
    isfly,
    isflyUp,
  } = props;

  const [internalVanished, setInternalVanished] = useState(false);

  // --- React Spring controlled by parent props ---
  const [styles, api] = useSpring(() => ({
    transform: 'translateY(-200px) rotateY(0deg) scale(0.8)',
    opacity: 0,
    config: { mass: 2, tension: 80, friction: 18 },
  }));

  const isVanished = externalVanished || internalVanished;

  useEffect(() => {
    if (isfly || isflyUp) {
      api.start({
        transform: 'translateY(0px) rotateY(720deg) scale(1)',
        opacity: 1,
        config: { mass: 2, tension: 80, friction: 18 },
      });
    }
  }, [isfly, isflyUp, api]);

  useEffect(() => {
    if (isVanished) {
      api.start({
        transform: 'translateY(-200px) rotateY(0deg) scale(0.8)',
        opacity: 0,
        config: { mass: 2, tension: 80, friction: 18 },
        onRest: () => {
          setshowNftReceivedCard?.(false);
        },
      });
    }
  }, [isVanished, api, setshowNftReceivedCard]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleClick?.();
      refetchData?.();
    }, 9000);
    return () => clearTimeout(timer);
  }, [handleClick, refetchData]);

  const handleClose = () => {
    // Trigger exit animation first, then unmount after animation completes
    setInternalVanished(true);
  };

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
      onClick={handleClose}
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


