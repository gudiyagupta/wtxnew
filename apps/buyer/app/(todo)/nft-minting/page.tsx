'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

const MovingCard = () => {
  const [show, setShow] = useState(false);

  setTimeout(() => {
    setShow(true);
  }, 7800);

  return (
    <div
      className="d-flex align-items-center justify-content-center bg-dark"
      style={{ height: '100vh !important' }}
    >
      {!show ? (
        <img src="/data/nft.gif" alt="nft" style={{ height: "100%"}} />
      ) : (
        <>
          <div
            className="nft-card cursor-pointer"
            // onClick={() => setIsFlipped(!isFlipped)}
          >
            <div className="inner-nft-card">
              <div
                // onClick={(e: any) => e.stopPropagation()}
                className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column"
              >
                <Image
                  src="/data/wtx-logo.png"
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
          {/* <div
            className="nft-card cursor-pointer"
            // onClick={() => setIsFlipped(!isFlipped)}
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
                <p className="nft-title">BEANS</p>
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
                    src="https://thefamilydinnerproject.org/wp-content/uploads/2013/09/Green-bean-lime.jpg"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
                <div className="nft-product-card">
                  <img
                    src="https://objectstorage.ap-mumbai-1.oraclecloud.com/n/softlogicbicloud/b/cdn/o/products/600-600/310120--01--1555692320.jpeg"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
                <div className="nft-product-card">
                  <img
                    src="https://rukminim2.flixcart.com/image/850/1000/xif0q/plant-seed/w/j/c/500-bush-beans-snap-beans-french-beans-n405x-sempa-original-imagkdqerzudswv8.jpeg?q=20&crop=false"
                    alt="product-img"
                    className="nft-product-image"
                  />
                </div>
              </div>
            </div>
          </div> */}
        </>
      )}
    </div>
  );
};

export default MovingCard;
