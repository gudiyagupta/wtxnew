'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import { useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';
import { useRouter } from 'next/navigation';

const MovingCard = (props: any) => {
  const {
    PoIDData,
    showNFTCard,
    OngoingInviteDetail,
    isCardMove,
    countdown,
    showRedirectButton,
    redirectToRFQ,
    setCountdown,
  } = props;
  const ref = useRef<any>(null);
  const router = useRouter();
  // const [res, setRes] = useState(true);
  useAnimationFrame((t: any, d: any) => {
    // const rotate = Math.sin(t / 800) * 200;
    const y = (1 + Math.sin(t / 900)) * -50;
    const x = (1 + Math.sin(t / 800)) * -50;

    if (ref && ref?.current?.style) {
      ref.current.style.transform = `translateY(${y}px) translateX(${x}px)`;
    }
    // if (isCardMove) {

    // } else {
    //   // ref.current.style.transform = `rotatey(${rotate}deg) rotatey(${rotate}deg)  `;
    //   ref.current.style.transform = `rotateY(${rotate}deg)`;
    // }
  });
  useEffect(() => {
    if (showNFTCard) {
      // @ts-ignore
      if (window.google && window.google.translate) {
        // Remove the google.translate object
        // @ts-ignore
        delete window.google.translate;

        console.log('Google Translate object removed from window.google ');
      }
      const element = document?.getElementById('google-translate-script');
      const selectElement = document?.getElementById(
        'google_translate_element'
      );
      if (element && selectElement) {
        console.log('script remove ');
        element.remove();
        selectElement?.remove();
      }
    }
  }, [showNFTCard]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prevCountdown: number) => {
          const newCountdown = prevCountdown - 1;
          if (newCountdown <= 0) {
            clearInterval(timer);
            window.location.href = '/app/rfq/raise-rfq';
          }
          return Math?.max(newCountdown, 0);
        });
      }, 1000);
      return () => clearInterval(timer); // Cleanup the interval on component unmount
    }
  }, [countdown, setCountdown]);

  return (
    <div className="modal-wrapper">
      <div
        className="modal show d-block"
        style={{
          background: ' #00000080',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
        // onClick={() => onClose()}
      >
        <div
          className="modal-dialog-centered modal-sm justify-content-center mt-6"
          role="document"
        >
          <div className="nft-card-container">
            <div className="nft-card-redirect h-full mb-6">
              {countdown && countdown > 0 && (
                <p className="m-2 text-white">
                  Redirecting in {countdown} seconds...
                </p>
              )}
              {showRedirectButton && (
                <button className="btn-relative m-2" onClick={redirectToRFQ}>
                  Redirect Now
                </button>
              )}
            </div>
            <div
              className={`nft-card nft_card_center cursor-pointer ${
                !isCardMove && !showNFTCard ? 'flip-card-animation' : ''
              } ${!showNFTCard ? 'nft-card-blur shine' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              ref={isCardMove ? ref : null}
            >
              {/* <div
          className="flex flex-col items-center justify-center w-full h-full position-absolute top-5 left-50"
          style={{ zIndex: 1000 }}
        >
          {countdown && countdown > 0 && (
            <p className="m-2">Redirecting in {countdown} seconds...</p>
          )}
          {showRedirectButton && (
            <button className="btn-relative m-2" onClick={redirectToRFQ}>
              Redirect Now
            </button>
          )}
        </div> */}
              <div className="inner-nft-card">
                <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                  <Image
                    src={Logo}
                    height={150}
                    width={150}
                    alt="logo"
                    style={{ background: '' }}
                  />
                  <p className="nft-title">
                    {OngoingInviteDetail?.quote?.productName}
                  </p>
                  <p className="nft-subtitle">
                    RFQ ID: # {PoIDData ? PoIDData : OngoingInviteDetail?.id}
                  </p>
                  <div className="container mt-2">
                    <div className="row">
                      <div className="col-8">
                        <p className="nft-subtitle-1 text-nowrap">
                          Quantity:{OngoingInviteDetail?.quantity}&nbsp;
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
                  {/* product image */}

                  {OngoingInviteDetail?.productImage && (
                    <div className="nft-product-card">
                      <img
                        src={OngoingInviteDetail?.productImage}
                        alt="product-img"
                        className="nft-product-image"
                      />
                    </div>
                  )}
                  {/* other product images if any */}
                  {OngoingInviteDetail?.productExtraImage &&
                    OngoingInviteDetail?.productExtraImage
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default MovingCard;
