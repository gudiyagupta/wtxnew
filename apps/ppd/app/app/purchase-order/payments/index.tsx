'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

const Payments = () => {
  const router = useRouter();

  const data = [
    {
      title: 'Invoice: ',
      title_value: '1',
      subtitle1: 'Invoice ID: ',
      subtitle1_value: '#xxxxxxx',
      subtitle2: 'Date: ',
      subtitle2_value: 'dd/mm/yyyy',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lf6jn38o45.png',
    },
    {
      title: 'Invoice:',
      title_value: '1',
      subtitle1: 'Invoice ID: ',
      subtitle1_value: '#xxxxxxx',
      subtitle2: 'Date: ',
      subtitle2_value: 'dd/mm/yyyy',
      image:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lf6jn38o45.png',
    },
  ];

  return (
    <div className="table-tabs rounded rf-det-container position-relative mb-3">
      <div className="d-flex justify-content-between detail-top-box2 ">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Payments</h5>
        </div>
      </div>
      <div className="container rfq-container1">
        {data.map((items: any, index: number) => (
          <div className={`row payment-container${index === data.length - 1 ? ' border-0 ' : ''}`} key={index}>
            <div
              className={`col-sm-12 col-md-5 
              col-lg-5
             right-grid1 d-flex`}
            >
              <div className="h-100">
                <img
                  className="p-image"
                  src={
                    items?.image
                      ? items?.image
                      : 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png'
                  }
                  alt="product"
                />
              </div>
              <div className="d-flex flex-column prod-detail position-relative h-100">
                <p className="mb-0">
                  <span
                    className={`tit-1 ${
                      items?.title ? 'visible' : 'invisible'
                    }`}
                  >
                    {items?.title ? items?.title : 'Invoice: '}{' '}
                  </span>
                  <span
                    className={`tit-2 ${
                      items?.title ? 'visible' : 'invisible'
                    }`}
                  >
                    {' '}
                    {items?.title_value ? items?.title_value : '1'}
                  </span>
                </p>
                <p className="tit-3 ">
                  {items?.subtitle1 ? items?.subtitle1 : 'Invoice ID: '}

                  {items?.subtitle1_value ? items?.subtitle1_value : '#xxxxxxx'}
                </p>

                <p className="tit-4 mt-4">
                  {items?.subtitle2 ? items?.subtitle2 : 'Date: '}
                  {items?.subtitle2_value
                    ? items?.subtitle2_value
                    : 'dd/mm/yyyy'}
                </p>
              </div>
            </div>
            <div
              className={`d-block col-sm-12 col-xs-12 col-md-7 col-lg-7
             d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
            >
              <div className="h-50 d-flex justify-content-end">
                <button
                  className="btn-internal-2 me-3"
                  style={{ marginRight: '10px' }}
                >
                  Print
                </button>
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                >
                  Download
                </button>
                <button
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                  onClick={() => console.log('view-details')}
                >
                  View
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Payments;
