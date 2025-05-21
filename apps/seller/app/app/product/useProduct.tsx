'use client';
import React, { createContext, useContext, useState } from 'react';

const ProductContext = createContext<any>(null);

export const ProductProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [validProductsToUpload, setValidProductsToUpload] = useState<any[]>([]);
  const [parsedProducts, setParsedProducts] = useState<{
    valid: any[];
    invalid: any[];
  }>({ valid: [], invalid: [] });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [invalidProductsCSVLink, setInvalidProductsCSVLink] = useState<
    string | null
  >(null);

  const productDetailsRow = (label: string, value: any) => (
    <div className="d-flex w-100">
      <ul className="list-group rounded-0 w-50">
        <li className="list-group-item list-group-item-secondary border-right-0">
          {label}
        </li>
      </ul>
      <ul className="list-group rounded-0 w-50">
        <li className="list-group-item border-left-0 h-100">
          {value || 'N/A'}
        </li>
      </ul>
    </div>
  );

  return (
    <ProductContext.Provider
      value={{
        productDetailsRow,
        validProductsToUpload,
        setValidProductsToUpload,
        parsedProducts,
        setParsedProducts,
        sessionId,
        setSessionId,
        invalidProductsCSVLink,
        setInvalidProductsCSVLink,
      }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProduct = () => useContext(ProductContext);
