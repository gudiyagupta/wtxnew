'use client';
import React, { useEffect } from 'react';
import { useSpring, animated } from '@react-spring/web';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const NftReceivedCard = (props: any) => {
  const {
    flipped,
    setFlipped,
    vanished,
    setVanished,
    setInitial,
    initial,
    handleClick,
    order,
    isfly,
    setshowNftReceivedCard,
  } = props;

  const { scale } = useSpring({
    from: { scale: 1 },
    to: { scale: 1 },
    config: { tension: 50, friction: 10 },
    onRest: () => {
      setInitial(false);
      setTimeout(() => {
        handleClick();
      }, 10000);
    }, // Set initial to false after the initial animation completes
  });

  const { transform, opacity } = useSpring({
    transform: !flipped
      ? 'rotateY(720deg) translateY(-100px)'
      : 'rotateY(0deg) translateY(0px)',
    opacity: !flipped ? 0 : 1,
    config: { mass: 5, tension: 50, friction: 10 },
    onRest: () => {
      if (!flipped) {
        setVanished(true); // Set vanished to true after the animation completes
        setInitial(true);
      }
    },
  });
  return (
    <>
      {isfly ? (
        <>
          {' '}
          <div
            style={{
              position: 'fixed',
              top: '20%',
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
              <div>
                <div
                  className={`nft-card cursor-pointer ${
                    isfly ? 'fly-down' : ''
                  }`}
                  style={{ background: '' }}
                >
                  <div className="inner-nft-card">
                    <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                      <Image src={Logo} height={150} width={150} alt="logo" />
                      <p className="nft-title">{order?.item?.name}</p>
                      <p className="nft-subtitle"># {order?.sellerPo?.poId}</p>
                      <div className="container mt-2">
                        <div className="row">
                          <div className="col-8">
                            <p className="nft-subtitle-1">
                              Quantity: {order?.item?.quantity}{' '}
                              {order?.item?.unit}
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
                      {/* product image */}
                      {order?.item?.image && (
                        <div className="nft-product-card">
                          <img
                            src={order?.item?.image}
                            alt="product-img"
                            className="nft-product-image"
                          />
                        </div>
                      )}
                      {/* other product images if any */}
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
                </div>
              </div>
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
        </>
      ) : (
        <>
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
              onClick={() => {
                setshowNftReceivedCard(false);
              }}
            >
              <div
                className="modal-dialog-centered modal-sm justify-content-center mt-6"
                role="document"
              >
                <div className={`nft-card cursor-pointer nft-card-order`}>
                  <div className="inner-nft-card">
                    <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                      <Image src={Logo} height={150} width={150} alt="logo" />
                      <p className="nft-title">{order?.item?.name}</p>
                      <p className="nft-subtitle"># {order?.sellerPo?.poId}</p>
                      <div className="container mt-2">
                        <div className="row">
                          <div className="col-8">
                            <p className="nft-subtitle-1">
                              Quantity: {order?.item?.quantity}{' '}
                              {order?.item?.unit}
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
                      {/* product image */}
                      {order?.item?.image && (
                        <div className="nft-product-card">
                          <img
                            src={order?.item?.image}
                            alt="product-img"
                            className="nft-product-image"
                          />
                        </div>
                      )}
                      {/* other product images if any */}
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
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default NftReceivedCard;
