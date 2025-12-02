'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

import Star from '../star/star';
import MatchLabel from './BestMatch';
import Tooltip from '../tooltip/DynamicTooltip';

const RFQCard = (props: any) => {
  const { data, supportLogo } = props;
  const router = useRouter();
 const getClass = () => {
    switch (data?.matchScore?.score) {
      case "best":
        return "bg-badge-best";
      case "second":
        return "bg-badge-second";
      case "third":
        return "bg-badge-third";
      default:
        return "bg-badge-default";
    }
  };
  
  // Add highlight class for new/updated quotes
  const highlightClass = data?.highlight ? "rfq-card-highlighted" : "";
  
  return (
    <div className={`row rfq-container ${getClass()} ${highlightClass} mb-3 px-4`}>
      <div
        className={`col-sm-12 col-md-12 col-lg-8 col-xl-7 right-grid1 d-flex`}
      >
        <div className="h-100 p-0">
          <img
            onError={({ currentTarget }) => {
              currentTarget.onerror = null; // prevents looping
              currentTarget.src =
                'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
            }}
            src={
              data?.image ||
              'https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png'
            }
            alt="Grocery Ecommerce Template"
            className={
              supportLogo ? 'purchase-order-img' : 'p-image object-fit-contain'
            }
          />
        </div>
        <div className="d-flex flex-column prod-detail position-relative h-100 p-image w-100 ms-5">
          <div className="d-flex align-items-center">
            <p className="m-0">
              <span
                className={`tit-1 fw-bold ${data?.title ? 'visible' : 'invisible'
                  } ${data.title === 'none' ? 'd-none' : ''}`}
              >
                {data?.title ? data?.title : 'RFQ ID: '}{' '}
              </span>
              <span
                className={`tit-2 fw-bold ${data?.title_value ? 'visible' : 'invisible'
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
        {
    data?.matchScore?.score && (
    <div className="d-flex align-items-center gap-1">
      <MatchLabel
        key={data.matchScore.score + data.matchScore.text} // ✅ ensures re-render
        type={data?.matchScore?.score}
        text={data?.matchScore?.text}
      />
   
        <Tooltip>
          {data.tooltipText}
        </Tooltip>
  
    </div>
  )
}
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
                  <div
                    className="col-12 col-md-6 col-lg-6 col-xl-6 m-0 p-0"
                    key={item.key}
                  >
                    <p className="tit-5">
                      {item?.key}
                      {item.key === 'Product Rating: ' ? (
                        <Star rating={3} maxRating={5} />
                      ) : (
                        <b>{item.value}</b>
                      )}
                      {item.verified && (
                        <img
                          className="verified-icon"
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kz2p9q1mkpo.png"
                          alt="verified"
                        />
                      )}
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
                  <div
                    className="col-12 col-md-6 col-lg-6 col-xl-6 m-0 p-0"
                    key={item.key}
                  >
                    <p className="tit-5">
                      {item?.key}
                      <b
                        className={`${item.key === 'Product Name: ' ? 'cursor-pointer' : ''
                          }`}
                        onClick={() => {
                          if (item.key === 'Product Name: ') {
                            window.location.href = `/product/${data.productId}`;
                            // GTI
                            // routerr.push(`/product/${data.productId}`)
                          }
                        }}
                      >
                        {item.value}
                      </b>
                    </p>
                  </div>
                ))}
            </div>
          </div>
          <div className="container m-0 p-0">
            <div className="row m-0 p-0">
              {data?.items
                ?.filter((item1: any) =>
                  item1.index === 2 &&
                  !(item1.key === 'Product Rating: ' && Number(item1.value) === 0))
                .map((item: any) =>
                (
                  <div
                    className="col-12 col-md-6 col-lg-6 col-xl-6 m-0 p-0"
                    key={item.key}
                  >
                    <p className="tit-5 d-flex align-items-center">
                      {item?.key}
                      {item.key === 'Product Rating: ' && item?.value > 0 ? (
                        <span className="font-size-16 p-0 m-0">
                          <Star rating={item?.value} maxRating={5} />
                        </span>
                      ) : (
                        <>
                          <b>{item.value}</b>
                        </>
                      )}
                    </p>
                  </div>
                )
                )}
            </div>
          </div>
        </div>
      </div>
      {/* Desktop View */}
      <div
        className={`d-none d-lg-block col-md-12 col-lg-4 col-xl-5 d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
      >
        <div className="h-50 d-flex justify-content-end">
          {data.actions?.map((item: any) => {
            if (item.type === 'outlined') {
              return (
                <button
                  key={item.name}
                  className={`btn-internal-1 ${props.tabtype === 'Gox' ? 'gox-padding' : ''
                    }`}
                  // className="btn-internal-1"
                  onClick={item.handler}
                  style={{ marginLeft: '10px' }}
                >
                  {item?.name}
                </button>
              );
            }
          })}
        </div>
        {data.successText && (
          <p className="active-text text-right">{data.successText}</p>
        )}

        <div className="h-50 info-box w-100">
          {data?.features?.map((item: any) => (
            <div
              key={item.key}
              className="d-flex flex-column justify-content-end align-items-center info-item"
            >
              <p className="tit-6">{item.key}</p>
              <p
                className={`tit-7-b ${item.key === 'Payment Proof' ? 'color-blue' : ''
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
        <div className="d-flex mt-2" style={{ justifyContent: 'flex-end' }}>
          {data.actions?.map((item: any) => {
            if (item.type === 'outlined') {
              return (
                <button
                  key={item.name}
                  className={`btn-internal-1 ${props.tabtype === 'Gox' ? 'gox-padding' : ''
                    }`}
                  style={{ marginRight: '10px' }}
                  onClick={item.handler}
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
