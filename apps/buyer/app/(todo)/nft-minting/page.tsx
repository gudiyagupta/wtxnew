'use client';
import React, { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import { useAnimationFrame } from 'framer-motion';

const MovingCard = (props: any) => {
  const {
    sourcing,
    PoIDData,
    showNFTCard,
    OngoingInviteDetail,
    isCardMove,
    countdown,
    setCountdown,         // We will use countdown for redirection timer
    apiSuccess,
    setShowNFTCard,
    type
  } = props;

  const ref = useRef<any>(null);

  const [isFlipping, setIsFlipping] = useState(false);
  const [flipCount, setFlipCount] = useState(0);
  const detail = OngoingInviteDetail || {};
  const detailQuote = detail?.quote || {};
  const detailRfq = detail?.rfq || {};
  const quantity =
    detail?.quantity ??
    detailQuote?.quantity ??
    detailRfq?.quantity ??
    detail?.item?.quantity ??
    'N/A';
  const unit = (
    detail?.unit ??
    detailQuote?.unit ??
    detailRfq?.unit ??
    detail?.item?.unit ??
    ''
  ).replace(/_/g, ' ');
  const soldBy =
    sourcing === 'TransxRFQ'
      ? detail?.transxName || detailQuote?.transxName || detailRfq?.transxName || 'N/A'
      : sourcing === 'PpdrRFQ'
        ? detail?.ppdName || detailQuote?.ppdName || detailRfq?.ppdName || 'N/A'
        : detail?.sellerName || detailQuote?.sellerName || detailRfq?.sellerName || 'N/A';
  const productName =
    detailQuote?.productName ||
    detail?.productName ||
    detailRfq?.productName ||
    'N/A';

  // Floating/horizontal animation
  useAnimationFrame((t: any) => {
    if (!showNFTCard) {
      const y = Math.sin(t / 900) * 50;
      const x = Math.sin(t / 800) * 50;
      if (ref?.current?.style) {
        ref.current.style.transform = `translateY(${y}px) translateX(${x}px)`;
      }
    } else {
      // Reset transform when animation stops to center card exactly
      if (ref?.current?.style) {
        ref.current.style.transform = 'translateY(0px) translateX(0px)';
      }
    }
  });

  // On showNFTCard change, reset transform immediately
  useEffect(() => {
    if (showNFTCard && ref?.current?.style) {
      ref.current.style.transform = 'translateY(0px) translateX(0px)';
    }
  }, [showNFTCard]);

  // Countdown redirect functionality (redirect after countdown reaches zero)
  useEffect(() => {
    if (showNFTCard && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev: any) => {
          const next = prev - 1;
          if (next <= 0) {
            clearInterval(timer);
            window.location.href = "/app/active-order"


            //  window.location.href = '/app/rfq';
          }
          return Math.max(next, 0);
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [countdown, setCountdown, showNFTCard]);

  // Animation sequence after API success
  useEffect(() => {
    if (apiSuccess) {
      // setTimeout(() => {
      setIsFlipping(true);
      // setFlipCount(0);
      // }, 3000);
    }
  }, [apiSuccess]);

  // Flip animation control: flip 8 times then show details and start countdown
  useEffect(() => {
    if (isFlipping) {
      let count = 0;
      const interval = setInterval(() => {
        count++;
        // setFlipCount(count);
        if (count >= 8) {
          clearInterval(interval);
          setIsFlipping(false);
          setShowNFTCard(true);

          setTimeout(() => {
            // Start countdown for redirect (e.g. 5 seconds)
            setCountdown(3);
          }, 200);
        }
      }, 200);
      return () => clearInterval(interval);
    }
  }, [isFlipping, setShowNFTCard, setCountdown]);

  // Remove the redirect button rendering completely, so no JSX for redirect button

  const cardClass = `
    nft-card nft_card_center cursor-pointer
    ${isFlipping ? 'flip-card-animation' : ''}
    ${!showNFTCard ? 'nft-card-blur shine' : ''}
  `;

  return (
    <div className="modal-wrapper">
      <div
        className="modal show d-block"
        style={{
          background: '#00000080',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div className="modal-dialog-centered modal-sm justify-content-center mt-6">
          <div className="nft-card-container">
            {/* <div className="nft-card-redirect"> */}
            {/* Show countdown only after details reveal */}
            {/* {showNFTCard && countdown > 0 && (
                <p className="ms-5 text-white text-center">
                  Redirecting in {countdown} seconds.....
                </p>
              )} */}
            {/* </div> */}
            <div
              className={cardClass}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              ref={isCardMove ? ref : null}
            >
              <div className="inner-nft-card">
                <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                  <Image src={Logo} height={150} width={150} alt="logo" />
                  <p className="nft-title">
                    {productName}
                  </p>
                  <p className="nft-subtitle">
                    RFQ ID: {PoIDData || OngoingInviteDetail?.id}
                  </p>
                  <div className="container mt-2">
                    <div className="row">
                      <div className="col-8">
                        <p className="nft-subtitle-1 text-nowrap">
                          Quantity:{quantity}&nbsp;
                          {unit}
                        </p>
                        <p className="nft-subtitle">
                          Sold By: {soldBy}
                        </p>
                      </div>
                      <div className="col-4">
                        <Image src={QR} height={58} width={58} alt="qr" />
                      </div>
                    </div>
                  </div>
                </div>
                {showNFTCard && (
                  <div className="sub-inner-nft-card-2">
                    {OngoingInviteDetail?.productImage && (
                      <div className="nft-product-card">
                        <img
                          src={OngoingInviteDetail?.productImage}
                          alt="product-img"
                          className="nft-product-image"
                        />
                      </div>
                    )}
                    {OngoingInviteDetail?.productExtraImage
                      ?.slice(0, 2)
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
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovingCard;


