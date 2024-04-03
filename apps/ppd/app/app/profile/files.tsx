'use client';

import { TableHeader } from '@wtx/shared/ui';
import React, { useState } from 'react';

// Static imports
import Tabs from '../../../components/tabs';
import Image from 'next/image';

const Files = () => {
  return (
    <div className="container">
      <div className="row">
        <h5 className="back-button mt-5">Business Registration Certificate</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>

          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">VAT/GST Certificate</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">Company Logo</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">Company Images/Videos</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">Awards & Recognition</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">Additional Certificate</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
        <h5 className="back-button mb-2">Company Representative Identity Document</h5>
        <div className="h-100 mb-7 image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Files;
