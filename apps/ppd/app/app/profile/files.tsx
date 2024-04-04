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
        <h2 className="table-title1 mt-4">Business Registration Certificate</h2>
        <div className="h-100 image-container1 d-flex rfq-details2">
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
        <h2 className="table-title1 mt-3">VAT/GST Certificate</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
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
        <h2 className="table-title1 mt-4">Company Logo</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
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
        <h2 className="table-title1 mt-4">Company Images/Videos</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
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
        <h2 className="table-title1 mt-4">Awards & Recognition</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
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
        <h2 className="table-title1 mt-4">Additional Certificate</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
            <p className="text-center">File Name<br/>ID Type</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
           <p className="text-center">File Name<br/>ID Type</p>
          </div>
          <div className="d-block">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-37gwsr72661.png"
              alt="product"
            />
           <p className="text-center">File Name<br/>ID Type</p>
          </div>
        </div>
        <h2 className="table-title1 mt-4">Company Representative Identity Document</h2>
        <div className="h-100  image-container1 d-flex rfq-details2">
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
