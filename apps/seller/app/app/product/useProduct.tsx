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
    <tr>
      <td className="product_table_title py-2 px-3">{label}</td>
      <td className="product_table_value py-2 px-3">{value}</td>
    </tr>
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
