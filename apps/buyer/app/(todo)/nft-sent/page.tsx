'use client';
import React, { useState } from 'react';
import { useSpring, animated } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const AnimatedCard = () => {
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(true);

  const { scale } = useSpring({
    from: { scale: 0.5 },
    to: { scale: 1 },
    config: { tension: 150, friction: 20 },
    onRest: () => {
      setInitial(false);
      setTimeout(() => {
        handleClick();
      }, 800);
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

  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  return (
    <div
      className="d-flex align-items-center justify-content-center bg-dark"
      style={{ height: '80vh' }}
    >
      {!vanished ? (
        <animated.div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transform: initial ? scale.to((s) => `scale(${s})`) : transform,
            opacity,
            position: 'relative',
            perspective: '1000px', // Add perspective for 3D effect
          }}
          onClick={handleClick}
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
                <p className="nft-title">ALMONDS</p>
                <p className="nft-subtitle">#PO123123</p>
                <div className="container mt-2">
                  <div className="row">
                    <div className="col-8">
                      <p className="nft-subtitle-1">Quantity: 40,000 lbs</p>
                      <p className="nft-subtitle">Sold By: California Gold </p>
                      <p className="nft-subtitle">Farms</p>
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

export default AnimatedCard;
