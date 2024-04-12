'use client';
import React from 'react';

const RFQCard = (props: any) => {
  const {
    onView,
    onReject,
    data,
    type,
    onSendReminder,
    onMakePayment,
    onCancel,
    onCancelPORequest,
    onAcceptPo,
    onRequestChange,
    onViewQuote,
    onViewReceivedQuote,
    onViewPreviousQuote,
  } = props;

  const isAvailable = parseInt('' + Math.random() * 100);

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
                          onClick={() => onCancel()}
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
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
        {type === 'drivers' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-accept"
              style={{ marginRight: '10px', borderRadius: '38px' }}
            >
              Available
            </button>
          </div>
        )}
        {type === 'vehicles' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
          </div>
        )}
        {type === 'cancel' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-3" style={{ marginRight: '10px' }}>
              Cancelled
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
        {type === 'cancelled-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              View Details
            </button>
          </div>
        )}
        {type === 'orders' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-3"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>

            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onView}
            >
              Print Invoice
            </button>
          </div>
        )}
        {type === 'open' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Send Quote
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
        {type === 'completed-po' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
        {type === 'incoming-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              onClick={onSendReminder}
              style={{ marginRight: '10px' }}
            >
              Send Reminder
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              // onClick={onView}
            >
              View Invoice
            </button>
          </div>
        )}
        {type === 'completed-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              // onClick={onView}
            >
              View Invoice
            </button>
          </div>
        )}
        {type === 'outgoing-payment' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
            </button>
            <button
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
              onClick={onMakePayment}
            >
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
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
        {type === 'applied_2' && (
          <div className="h-50 d-flex justify-content-end">
            <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Send Quote
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
        {type === 'posted' && (
          <div className="h-50 d-flex justify-content-end">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px' }}
              onClick={onViewReceivedQuote}
            >
              View Received Quote
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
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
        {type === 'vehicle_list' && (
          <div className="h-50 d-flex justify-content-end">
            {isAvailable < 50 ? (
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#00A162' }}
              >
                Available
              </button>
            ) : (
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#FF3344' }}
              >
                Not Available
              </button>
            )}

            <button
              className="btn-internal-1"
              onClick={() => props.onDiscontinue()}
              style={{ marginRight: '10px' }}
            >
              Discontinue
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
        {type === 'drivers_list' && (
          <div className="h-50 d-flex justify-content-end">
            {isAvailable < 50 ? (
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#00A162' }}
              >
                Available
              </button>
            ) : (
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#FF3344' }}
              >
                Not Available
              </button>
            )}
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
              >
                Message
              </button>
              <button className="btn-internal-1" onClick={onView}>
                View Details
              </button>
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
              <button className="btn-internal-1" style={{ margin: '0px 10px' }}>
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
              <button className="btn-internal-1" style={{ margin: '0px 10px' }}>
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
          <div className="h-50 d-flex justify-content-start">
            <button
              className="btn-accept"
              style={{ marginRight: '10px', borderRadius: '38px' }}
            >
              Available
            </button>
          </div>
        )}
        {type === 'vehicles' && (
          <div className="h-50 d-flex justify-content-start">
            <button
              className="btn-internal-2"
              style={{ marginRight: '10px', color: '#00A162' }}
            >
              Available
            </button>
          </div>
        )}
        {type === 'orders' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#00A162' }}
              >
                Available
              </button>
            </div>
            <div>
              <button className="btn-internal-1">Print Invoice</button>
            </div>
          </div>
        )}
        {type === 'vehicle_list' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#00A162' }}
              >
                Available
              </button>
            </div>
            <div>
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
          </div>
        )}
        {type === 'drivers_list' && (
          <div
            className="d-flex mt-5"
            style={{ justifyContent: 'space-between' }}
          >
            <div>
              <button
                className="btn-internal-2"
                style={{ marginRight: '10px', color: '#00A162' }}
              >
                Available
              </button>
            </div>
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
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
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
        
      </div>
    </div>
  );
};

export default RFQCard;
