// apps/buyer/context/CurrencyContext.tsx
'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getCurrency,
  getConversionRate,
  setCurrency,
  fetchConversionRate,
} from 'apps/buyer/utils/currency';

interface CurrencyContextType {
  currency: string;
  rate: number;
  setCurrencyValue: (currency: string) => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined
);

export const CurrencyProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [currency, setCurrencyState] = useState('USD');
  const [rate, setRate] = useState(1);

  useEffect(() => {
    const storedCurrency = getCurrency();
    const storedRate = getConversionRate();
    setCurrencyState(storedCurrency);
    setRate(storedRate);
  }, []);

  const setCurrencyValue = async (newCurrency: string) => {
    await setCurrency(newCurrency);
    const newRate = await fetchConversionRate(newCurrency);
    setCurrencyState(newCurrency);
    setRate(newRate);
  };

  return (
    <CurrencyContext.Provider value={{ currency, rate, setCurrencyValue }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context)
    throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
};
