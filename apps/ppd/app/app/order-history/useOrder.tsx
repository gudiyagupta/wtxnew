import React from 'react';

const useOrder = () => {
  // product details value card
  const OrderValueCard = (label: string, value: any) => {
    return (
      <div className="row">
        <div className="col-4">{label}:</div>
        <div className="col-8">{value ? value : 'N/A'}</div>
      </div>
    );
  };

  return { OrderValueCard };
};

export default useOrder;
