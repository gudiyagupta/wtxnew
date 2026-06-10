'use client';
import React, { useState } from 'react';
import { useSpring, animated, config } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const NftSentCard = (props: any) => {
  const { order, handleUpdate } = props;

  const [startFly, setStartFly] = useState(false);

  // Step 1: Center in and fade up
  const centerAnim = useSpring({
    from: { scale: 0.8, opacity: 0, y: 80 },
    to: { scale: 1, opacity: 1, y: 0 },
    config: config.gentle,
    onRest: () => {
      setTimeout(() => setStartFly(true), 1000); // wait 1 sec before flying
    },
  });

  // Step 2: Fly upward + flip twice (720°) + fade out
  const flyAnim = useSpring({
    from: { y: 0, opacity: 1, rotateY: 0, scale: 1 },
    to: startFly
      ? { y: -600, opacity: 0, rotateY: 720, scale: 0.9 }
      : { y: 0, opacity: 1, rotateY: 0, scale: 1 },
    config: { mass: 3, tension: 25, friction: 15 }, // slower, smooth
    onRest: () => {
      if (startFly) {
        setTimeout(() => handleUpdate && handleUpdate(), 500);
      }
    },
  });

  return (
    <div
      style={{
        position: 'fixed',
        top: '55%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        perspective: '1000px',
        zIndex: 1000,
      }}
    >
      <animated.div
        style={{
          ...centerAnim,
          ...flyAnim,
          transform: flyAnim.rotateY.to(
            (r) =>
              `rotateY(${r}deg) translateY(${flyAnim.y.get()}px) scale(${flyAnim.scale.get()})`
          ),
          transformStyle: 'preserve-3d',
          cursor: 'pointer',
        }}
        onClick={handleUpdate}
      >
        {/* nft-card-order resets buyer global .nft-card absolute positioning */}
        <div className="nft-card nft-card-order">
          <div className="inner-nft-card">
            <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
              <Image src={Logo} height={120} width={120} alt="logo" />
              <p className="nft-title">{order?.item?.name}</p>
              <p className="nft-subtitle">PO ID: {order?.id}</p>
              <div className="container mt-2">
                <div className="row">
                  <div className="col-8">
                    <p className="nft-subtitle-1">
                      Quantity: {order?.item?.quantity} {order?.item?.unit}
                    </p>
                    <p className="nft-subtitle">
                      Sold By:{' '}
                      {order?.transx?.businessName ||
                        order?.seller?.businessName ||
                        ''}
                    </p>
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
                order?.item?.extraImage.slice(0, 2).map((i: any, index: number) => (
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
        </div>
      </animated.div>
    </div>
  );
};

export default NftSentCard;
