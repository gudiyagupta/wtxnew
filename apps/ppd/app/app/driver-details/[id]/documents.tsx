'use client';
import React, { useState } from 'react';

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
      {license.length
        ? license.map((item: any, idx: number) => (
            <a href={item} target="_blank" key={idx}>
              <img src={item} alt={`id-${idx + 1}`} height={150} width={250} />
            </a>
          ))
        : null}
    </div>
  );
};

export default Orders;
