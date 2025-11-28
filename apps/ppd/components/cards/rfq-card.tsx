'use client';
import { PPD_RFQ_OPEN_VIEW_MESSAGE } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';

const RFQCard = (props: any) => {
  const {
    onView,
    onReject,
    data,
    type,
    onCacelQuote,
    onSendReminder,
    onMakePayment,
    onCancel,
    onCancelPORequest,
    onAcceptPo,
    onRequestChange,
    onViewQuote,
    onViewReceivedQuote,
    onViewPreviousQuote,
    index,
    id,
    status,
    isCurrent,
    vehicleId,
  } = props;

  const router = useRouter();

  const handleNavMessage = (item: any) => {
    console.log('item', item);
    trackMixpanelEvent(PPD_RFQ_OPEN_VIEW_MESSAGE);
    if (item?.buyerId) {
      localStorage.setItem(
        'mDetails',
        JSON.stringify({
          buyerId: item?.buyerId,
          name: item?.buyerName,
          image: item?.buyerImage || '',
        })
      );
      router.push('/app/message');
    } else {
      toast.error('No Buyer Exist!');
    }
  };

  return (
    <div className="row rfq-container">
      <div
        className={`col-sm-12 col-md-12 ${
          type === 'cancel' ? 'col-lg-8' : 'col-lg-6'
        } right-grid1 d-flex`}
      >
        <div className="h-100 p-0">
          <img
            className={
              type == 'drivers'
                ? 'driver-image object-fit-cover'
                : 'p-image object-fit-contain '
            }
            src={
              data?.image
                ? data?.image
                : 'https://wtx-cdn.s3.amazonaws.com/img/wtx-logo.png'
            }
            alt="product"
          />
        </div>
        <div className="d-flex flex-column prod-detail position-relative h-100">
          {type === 'drivers' ? (
            <>
              {data?.title ? <p>{data?.title}</p> : ''}
              {data?.title_value ? <p>{data?.title_value}</p> : 'N/A'}
            </>
          ) : (
            <span className="d-flex">
              <span>
                <span
                  className={`tit-1 ${data?.title ? 'visible' : 'invisible'} ${
                    data?.title === 'none' ? 'd-none' : ''
                  }`}
                >
                  {data?.title ? data?.title : 'RFQ ID: '}{' '}
                </span>
                <span
                  className={`tit-2 ${
                    data?.title_value ? 'visible' : 'invisible'
                  } ${data?.title_value === 'none' ? 'd-none' : ''}`}
                >
                  {' '}
                  {data?.title_value ? `${data?.title_value}` : 'N/A'}
                </span>
              </span>
              <span className="ms-4">
                {data?.labels?.map((item2: any) => {
                  switch (item2?.type) {
                    case 'basic':
                      return (
                        <span
                          key={item2.name}
                          className="basic-button mt-sm-0"
                          style={{ marginLeft: '10px' }}
                        >
                          {item2?.name}
                        </span>
                      );
                    case 'success':
                      return (
                        <span key={item2.name} className="text-success">
                          {item2?.name}
                        </span>
                      );
                    case 'error':
                      return (
                        <span
                          key={item2.name}
                          className="text-danger"
                          style={{ marginLeft: '10px' }}
                        >
                          {item2?.name}
                        </span>
                      );
                    default:
                      return;
                  }
                })}
              </span>
            </span>
          )}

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
              <p
                className={`${
                  type === 'drivers_list'
                    ? 'd-xs-flex justify-content-xs-end tit-3 d-sm-flex justify-content-sm-between'
                    : 'tit-3 d-sm-flex justify-content-sm-between'
                }`}
              >
                {data?.subtitle1 ? data?.subtitle1 : 'Product Name'}
                {type === 'vehicle_list' ? (
                  <span className="ps-7">
                    <button className="ms-3 vehicle_status_button">
                      {data?.type}
                    </button>
                  </span>
                ) : (
                  ''
                )}

                {type === 'orders' ? (
                  <button
                    className="ms-md-3 vehicle_status_button"
                    onClick={onView}
                  >
                    {data?.type}
                  </button>
                ) : (
                  ''
                )}

                {type === 'drivers_list' ? (
                  <button className="ms-md-3 vehicle_status_button">
                    {data?.type}
                  </button>
                ) : (
                  ''
                )}
              </p>
              <p className="tit-4">
                {data?.subtitle2 ? data?.subtitle2 : ''}
                {data?.subtitle2_value ? data?.subtitle2_value : ''}
              </p>
            </>
          )}

          {type === 'vehicle_list' ? (
            <div>
              {data?.items?.map((item: any, index: number) => (
                <div key={index}>
                  <p className="tit-5">{item?.key}</p>
                  <p>{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={`${type === 'previous_version_list' ? 'mb-4' : ''} ${
                type === 'orders' || type === 'drivers_list'
                  ? ''
                  : 'position-absolute bottom-0'
              }`}
            >
              {data?.items?.map((item: any, index: number) => (
                <p className="tit-5" key={index}>
                  {item?.key}
                  <b
                    className={`${
                      item.key === 'Reason to Cancel: ' ? 'color-red' : ''
                    }`}
                  >
                    {item.key === 'Reason to Cancel: ' && item?.isShowBtn ? (
                      <span>
                        {item.value.slice(0, 20)} ...{' '}
                        <span
                          onClick={() => onCancel()}
                          className="color-blue text-decoration-underline cursor-pointer"
                        >
                          View More
                        </span>
                      </span>
                    ) : (
                      item?.value || 'N/A'
                    )}
                  </b>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Desktop View */}
      <div
        className={`d-none d-lg-block col-md-12 ${
          type === 'cancel' ? 'col-lg-4' : 'col-lg-6'
        } d-flex flex-column justify-space-between position-relative right-grid1 p-0`}
      >
        {type === 'invite' && (
          <div className="d-flex justify-content-between">
            <p className="change-request-text">{data?.change_request}</p>
            <div className='d-flex gap-3'>

             {/* <button className="btn-internal-1" onClick={onCacelQuote}>
              Cancel Quote
            </button> */}
            <button className="btn-internal-1" onClick={onView}>
              View Quote
            </button>
            </div>
          </div>
        )}
        {/* {type === 'invite' && (
          <div className="d-flex justify-content-end">
            <button className="btn-internal-1" onClick={onView}>
              View Quote
            </button>
          </div>
        )} */}
        {type === 'drivers' && (
          <div className="d-flex justify-content-end">
            {isCurrent ? (
              <button
                className="vehicle_status_button"
                style={{ marginRight: '10px' }}
              >
                Current
              </button>
            ) : (
              ''
            )}
          </div>
        )}
        {type === 'vehicles' && (
          <div className=" d-flex justify-content-end">
            {isCurrent ? (
              <button
                className="vehicle_status_button"
                style={{ marginRight: '10px' }}
              >
                Current
              </button>
            ) : (
              ''
            )}
          </div>
        )}
        {type === 'cancel' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-3" style={{ marginRight: '10px' }}>
              Cancelled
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
        {type === 'cancelled-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'orders' && (
          <div className="d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
        {type === 'open' && (
          <div className="h-50 d-flex justify-content-end">
            {/* <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Send Quote
            </button> */}
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            {!data?.isExpired && (
              <button
                className="btn-internal-1"
                key={index}
                // style={{ marginRight: '10px' }}
                onClick={onView}
                id={id}
              >
                Send Quote
              </button>
            )}
          </div>
        )}
        {type === 'cancel-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
            <button
              onClick={() => onCancelPORequest()}
              className="btn-accept"
              style={{ marginRight: '10px' }}
            >
              Accept
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'po_requests' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              onClick={() => {
                onAcceptPo();
              }}
              className="btn-accept"
              style={{ marginRight: '10px' }}
            >
              Accept
            </button>
            <button
              onClick={() => onRequestChange()}
              className="btn-reject"
              style={{ marginRight: '10px' }}
            >
              Request Change
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'accepted-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
            <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Track Status
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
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
        {type === 'completed-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'incoming-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              onClick={onSendReminder}
              style={{ marginRight: '10px' }}
            >
              Send Reminder
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1">View Invoice</button>
          </div>
        )}
        {type === 'completed-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1">View Invoice</button>
          </div>
        )}
        {type === 'outgoing-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1" onClick={onMakePayment}>
              Make Payment
            </button>
          </div>
        )}
        {type === 'applied' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              onClick={onViewQuote}
              style={{ marginRight: '10px' }}
            >
              View Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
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
        {type === 'applied_2' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Send Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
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
        {type === 'posted' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onViewReceivedQuote}
            >
              View Received Quote
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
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
        {type === 'vehicle_list' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              onClick={() => props.onDiscontinue()}
              style={{ marginRight: '10px' }}
            >
              {data.type === 'InActive' ? 'Continue' : 'Discontinue'}
            </button>
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'drivers_list' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              // style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
        {type === 'posted_received_quotation' && (
          <div className="h-50  postReceivedCon">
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
              style={{ marginRight: '10px' }}
              onClick={onViewPreviousQuote}
            >
              Previous Quotes
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
              // onClick={onView}
            >
              Message
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              // onClick={onView}
            >
              View Quote
            </button>
          </div>
        )}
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
        {/* new-chat type only shows generic actions, no specific buttons needed */}

        {/* Generic Actions Rendering */}
        {data?.actions && data.actions.length > 0 && (
          <div className="h-50 d-flex justify-content-end align-items-center">
            {data.actions.map((action: any, actionIndex: number) => (
              <button
                key={actionIndex}
                className={
                  action.type === 'outlined'
                    ? 'btn-internal-1'
                    : action.type === 'filled'
                    ? 'btn-internal-2'
                    : 'btn-internal-1'
                }
                style={{ marginRight: actionIndex < data.actions.length - 1 ? '10px' : '0' }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (action.handler) {
                    action.handler();
                  }
                }}
              >
                {action.name}
              </button>
            ))}
          </div>
        )}

        <div className="h-50 info-box w-100">
          {data?.features?.map((item: any, index: number) => (
            <div
              key={index}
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
          {data?.features?.map((item: any, index: number) => (
            <div key={index} className="d-flex align-items-center info-item px-2 px-md-0">
              <p className="tit-6">{item.key}</p>
              <p className="tit-7-b">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Generic Actions Rendering for Mobile */}
        {data?.actions && data.actions.length > 0 && (
          <div className="d-flex mt-5 justify-content-end">
            {data.actions.map((action: any, actionIndex: number) => (
              <button
                key={actionIndex}
                className={
                  action.type === 'outlined'
                    ? 'btn-internal-1'
                    : action.type === 'filled'
                    ? 'btn-internal-2'
                    : 'btn-internal-1'
                }
                style={{ marginRight: actionIndex < data.actions.length - 1 ? '10px' : '0' }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (action.handler) {
                    action.handler();
                  }
                }}
              >
                {action.name}
              </button>
            ))}
          </div>
        )}

        {/* {type === 'change_request' && (
          <div className="d-flex justify-content-between mt-5">
            <p className="change-request-text">Change request recieved</p>
            <button className="btn-internal-1" onClick={onView}>
              View Quote
            </button>
          </div>
        )} */}
        {type === 'invite' && (
          <div className="d-flex justify-content-between">
            <p className="change-request-text">{data?.change_request}</p>
<div className='d-flex gap-3'>

             {/* <button className="btn-internal-1" onClick={onCacelQuote}>
              Cancel Quote
            </button> */}
            <button className="btn-internal-1" onClick={onView}>
              View Quote
            </button>
            </div>
          </div>
        )}

        {type === 'cancel' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-3">Cancelled</button>
            </div>
            <div>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'cancelled-po' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'incoming-payment' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" onClick={onSendReminder}>
                Send Reminder
              </button>
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1">View Invoice</button>
            </div>
          </div>
        )}
        {type === 'completed-payment' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" onClick={onSendReminder}>
                Send Reminder
              </button>
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1">View Invoice</button>
            </div>
          </div>
        )}
        {type === 'outgoing-payment' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onMakePayment}>
                Make Payment
              </button>
            </div>
          </div>
        )}
        {type === 'open' && (
          <div
            className="d-flex mt-5  px-md-0"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              {/* <button className="btn-internal-2">Send Quote</button> */}
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              {!data?.isExpired && (
                <button className="btn-internal-1" onClick={onView}>
                  Send Quote
                </button>
              )}
            </div>
          </div>
        )}
        {type === 'cancel-po' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" style={{ color: '#00A162' }}>
                Available
              </button>
              <button
                onClick={() => onCancelPORequest()}
                className="btn-accept ms-2"
                style={{ marginRight: '10px' }}
              >
                Accept
              </button>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'po_requests' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button
                onClick={() => {
                  onAcceptPo();
                }}
                className="btn-accept"
                style={{ marginRight: '10px' }}
              >
                Accept
              </button>
              <button
                onClick={() => onRequestChange()}
                className="btn-reject"
                style={{ marginRight: '10px' }}
              >
                Request Change
              </button>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1 mt-2" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'accepted-po' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" style={{ color: '#00A162' }}>
                Available
              </button>
              <button className="btn-internal-2 ms-2">Track Status</button>
              <button
                className="btn-internal-1"
                style={{ margin: '0px 10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'completed-po' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" style={{ color: '#00A162' }}>
                Available
              </button>
              <button
                className="btn-internal-1"
                style={{ margin: '0px 10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'applied' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" onClick={onViewQuote}>
                View Quote
              </button>
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'applied_2' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2">Send Quote</button>
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'posted' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-2" onClick={onViewReceivedQuote}>
                View Received Quote
              </button>
            </div>
            <div>
              <button
                className="btn-internal-1"
                style={{ marginRight: '10px' }}
                onClick={() => handleNavMessage(data)}
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'drivers' && (
          <div className="d-flex justify-content-start">
            {status === 'active' ? (
              <button
                className="vehicle_status_button"
                style={{ marginRight: '10px' }}
              >
                Current
              </button>
            ) : (
              ''
            )}
          </div>
        )}
        {type === 'vehicles' && (
          <div className="d-flex justify-content-start">
            {status !== '' ? (
              <button
                className="vehicle_status_button"
                style={{ marginRight: '10px' }}
              >
                Current
              </button>
            ) : (
              ''
            )}
          </div>
        )}
        {type === 'orders' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'vehicle_list' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => props.onDiscontinue()}
            >
              Discontinue
            </button>
            <button className="btn-internal-1" onClick={onView}>
              View Details
            </button>
          </div>
        )}
        {type === 'drivers_list' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
            </div>
          </div>
        )}
        {type === 'previous_version_list' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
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
        {type === 'posted_received_quotation' && (
          <div className="h-50  postReceivedCon">
            <button className="btn-accept" style={{ marginRight: '10px' }}>
              Accept
            </button>
            <button className="btn-reject" style={{ marginRight: '10px' }}>
              Reject
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onViewPreviousQuote}
            >
              Previous Quotes
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={() => handleNavMessage(data)}
            >
              Message
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              View Quote
            </button>
          </div>
        )}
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
        {/* new-chat type only shows generic actions, no specific buttons needed */}
      </div>
    </div>
  );
};

export default RFQCard;
