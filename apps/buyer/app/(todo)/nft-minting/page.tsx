'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';

const MovingCard = (props: any) => {
  const [show, setShow] = useState(false);

  // setTimeout(() => {
  //   setShow(true);
  // }, 11800);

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
      >
        <div
          className="modal-dialog  modal-dialog-centered modal-sm justify-content-center"
          role="document"
        >
          <div className=" position-relative" style={{ width: 300 }}>
            <div className="modal-body">
              {!show && (
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{ height: '100vh' }}
                >
                  <img
                    src="/data/nft.gif"
                    alt="nft"
                    style={{ height: '100%' }}
                  />
                </div>
              )}
              {show && (
                <div
                  className="nft-card cursor-pointer"
                  style={{ height: '470px' }}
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
                      <p className="nft-title">
                        {props?.OngoingInviteDetail?.productName || 'N/A'}
                      </p>
                      <p className="nft-subtitle">
                        # {props?.OngoingInviteDetail?.id || 'N/A'}
                      </p>
                      <div className="container mt-2">
                        <div className="row">
                          <div className="col-8">
                            <p className="nft-subtitle-1">
                              Quantity: {props?.OngoingInviteDetail?.quantity}{' '}
                              {props?.OngoingInviteDetail?.unit}
                            </p>
                            <p className="nft-subtitle">
                              Sold By:{props?.OngoingInviteDetail?.sellerName}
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
                          src={props?.OngoingInviteDetail?.productImage}
                          alt="product-img"
                          className="nft-product-image"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {/* {!show ? (
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{ height: '100vh' }}
                >
                  <img
                    src="/data/nft.gif"
                    alt="nft"
                    style={{ height: '100%' }}
                  />
                </div>
              ) : (
                <>
                  <div
                    className="nft-card cursor-pointer"
                    style={{ height: '470px' }}
                  >
                    <div className="inner-nft-card">
                      <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                        <Image
                          src="/data/wtx-logo.png"
                          height={150}
                          width={150}
                          alt="logo"
                          style={{ background: '' }}
                        />
                        <p className="nft-title">
                          {props?.OngoingInviteDetail?.productName || 'N/A'}
                        </p>
                        <p className="nft-subtitle">
                          # {props?.OngoingInviteDetail?.id || 'N/A'}
                        </p>
                        <div className="container mt-2">
                          <div className="row">
                            <div className="col-8">
                              <p className="nft-subtitle-1">
                                Quantity: {props?.OngoingInviteDetail?.quantity}{' '}
                                {props?.OngoingInviteDetail?.unit}
                              </p>
                              <p className="nft-subtitle">
                                Sold By:{props?.OngoingInviteDetail?.sellerName}
                              </p>
                            </div>
                            <div className="col-4">
                              <Image
                                src="/data/qr.png"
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
                            src={props?.OngoingInviteDetail?.productImage}
                            alt="product-img"
                            className="nft-product-image"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )} */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovingCard;
