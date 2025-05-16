import React from 'react';

const useProduct = () => {
  const productDetailsRow = (label: string, value: any) => {
    return (
      <>
        <div className="d-flex w-100">
          <ul className="list-group rounded-0 w-50">
            <li className="list-group-item list-group-item-secondary border-right-0">
              {label}
            </li>
          </ul>
          <ul className="list-group rounded-0 w-50">
            <li className="list-group-item border-left-0 h-100">{value || 'N/A'}</li>
          </ul>
        </div>
      </>
    );
  };
  return { productDetailsRow };
};

export default useProduct;
