'use client';
import React from 'react';
import { Gallery } from 'react-grid-gallery';

const Orders = (props: any) => {
  const license = props?.licenseImage;
  const image = license.map((item: any) => {
    return {
      src: item,
      width: 250,
      height: 250,
    };
  });
  return (
    <div className="w-100 mt-5 row">
      <Gallery images={image} />
    </div>
  );
};

export default Orders;
