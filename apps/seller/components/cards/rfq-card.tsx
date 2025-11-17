'use client';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/seller/assets';
import { useRouter } from 'next/navigation';
import React from 'react';

const RFQCard = (props: any) => {
  const {
    onView,
    onReject,
    data,
    type,
    key,
    onSendQuote,
    onCacelQuote,
    onSendMessage,
    handlePlaceTrackOrder,
    index,
    status,
    onSubmitInvitedQuote,
  } = props;
  const router = useRouter();
  return (
    <div
      key={key}
      className={`${index < 1 ? 'card_first_item' : ''} row rfq-container`}
    >
      <div
        className={`col-sm-12 col-md-12 ${
          type === 'cancel' ? 'col-lg-8' : 'col-lg-6'
        } right-grid1 d-flex`}
      >
        <div className="h-100 p-0">
          <img
            // onError={({ currentTarget }) => {
            //   currentTarget.onerror = null; // prevents looping
            //   currentTarget.src =
            //   NO_IMAGE_AVAILABLE_ICON;
            // }}
            src={
              data?.image ||
              NO_IMAGE_AVAILABLE_ICON
            }
            className={`object-fit-contain ${
              props?.status === 'seller-ongoing-rfq'
                ? 'rfq-seller-image'
                : 'p-image'
            }`}
            alt="product"
          />
        </div>
        <div className="d-flex flex-column prod-detail justify-content-between h-100">
          <div className="d-flex">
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
              {data?.title_value ? `${data?.title_value}` : 'xxxxxx'}
            </span>
            <span className="ms-5 d-flex gap-2">
              {data?.labels?.map((item2: any) => {
                switch (item2?.type) {
                  case 'basic':
                    return (
                      <span key={item2.name} className="basic-button mt-sm-0">
                        {item2?.name}
                      </span>
                    );
                  case 'success':
                    return (
                      <span key={item2.name} className="text-success fw-bold">
                        {item2?.name}
                      </span>
                    );
                  case 'error':
                    return (
                      <span key={item2.name} className="text-danger">
                        {item2?.name}
                      </span>
                    );
                  default:
                    return;
                }
              })}
            </span>
            <div className="status-btn d-flex">
              {type === 'on-going-rfq' ? (
                <>
                  {data?.btn_value === 'Invited' ? (
                    <button className="btn btn-danger mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  ) : (
                    <button className="btn btn-success mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  )}
                </>
              ) : type === 'accepted-rfq' ? (
                <>
                  {data?.btn_value === 'Invited' ? (
                    <button className="btn btn-danger mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  ) : (
                    <button className="btn btn-success mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  )}
                </>
              ) : type === 'rejected-rfq' ? (
                <>
                  {/* {index < 2 ? (
                    <button className="btn btn-danger mx-4">
                      {data?.btn_value ? data?.btn_value : ''}
                    </button>
                  ) : (
                    <button className="btn btn-success mx-4">Open RFQ</button>
                  )} */}
                  {data?.btn_value === 'Invited' ? (
                    <button className="btn btn-danger mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  ) : (
                    <button className="btn btn-success mx-2">
                      {data?.btn_value} RFQ
                    </button>
                  )}
                </>
              ) : (
                ' '
              )}
              {data?.isSampleOrder && (
                <button
                  className="bg-light-info border-0 btn mx-2 opacity-100 text-black"
                  disabled
                >
                  Sample Product
                </button>
              )}
            </div>
          </div>
          <div>
            {type === 'invited-rfq' ||
            type === 'on-going-rfq' ||
            type === 'accepted-rfq' ||
            type === 'rejected-rfq' ? (
              <>
                <p className="tit-3">
                  {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
                </p>
                <p className="tit-9 mb-3">
                  {data?.subtitle2 ? data?.subtitle2 : 'Quantity Ordered:'}
                  {data?.subtitle2_value ? data?.subtitle2_value : '1000Units'}
                
                  

                  &nbsp;&nbsp;&nbsp;&nbsp;
                  {/* amount */}
                  {/* don't show amount for open RFQ of type on-going-rfq / accepted-rfq */}
                  {!(
                    (type === 'accepted-rfq' || type === 'on-going-rfq') &&
                    data?.btn_value === 'Open'
                  ) && (
                    <>
                      {data?.subtitle3 ? data?.subtitle3 : 'Quantity Ordered:'}
                      {data?.subtitle3_value ? data?.subtitle3_value : 'N/A'}
                    </>
                  )}
                </p>
                {
                   (type === 'accepted-rfq' ||
               type === 'rejected-rfq' ) &&
                <p className="tit-9 mt-1 mb-1">
                    {data?.subtitle4 ? `${data?.subtitle4}: ` : ''}
                      {data?.subtitle4_value ? data?.subtitle4_value : ''}
                  </p>
                }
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
          </div>
          <div
            className={`${
              type === 'previous_version_list' ? 'mb-4' : ''
            } bottom-0`}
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
          type === 'cancel' ? 'col-lg-4' : 'col-lg-6'
        } d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
      >
        {type === 'open-rfq' && !data?.isExpired && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={() => {
                onSendQuote(1);
              }}
            >
              Send Quote
            </button>
          </div>
        )}
        {type === 'invited-rfq' && !data?.isExpired && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
            >
              Send Quote
            </button>
            {/* <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button> */}
          </div>
        )}
        {type === 'on-going-rfq' && (
          <div className="h-50 d-flex justify-content-end">
              {/* <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onCacelQuote}
            >
              Cancel Quote
            </button> */}
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => {
                onSendMessage();
                router.push('/app/message');
              }}
            >
              Message
            </button>
          </div>
        )}
        {type === 'accepted-rfq' && (
          <div className="h-50 d-flex justify-content-end">
            {data?.orderStatus === 'OPEN' && (
              <button
                className={`btn-track-order ${
                  data?.trackerData?.isPayed === true ||
                  data?.trackerData?.trackerOrderStatus ===
                    'Payment_Initiated' ||
                  data?.trackerData?.trackerOrderStatus === 'Payment_initiated'
                    ? 'btn_green'
                    : 'btn_red'
                }`}
                style={{ marginRight: '10px' }}
                onClick={() => handlePlaceTrackOrder(data)}
              >
                {data?.trackerData?.isPayed === true
                  ? 'Tracker Order Placed'
                  : data?.trackerData?.trackerOrderStatus ===
                      'Payment_Initiated' ||
                    data?.trackerData?.trackerOrderStatus ===
                      'Payment_initiated'
                  ? 'Tracker Payment Initiated'
                  : 'Place Tracker Order'}
              </button>
            )}
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => {
                onSendMessage();
              }}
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
              onClick={() => onSendQuote(1)}
            >
              View Details
            </button>
          </div>
        )}
        {/* Generic actions rendering for new chat modal - Desktop */}
        {data?.actions && data.actions.length > 0 && (
          <div className="h-50 d-flex justify-content-end">
            {data.actions.map((action: any, actionIndex: number) => (
              <button
                key={actionIndex}
                className="btn-internal-2"
                style={{ marginRight: '10px' }}
                onClick={action.handler}
              >
                {action.name}
              </button>
            ))}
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
      <div className="d-lg-none mt-5 col-md-12 col-lg-12 d-flex flex-column justify-space-between position-relative right-grid1 px-3 px-md-0">
        <div className="w-100">
          {data?.features?.map((item: any) => (
            <div key={item.key} className="d-flex align-items-center info-item">
              <p className="tit-6">{item.key}</p>
              <p className="tit-7-b">{item.value}</p>
            </div>
          ))}
        </div>

        {type === 'open-rfq' && !data?.isExpired && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={() => {
                onSendQuote(1);
              }}
            >
              Send Quote
            </button>
          </div>
        )}
        {type === 'invited-rfq' && !data?.isExpired && (
          <div className="h-50 d-flex justify-content-end ">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
            >
              Send Quote
            </button>
            {/* <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onReject}
            >
              Message
            </button> */}
          </div>
        )}
        {type === 'on-going-rfq' && (
          <div className="h-50 d-flex justify-content-end mt-2">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onCacelQuote}
            >
              Cancel Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => {
                onSendMessage();
              }}
            >
              Message
            </button>
          </div>
        )}
        {type === 'accepted-rfq' && (
          <div className="h-50 d-flex justify-content-end mt-2 mt-md-0 px-2 px-md-0 ">
            {data?.orderStatus === 'OPEN' && (
              <button
                className={`btn-track-order ${
                  data?.trackerData?.isPayed === true ? 'btn_green' : 'btn_red'
                } `}
                style={{ marginRight: '10px' }}
                onClick={() => handlePlaceTrackOrder()}
                // disabled={data?.orderStatus!=="OPEN"}
              >
                {data?.trackerData?.isPayed === true
                  ? 'Tracker Order Placed'
                  : 'Place Tracker Order'}
              </button>
            )}
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => onSendQuote(1)}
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
              onClick={() => onSendQuote(1)}
            >
              View Details
            </button>
          </div>
        )}
        {/* Generic actions rendering for new chat modal */}
        {data?.actions && data.actions.length > 0 && (
          <div className="h-50 d-flex justify-content-end">
            {data.actions.map((action: any, actionIndex: number) => (
              <button
                key={actionIndex}
                className="btn-internal-2"
                style={{ marginRight: '10px' }}
                onClick={action.handler}
              >
                {action.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RFQCard;
