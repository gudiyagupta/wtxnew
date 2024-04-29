'use client';
import React from 'react';

const RFQCard = (props: any) => {
  const { onView, onReject, data, type, onSendQuote, index } = props;

  return (
    <div className={`${index < 1 ? "card_first_item" : ""} row rfq-container` }>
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
            <span>
              {type === 'on-going-rfq' ? (
                <>
                  {index < 1 ? (
                    <>
                      <>
                        <button className="btn btn-danger mx-3">
                          {data?.btn_value ? data?.btn_value : ''}
                        </button>
                        <button className="btn btn-info mx-1">
                          New Updates
                        </button>
                      </>
                    </>
                  ) : index < 2 ? (
                    <button className="btn btn-danger mx-4">
                      {data?.btn_value ? data?.btn_value : ''}
                    </button>
                  ) : (
                    <button className="btn btn-success mx-4">Open Rfq</button>
                  )}
                </>
              ) : type === 'accepted-rfq' ? (
                <>
                  {index < 1 ? (
                    <>
                      <>
                        <button className="btn btn-danger mx-3">
                          {data?.btn_value ? data?.btn_value : ''}
                        </button>
                        <button className="btn btn-internal-6 mx-1">
                          PO Received
                        </button>
                      </>
                    </>
                  ) : index < 2 ? (
                    <button className="btn btn-danger mx-4">
                      {data?.btn_value ? data?.btn_value : ''}
                    </button>
                  ) : (
                    <button className="btn btn-success mx-4">Open Rfq</button>
                  )}
                </>
              ) : type === 'rejected-rfq' ? (
                <>
                  {index < 2 ? (
                    <button className="btn btn-danger mx-4">
                      {data?.btn_value ? data?.btn_value : ''}
                    </button>
                  ) : (
                    <button className="btn btn-success mx-4">Open Rfq</button>
                  )}
                </>
              ) :
              ' '}
            </span>
          </p>
          {type === 'invited-rfq' || type === 'on-going-rfq' || type === 'accepted-rfq' || type === 'rejected-rfq' ? (
            <>
              <p className="tit-3">
                {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
              </p>
              <p className="tit-9 mb-3">
                {data?.subtitle2 ? data?.subtitle2 : 'Quantity Ordered:'}
                {data?.subtitle2_value ? data?.subtitle2_value : '1000Units'}
                &nbsp;&nbsp;&nbsp;&nbsp;
                {data?.subtitle3 ? data?.subtitle3 : 'Quantity Ordered:'}
                {data?.subtitle3_value ? data?.subtitle3_value : '1000Units'}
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
        {type === 'open-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              Send Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
        {type === 'invited-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              Send Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
        {type === 'on-going-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
        {type === 'accepted-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
         {type === 'rejected-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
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

        {type === 'open-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              Send Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
        {type === 'invited-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              Send Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
          {type === 'on-going-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
         {type === 'accepted-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button>
          </div>
        )}
        {type === 'rejected-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onSendQuote}
            >
              View Quote
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RFQCard;
