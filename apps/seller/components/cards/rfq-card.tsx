'use client';
import React from 'react';

const RFQCard = (props: any) => {
  const {
    onView,
    onReject,
    data,
    type,
    
  } = props;

  const isAvailable = parseInt('' + Math.random() * 100);

  return (
    <div className="row rfq-container">
      <div
        className={`col-sm-12 col-md-12 ${
          type === 'cancel' ? 'col-lg-8' : 'col-lg-5'
        } right-grid1 d-flex`}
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
        <div className="d-flex flex-column prod-detail position-relative h-100">
          <p>
            <span
              className={`tit-1 ${data?.title ? 'visible' : 'invisible'} ${
                data.title === 'none' ? 'd-none' : ''
              }`}
            >
              {data?.title ? data?.title : 'RFQ ID: '}{' '}
            </span>
            <span
              className={`tit-2 ${
                data?.title_value ? 'visible' : 'invisible'
              } ${data.title_value === 'none' ? 'd-none' : ''}`}
            >
              {' '}
              {data?.title_value ? data?.title_value : '#xxxxxx'}
            </span>
          </p>
          {type === 'previous_version_list' ? (
            <>
              <p className="tit-4 m-0">
                {data?.subtitle2 ? data?.subtitle2 : 'Quantity Ordered:'}
                {data?.subtitle2_value ? data?.subtitle2_value : '1000Units'}
              </p>
              <p className="tit-3">
                {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
              </p>
            </>
          ) : (
            <>
              <p className="tit-3">
                {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
              </p>
              <p className="tit-4">
                {data?.subtitle2 ? data?.subtitle2 : ''}
                {data?.subtitle2_value ? data?.subtitle2_value : ''}
              </p>
            </>
          )}

          <div
            className={`${
              type === 'previous_version_list' ? 'mb-4' : ''
            } position-absolute bottom-0`}
          >
            {data?.items?.map((item: any) => (
              <>
                <p className="tit-5">
                  {item?.key}
                  <b
                    className={`${
                      item.key === 'Reason to Cancel: ' ? 'color-red' : ''
                    }`}
                  >
                    {item.key === 'Reason to Cancel: ' ? (
                      <span>
                        {item.value.slice(0, 20)} ...{' '}
                        <span
                        //   onClick={() => onCancel()}
                          className="color-blue text-decoration-underline cursor-pointer"
                        >
                          View More
                        </span>
                      </span>
                    ) : (
                      item.value
                    )}
                  </b>
                </p>
              </>
            ))}
          </div>
        </div>
      </div>
      {/* Desktop View */}
      <div
        className={`d-none d-lg-block col-md-12 ${
          type === 'cancel' ? 'col-lg-4' : 'col-lg-7'
        } d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
      >
        {type === 'invite' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-accept" style={{ marginRight: '10px' }}>
              Accept
            </button>
            <button
              className="btn-reject"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Reject
            </button>
            <button
              className="btn-internal-1"
              // style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
       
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
        {type === 'invite' && (
          <div className="d-flex mt-5" style={{ justifyContent: 'flex-end' }}>
            <div>
              <button className="btn-accept" style={{ marginRight: '10px' }}>
                Accept
              </button>
              <button className="btn-reject" style={{ marginRight: '10px' }}>
                Reject
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RFQCard;
