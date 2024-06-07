'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { usePDF } from 'react-to-pdf';

const Carrier = () => {
  const router = useRouter();

  const { toPDF, targetRef } = usePDF({
    filename: 'shipment_confirmation.pdf',
  });

  const handleNavigate = () => {
    router.push(`/app/order-history`);
  };

  return (
    <div className="container">
      <div className="table-tabs rounded rf-det-container bg-white">
        <div ref={targetRef} className="shipment-title">
          <div style={{ height: '50px' }}></div>
          <h5 className="text-center mb-10">Shipment Confirmation</h5>

          <div className="p-10">
            <h5 className="mb-10 fw-medium">
              Congratulations your shipment order has been confirmed!
            </h5>
            <h5 className="fw-medium mb-5">Shipment Details:</h5>

            <div>
              <p>
                <b>Carrier: </b>Carrier Name
              </p>
              <p>
                <b>Tracking ID: </b>1Z932R800392060079
              </p>
              <p>
                <b>Tracking URL: </b>
                <span>
                  <a
                    className="order-history-link"
                    href="https://www.fedex.com/wtrk/track/?action=track&trackingnumber=1234"
                  >
                    https://www.fedex.com/wtrk/track/?action=track&trackingnumber=1234
                  </a>
                </span>
              </p>
              <p>
                <b>Scheduled Pickup Date: </b> 06/07/2024
              </p>
              <div className="row">
                <div className="col-md-4 col-xs-12 ">
                  <div className="d-flex justify-content-between">
                    <p className="confirmationText">Shipment Amount</p>
                    <p className="confirmationText">$500</p>
                  </div>
                  <div className="d-flex justify-content-between">
                    <p className="confirmationText">Insurance Amount</p>
                    <p className="confirmationText">$500</p>
                  </div>
                  <div className="d-flex justify-content-between">
                    <p className="confirmationText">Total Amount to be paid</p>
                    <p className="confirmationText">$1000</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="d-flex ps-10">
          <button className="btn btn-outline-dark me-4" onClick={() => toPDF()}>
            Download Shipment Label
          </button>
          <button className="btn btn-outline-dark" onClick={handleNavigate}>
            Redirect to Order History
          </button>
        </div>
      </div>
    </div>
  );
};

export default Carrier;
