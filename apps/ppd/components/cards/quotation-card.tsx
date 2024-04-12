import React from 'react';

const QuotationCard = (props: any) => {
  const {
    onView,
    data,
    type,
  } = props;
  return (
    <div className="row rfq-container">
      <div
        className={`col-sm-12 col-md-12 ${
          type === 'cancel' ? 'col-lg-8' : 'col-lg-5'
        } right-grid1 d-flex`}
      >
        <div className="h-100">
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
          <p className='m-0 mt-5'>
            <span className={`tit-1 ${data?.title ? 'visible' : 'invisible'}`}>
              {data?.title ? data?.title : 'RFQ ID: '}{' '}
            </span>
            <span className={`tit-2 ${data?.title ? 'visible' : 'invisible'}`}>
              {' '}
              {data?.title_value ? data?.title_value : '#xxxxxx'}
            </span>
          </p>

          <p className="tit-4 m-0">
            {data?.subtitle2 ? data?.subtitle2 : ''}
            {data?.subtitle2_value ? data?.subtitle2_value : ''}
          </p>
          <p className="tit-3">
            {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
          </p>
          <div
            className="position-absolute bottom-0 mb-5"
          >
            {data?.items?.map((item: any) => (
              <>
                <p className="tit-5">
                  {item?.key}
                  <b>{item.value}</b>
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
        {type === 'previous_quotation_details' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Quote
            </button>
          </div>
        )}
        {type === 'view_version' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              Resend
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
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
        {type === 'previous_quotation_details' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Quote
            </button>
          </div>
        )}
        {type === 'view_version' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              Resend
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuotationCard;
