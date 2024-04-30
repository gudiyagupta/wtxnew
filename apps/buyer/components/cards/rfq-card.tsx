'use client';
import React from 'react';

const RFQCard = (props: any) => {
  const { data } = props;

  return (
    <div className="row rfq-container">
      <div
        className={`col-sm-12 col-md-12 col-lg-7 col-xl-8 right-grid1 d-flex`}
      >
        <div className="h-100 p-0">
          <img
            className="p-image"
            src={
              data?.image
                ? data?.image
                : 'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png'
            }
            alt="product"
          />
        </div>
        <div className="d-flex flex-column prod-detail position-relative h-100 p-image w-100 ms-5">
          <div className="d-flex align-items-center">
            <p className="m-0">
              <span
                className={`tit-1 fw-bold ${data?.title ? 'visible' : 'invisible'} ${
                  data.title === 'none' ? 'd-none' : ''
                }`}
              >
                {data?.title ? data?.title : 'RFQ ID: '}{' '}
              </span>
              <span
                className={`tit-2 fw-bold ${
                  data?.title_value ? 'visible' : 'invisible'
                } ${data.title_value === 'none' ? 'd-none' : ''}`}
              >
                {' '}
                {data?.title_value ? data?.title_value : '#xxxxxx'}
              </span>
            </p>
            <div className="ms-5">
              {data?.labels?.map((item2: any) => {
                switch (item2.type) {
                  case 'basic':
                    return (
                      <button
                        key={item2.name}
                        className="basic-button"
                        style={{ marginLeft: '10px' }}
                      >
                        {item2?.name}
                      </button>
                    );
                  case 'success':
                    return (
                      <button
                        key={item2.name}
                        className="active-text"
                        style={{ marginLeft: '10px' }}
                      >
                        {item2?.name}
                      </button>
                    );
                  case 'error':
                    return (
                      <button
                        key={item2.name}
                        className="reject-text"
                        style={{ marginLeft: '10px' }}
                      >
                        {item2?.name}
                      </button>
                    );
                  default:
                    return;
                }
              })}
            </div>
          </div>
          {data?.subtitle1 && (
            <p className="tit-3 mb-0">
              {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
            </p>
          )}

          <div className="container m-0 p-0">
            <div className="row m-0 p-0">
              {data?.items
                ?.filter((item1: any) => item1.index === 0)
                .map((item: any) => (
                  <div className="col-12 col-sm-4 m-0 p-0" key={item.key}>
                    <p className="tit-5">
                      {item?.key}
                      <b>{item.value}</b>
                    </p>
                  </div>
                ))}
            </div>
          </div>
          <div className="container m-0 p-0">
            <div className="row m-0 p-0">
              {data?.items
                ?.filter((item1: any) => item1.index === 1)
                .map((item: any) => (
                  <div className="col-12 col-sm-4 m-0 p-0" key={item.key}>
                    <p className="tit-5">
                      {item?.key}
                      <b>{item.value}</b>
                    </p>
                  </div>
                ))}
            </div>
          </div>
          <div className="container m-0 p-0">
            <div className="row m-0 p-0">
              {data?.items
                ?.filter((item1: any) => item1.index === 2)
                .map((item: any) => (
                  <div className="col-12 col-sm-4 m-0 p-0" key={item.key}>
                    <p className="tit-5">
                      {item?.key}
                      <b>{item.value}</b>
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
      {/* Desktop View */}
      <div
        className={`d-none d-lg-block col-md-12 col-lg-5 col-xl-4 d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
      >
        <div className="h-50 d-flex justify-content-end">
          {data.actions?.map((item: any) => {
            if (item.type === 'outlined') {
              return (
                <button
                  key={item.name}
                  className="btn-internal-1"
                  onClick={item.handler}
                  style={{ marginLeft: '10px' }}
                >
                  {item?.name}
                </button>
              );
            }
          })}
        </div>
        <div className="h-50 info-box w-100">
          {data?.features?.map((item: any) => (
            <div
              key={item.key}
              className="d-flex flex-column justify-content-end align-items-center info-item"
            >
              <p className="tit-6">{item.key}</p>
              <p
                className={`tit-7-b ${
                  item.key === 'Payment Proof' ? 'color-blue' : ''
                }`}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
      {/* Mobile View */}
      <div className="d-lg-none mt-5 col-md-12 col-lg-12 d-flex flex-column justify-space-between position-relative right-grid1">
        <div className="w-100">
          {data?.features?.map((item: any) => (
            <div key={item.key} className="d-flex align-items-center info-item">
              <p className="tit-6">{item.key}</p>
              <p className="tit-7-b">{item.value}</p>
            </div>
          ))}
        </div>
        <div className="d-flex mt-5" style={{ justifyContent: 'flex-end' }}>
          {data.actions?.map((item: any) => {
            if (item.type === 'outlined') {
              return (
                <button
                  key={item.name}
                  className="btn-internal-1"
                  style={{ marginRight: '10px' }}
                >
                  {item.name}
                </button>
              );
            }
          })}
        </div>
      </div>
    </div>
  );
};

export default RFQCard;
