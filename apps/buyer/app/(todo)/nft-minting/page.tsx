'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import { useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';

const MovingCard = (props: any) => {
  const {
    showNFTCard,
    OngoingInviteDetail,
    isCardMove,
    countdown,
    showRedirectButton,
    redirectToRFQ,
  } = props;
  const ref = useRef<any>(null);
  // const [res, setRes] = useState(true);
  useAnimationFrame((t: any, d: any) => {
    // const rotate = Math.sin(t / 800) * 200;
    const y = (1 + Math.sin(t / 900)) * -50;
    const x = (1 + Math.sin(t / 800)) * -50;

    if (ref) {
      ref.current.style.transform = `translateY(${y}px) translateX(${x}px)`;
    }
    // if (isCardMove) {

    // } else {
    //   // ref.current.style.transform = `rotatey(${rotate}deg) rotatey(${rotate}deg)  `;
    //   ref.current.style.transform = `rotateY(${rotate}deg)`;
    // }
  });
  // useEffect(() => {
  //   if (!show) {
  //     setTimeout(() => {
  //       setRes(false);
  //     }, 15000);
  //   }
  // }, [show]);

  console.log('OngoingInviteDetail flip-card-animation', OngoingInviteDetail);
  console.log(
    'isCardMove',
    isCardMove,
    'cccccccccc',
    countdown,
    'bbbbbbbbbbb',
    showRedirectButton
  );
  return (
    <>
      {countdown && countdown > 0 && (
        <p className="m-2">Redirecting in {countdown} seconds...</p>
      )}
      {showRedirectButton && (
        <button className="btn-relative m-2" onClick={redirectToRFQ}>
          Redirect Now
        </button>
      )}
      <div
        className={`nft-card cursor-pointer ${
          !isCardMove && !showNFTCard ? 'flip-card-animation' : ''
        } ${!showNFTCard ? 'nft-card-blur' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        ref={isCardMove ? ref : null}
      >
        <div className="inner-nft-card">
          <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
            <Image
              src={Logo}
              height={150}
              width={150}
              alt="logo"
              style={{ background: '' }}
            />
            <p className="nft-title">{OngoingInviteDetail?.productName}</p>
            <p className="nft-subtitle"># {OngoingInviteDetail?.id}</p>
            <div className="container mt-2">
              <div className="row">
                <div className="col-8">
                  <p className="nft-subtitle-1">
                    Quantity:{OngoingInviteDetail?.quantity}
                    {OngoingInviteDetail?.unit}
                  </p>
                  <p className="nft-subtitle">
                    Sold By:{OngoingInviteDetail?.quote?.sellerName}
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
                src={OngoingInviteDetail?.productImage}
                alt="product-img"
                className="nft-product-image"
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default MovingCard;
