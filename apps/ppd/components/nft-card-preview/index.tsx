'use client';

import moment from 'moment';
import Image from 'next/image';
import { useState } from 'react';
import ReactCardFlip from 'react-card-flip';
import { useRouter } from 'next/navigation';
import Logo from '../../assets/wtx-logo.png';
import QR from '../../assets/qr.png';


import './style.css'


function NftCardPreview(props: any) {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(false);
  const { order, onClose } = props;
  
  // setTimeout(() => {
  //   onClose();
  // }, 10000);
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
        onClick={() => onClose()}
      >
        <div
          className="modal-dialog-centered modal-sm justify-content-center mt-6"
          role="document"
        >
          <ReactCardFlip
            isFlipped={isFlipped}
            flipDirection="horizontal"
            flipSpeedFrontToBack={3}
            flipSpeedBackToFront={3}
          >
            <div
              className="nft-card cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsFlipped(!isFlipped);
              }}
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
                  <p className="nft-title">{order?.item?.name}</p>
                  <p className="nft-subtitle"># {order?.id}</p>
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
            <div
              className="nft-card cursor-pointer"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              <div className="inner-nft-card">
                <div
                  className="sub-inner-nft-card-1 d-flex  flex-column p-4"
                  style={{ height: '100%' }}
                >
                  <div>
                    <div>Po Id:{order?.id} </div>
                    <div>
                      Order Date:{' '}
                      {moment(order?.createdAt)
                        .local()
                        .format('MM/DD/YYYY, HH:mm')
                        .toString()}
                    </div>
                    <div>Pick Up Date:  {moment(order?.pickupDate)
                        .local()
                        .format('MM/DD/YYYY, HH:mm')
                        .toString()} </div>
                  </div>
                  <div className="mt-3">
                    <div className="nft-subtitle"> Delivery Address</div>
                    <div>
                      {' '}
                      {order?.deliveryAddress?.[0]?.addressLine1?.slice(0, 15)},
                      {order?.deliveryAddress?.[0]?.addressLine2?.slice(0, 15)},
                      {order?.deliveryAddress?.[0]?.country},{' '}
                      {order?.deliveryAddress?.[0]?.state},
                      {order?.deliveryAddress?.[0]?.city}
                    </div>
                  </div>
                  <div className="mt-3">
                    <div className="nft-subtitle"> Order Details</div>
                    <div>Product Name: {order?.item?.name} </div>
                    <div>Product Id: {order?.item?.id} </div>
                  </div>
                  <div className="mt-3">
                    <div className="nft-subtitle"> Payment Details</div>
                    <div> Type: Wire Transfer</div>
                  </div>
                  <div className="mt-3">
                    <button className="animate-button">
                      View Live Location
                    </button>
                  </div>
                  <div className="mt-3">
                    <button className="animate-button" onClick={()=>router.push(`/app/track-order?id=${order?.item?.id}`)}>
                      View Integrity Tracker record
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </ReactCardFlip>
        </div>
      </div>
    </div>
  );
}

export default NftCardPreview;
