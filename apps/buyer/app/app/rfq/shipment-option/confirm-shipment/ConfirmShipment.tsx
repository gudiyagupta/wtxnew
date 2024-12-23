'use client';
import { useState } from 'react';

import RejectInvitedRfq from 'apps/buyer/components/modal/success-modal';
import fedExLogo from '../../../../../assets/fedex_logo.svg';
import DHLlogo from '../../../../../assets/DHL_logo.svg'
import UPSLogo from '../../../../../assets/UPS_logo.svg'

import './confirmshipment.css';

const ConfirmShipment = () => {
  const [open, setOpen] = useState(false);

  const shipmentDetails = [
    {
      id: 1,
      subPO: 'SUB PO# 01',
      deliveryAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      pickupAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      dimensions: '12L, 5W, 10H',
      weight: '20Kgs',
      duration: '3-4 Days',
      provider: 'FedEx',
      price: 450,
      logo: fedExLogo?.src,
    },
    {
      id: 2,
      subPO: 'SUB PO# 02',
      deliveryAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      pickupAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      dimensions: '12L, 5W, 10H',
      weight: '20Kgs',
      duration: '1-2 Days',
      provider: 'UPS',
      price: 395,
      logo: UPSLogo?.src,
    },
    {
      id: 3,
      subPO: 'SUB PO# 03',
      deliveryAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      pickupAddress:
        'Address line 1, Address line 2, Province/State, City, Country, Postal Code',
      dimensions: '12L, 5W, 10H',
      weight: '20Kgs',
      duration: '1-2 Days',
      provider: 'DHL',
      price: 395,
      logo: DHLlogo?.src,
    },
  ];

  const totalPrice = shipmentDetails.reduce((sum, item) => sum + item.price, 0);

  return (
    <>
      <div className="container my-5">
        
        <div className="container-2">
          <h1 className="title">Confirm your Shipment</h1>
          <div className="grid">
            {/* Shipment Details */}
            <div className="shipment-details">
              {shipmentDetails.map((detail) => (
                <div key={detail.id} className="shipment-card">
                  <div className="header">
                    <input type="checkbox" defaultChecked disabled/>
                    <span>{detail.subPO}</span>
                  </div>
                  <p>
                    <strong>Delivery Address:</strong> {detail.deliveryAddress}
                  </p>
                  <p>
                    <strong>Pickup Address:</strong> {detail.pickupAddress}
                  </p>
                  <p>
                    <strong>Package Dimensions:</strong> {detail.dimensions}
                  </p>
                  <div className="footer-2">
                    <span>{detail.duration}</span>
                    <img
                      src={detail.logo}
                      alt={`${detail.provider} logo`}
                      className="shipment-logo"
                    />
                    <span>${detail.price}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Payment Summary */}
            <div className="card rounded shadow-sm  py-10 px-5">
              <h3 className="detail">Payment Details</h3>
              <ul>
                {shipmentDetails.map((detail, index) => (
                  <li key={detail.id}>
                    {index + 1}.{detail.subPO}: ${detail.price}
                  </li>
                ))}
              </ul>
              <p className="total">
                <strong>Total:</strong> ${totalPrice}
              </p>
              <div className="d-flex justify-content-center border-top border-secondary py-5">
                <button
                  onClick={() => {
                    setOpen(true);
                  }}
                  className="btn btn-primary "
                >
                  Proceed for Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {open && (
        <RejectInvitedRfq
          title="Congratulation! your payment has been initiated successfully!"
          btnName="Close"
          successHandler={() => {
            setOpen(false);
            window.location.href='/app/rfq'
            // router.back();
          }}
        />
      )}
    </>
  );
};

export default ConfirmShipment;
