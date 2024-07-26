'use client';
import React, { useEffect, useState } from 'react';
import { useSpring, animated } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const NftSentCard = (props: any) => {
  const {
    flipped,
    setFlipped,
    vanished,
    setVanished,
    setInitial,
    initial,
    handleClick,
    order,
    setshowNftReceivedCard,
    handleGetOrderDetails
  } = props;

  const { scale } = useSpring({
    from: { scale: 0.5 },
    to: { scale: 1 },
    config: { tension: 150, friction: 20 },
    onRest: () => {
      setInitial(false);
      setTimeout(() => {
        handleClick();
      }, 10000);
    }, // Set initial to false after the initial animation completes
  });

  const { transform, opacity } = useSpring({
    transform: flipped
      ? 'rotateY(720deg) translateY(-200px)'
      : 'rotateY(0deg) translateY(0px)',
    opacity: flipped ? 0 : 1,
    config: { mass: 5, tension: 80, friction: 25 },
    onRest: () => {
      if (flipped) {
        setVanished(true); // Set vanished to true after the animation completes
      }
    },
  });

  useEffect(() => {
    handleClick();
  }, []);
  setTimeout(() => {
    setshowNftReceivedCard(false);
    handleGetOrderDetails()
  }, 5000);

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
      }}
    >
      {!vanished ? (
        <animated.div
          style={{
            transform: initial ? scale.to((s) => `scale(${s})`) : transform,
            opacity,
            position: 'relative',
            perspective: '1000px', // Add perspective for 3D effect
          }}
        >
          <div className="nft-card cursor-pointer">
            <div className="inner-nft-card">
              <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                <Image
                  src={Logo}
                  height={150}
                  width={150}
                  alt="logo"
                  style={{ background: '' }}
                />
                <p className="nft-title">{order?.item?.name}</p>
                <p className="nft-subtitle"># {order?.sellerPo?.poId}</p>
                <div className="container mt-2">
                  <div className="row">
                    <div className="col-8">
                      <p className="nft-subtitle-1">
                        Quantity: {order?.item?.quantity} {order?.item?.unit}
                      </p>
                      <p className="nft-subtitle">
                        Sold By:{order?.seller?.businessName}
                      </p>
                    </div>
                    <div className="col-4">
                      <Image
                        src={QR}
                        height={58}
                        width={58}
                        alt="qr"
                        style={{ background: '' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="sub-inner-nft-card-2">
                <div className="nft-product-card">
                  <img
                    src="https://images.immediate.co.uk/production/volatile/sites/30/2021/02/almonds-9e25ce7.jpg"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
                <div className="nft-product-card">
                  <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAAzM5XCUj5hW4SdbmJbKlui9yhXwkMIFxtcRId9UyuP_GLYOW8rByZa_YdGgN99cJlfA&usqp=CAU"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
                <div className="nft-product-card">
                  <img
                    src="https://resize.indiatvnews.com/en/resize/newbucket/1200_-/2017/03/fun-facts-of-almonds-2-1490952314.jpg"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
              </div>
            </div>
          </div>
        </animated.div>
      ) : (
        <div
          className="text-white"
          onClick={() => {
            //
          }}
        >
          NFT Sent
        </div>
      )}
    </div>
  );
};

export default NftSentCard;
