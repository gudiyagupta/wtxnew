'use client';
import React from 'react';

const Orders = (props: any) => {
  const license = props?.licenseImage;
  return (
    <div className="w-100 mt-5">
      {license?.map((lic: any, index: number) => (
        <img key={index} className="responsive-img" src={lic} alt="doc" />
      ))}
    </div>
  );
};

export default Orders;
