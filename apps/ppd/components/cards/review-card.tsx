import React from 'react';
import Star from '../star/star';

const RFQCard = (props: any) => {
  const { onView, data, type, isSeller } = props;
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
          <p className="tit-3 mb-1">
            {isSeller ? 'Seller Name' : 'Carrier Name'}
          </p>
          <Star rating={4} maxRating={5} />
          <div className="mt-3">
            <p className="tit-5" style={{ color: '#616161' }}>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
              at arcu dignissim, tempus nulla mollis, suscipit libero. Aliquam
              ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc
              at sem
            </p>
          </div>
        </div>
      </div>
      {/* Desktop View */}
      <div
        className={`d-none d-lg-block col-md-12 ${
          type === 'cancel' ? 'col-lg-4' : 'col-lg-7'
        } d-flex flex-column justify-space-between position-relative right-grid1`}
      >
        <div className="h-50 d-flex justify-content-end">
          <p className="review-time">8/02/24 | 12: 34 PM</p>
        </div>
      </div>
      {/* Mobile View */}
      <div className="d-lg-none mt-5 col-md-12 col-lg-12 d-flex flex-column justify-space-between position-relative right-grid1">
        <div
          className="d-flex mt-5"
          style={{ justifyContent: 'space-between' }}
        >
          <div className="h-50 d-flex justify-content-end">
            <p className="review-time">8/02/24 | 12: 34 PM</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RFQCard;
