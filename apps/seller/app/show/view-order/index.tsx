/* eslint-disable react/no-unescaped-entities */
'use client';
import Image from 'next/image';
import Mango from '../../../assets/Mango.png';

export default function RegisterControl() {
  return (
    <div className="col-12 col-md-12 col-xl-12 sign_up_container p-4">
      <div
        className="row bg-white col-12 col-md-8 col-xl-4 z-index-100 d-flex align-items-center justify-content-center rounded"
        style={{
          margin: '40px 20px',
          padding: '0px 40px',
          paddingBottom: '40px',
        }}
      >
        <h2 className="header-main-2 mt-5 text-center">
          Order Number !@#$3333
        </h2>
        <div className="d-flex">
          <div className="col-sm-4 col-lg-4">
            <Image src={Mango} alt="order_image" className="order-image" />
          </div>
          <div className="d-flex flex-column col-sm-8 col-lg-8 order-row1">
            <h2 className="header-main-3">Product Name : Mango</h2>
            <h2 className="header-main-1">
              Quantity Ordered: <b>1000Units</b>
            </h2>
            <h2 className="header-main-1 mt-2">
              Amount: <b>$500</b>
            </h2>
          </div>
        </div>
        <div className="d-flex mt-3">
          <div className="col-sm-4 col-lg-4">
            <h2 className="header-main-1">
              <b>Customer Details :</b>
            </h2>
          </div>
          <div className="d-flex flex-column col-sm-8 col-lg-8 order-row">
            <h2 className="header-main-1">Ramarao</h2>
            <h2 className="header-main-1 mt-2">Udit@email.com</h2>
            <h2 className="header-main-1 mt-2">+91 76598 87777</h2>
          </div>
        </div>
        <div className="d-flex mt-2">
          <div className="col-lg-4">
            <h2 className="header-main-1">
              <b>Shipping Address :</b>
            </h2>
          </div>
          <div className="d-flex flex-column col-lg-8 order-row">
            <h2 className="header-main-1">123 Dwivedi mansion</h2>
            <h2 className="header-main-1 mt-2">Awas Vikas, Lucknow, UP</h2>
            <h2 className="header-main-1 mt-2">209801</h2>
          </div>
        </div>
        <div className="d-flex mt-2">
          <div className="col-lg-4">
            <h2 className="header-main-1">
              <b>Return reason :</b>
            </h2>
          </div>
          <div className="d-flex flex-column col-lg-8 order-row3">
            <h2 className="header-main-1">
              Product quality is not upto the mark
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
}
