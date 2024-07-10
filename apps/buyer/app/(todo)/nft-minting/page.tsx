'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Logo from '../../../assets/wtx-logo.png';
import QR from '../../../assets/qr.png';
import { useRef } from 'react';
import { useAnimationFrame } from 'framer-motion';

// const MovingCard = (props: any) => {
//   const { show, onClose } = props;

//   return (
//     <div className="modal-wrapper">
//       <div
//         className="modal show d-block"
//         style={{
//           background: ' #00000080',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//         }}
//         id="exampleModalCenter"
//         role="dialog"
//         aria-labelledby="exampleModalCenterTitle"
//         aria-hidden="true"
//         onClick={() => onClose()}
//       >
//         <div
//           className="modal-dialog  modal-dialog-centered modal-sm justify-content-center"
//           role="document"
//         >
//           <div className=" position-relative" style={{ width: 300 }}>
//             <div className="modal-body">
//               {!show && (
//                 <div
//                   className="d-flex align-items-center justify-content-center"
//                   style={{ height: '100vh' }}
//                 >
//                   <img
//                     src="/data/nft.gif"
//                     alt="nft"
//                     style={{ height: '100%' }}
//                   />
//                 </div>
//               )}
//               {show && (
//                 <div
//                   className="nft-card cursor-pointer"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     e.stopPropagation();
//                   }}
//                   style={{ height: '470px' }}
//                 >
//                   <div className="inner-nft-card">
//                     <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
//                       <Image
//                         src={Logo}
//                         height={150}
//                         width={150}
//                         alt="logo"
//                         style={{ background: '' }}
//                       />
//                       <p className="nft-title">
//                         {props?.OngoingInviteDetail?.productName || 'N/A'}
//                       </p>
//                       <p className="nft-subtitle">
//                         # {props?.OngoingInviteDetail?.id || 'N/A'}
//                       </p>
//                       <div className="container mt-2">
//                         <div className="row">
//                           <div className="col-8">
//                             <p className="nft-subtitle-1">
//                               Quantity: {props?.OngoingInviteDetail?.quantity}{' '}
//                               {props?.OngoingInviteDetail?.unit}
//                             </p>
//                             <p className="nft-subtitle">
//                               Sold By:{props?.OngoingInviteDetail?.sellerName}
//                             </p>
//                           </div>
//                           <div className="col-4">
//                             <Image
//                               src={QR}
//                               height={58}
//                               width={58}
//                               alt="qr"
//                               style={{ background: '' }}
//                             />
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                     <div className="sub-inner-nft-card-2">
//                       <div className="nft-product-card">
//                         <img
//                           src={props?.OngoingInviteDetail?.productImage}
//                           alt="product-img"
//                           className="nft-product-image"
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MovingCard;
const MovingCard = (props: any) => {
  const { show, onClose, OngoingInviteDetail } = props;
  const ref = useRef<any>(null);
  const [res, setRes] = useState(true);
  useAnimationFrame((t: any) => {
    const rotate = Math.sin(t / 1000) * 200;
    const y = (1 + Math.sin(t / 900)) * -50;
    const x = (1 + Math.sin(t / 800)) * -50;
    if (res && !show) {
      ref.current.style.transform = `translateY(${y}px) translateX(${x}px)`;
    } else {
      ref.current.style.transform = `rotatey(${rotate}deg) rotatey(${rotate}deg)  `;
    }
  });
  useEffect(() => {
    if (!show) {
      setTimeout(() => {
        setRes(false);
      }, 15000);
    }
  }, [show]);

  console.log('OngoingInviteDetail', OngoingInviteDetail);
  return (
    <>
      {!show && (
        <div className="container_animation">
          <div className="cube_animation" ref={ref}>
            <div className="nft-card cursor-pointer img-animation">
              <div className="inner-nft-card">
                <div className="sub-inner-nft-card-1 d-flex align-items-center justify-content-center flex-column">
                  <Image
                    src={Logo}
                    height={90}
                    width={90}
                    alt="logo"
                    style={{ background: '' }}
                  />
                  <p className="nft-title">
                    {OngoingInviteDetail?.productName}
                  </p>
                  <p className="nft-subtitle"># {OngoingInviteDetail?.id} </p>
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
          </div>
        </div>
      )}
      {show && (
        <>
          <div
            className="nft-card cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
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
      )}
    </>
  );
};
export default MovingCard;
