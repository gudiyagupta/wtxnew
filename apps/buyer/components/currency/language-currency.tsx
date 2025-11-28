'use client';
import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import { useCurrency } from 'apps/buyer/hooks/currencycontext';
import { fetchCurrencies } from 'apps/buyer/utils/currency';

export default function LanguageDropdown() {
  const [currencies, setCurrencies] = useState<Record<string, string>>({});
  const { currency, setCurrencyValue } = useCurrency();

  useEffect(() => {
    (async () => {
      const data = await fetchCurrencies();
      setCurrencies(data);
    })();
  }, []);

  const handleCurrencyChange = async (value: string) => {
    await setCurrencyValue(value);
    console.log(`💱 Currency changed to ${value}`);
  };

  return (
    <li className="nav-item dropdown ms-3 position-relative ">
      <button
        className="btn btn-link nav-link p-0 border-0 d-flex align-items-center"
        id="langCurrencyDropdown"
        data-bs-toggle="dropdown"
        type="button"
      >
        <div className="d-flex align-items-center gap-2">
          <Globe size={18} className="text-dark" />
          <div className="text-dark">English - {currency}</div>
        </div>
      </button>

      <div
        className="dropdown-menu dropdown-menu-end shadow p-3 border-0 cuurency-modal show-down"
        style={{ minWidth: '300px', maxHeight: '400px', overflowY: 'auto' }}
      >
        <h5 className="mt-2 fw-bold text-dark mb-2">
          Set language and currency
        </h5>
        <p className="fw-semi-bold text-dark mb-3 mt-2">
          Select your preferred language and currency.
        </p>
        <div className="mb-3">
          {' '}
          <label
            htmlFor="languageSelect"
            className="form-label fw-bold small text-dark mb-1"
          >
            {' '}
            Language{' '}
          </label>{' '}
          <div id="google_translate_element"></div>{' '}
        </div>
        <div>
          <label className="form-label fw-bold small text-dark mb-1">
            Currency
          </label>
          <select
            className="form-select"
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
          >
            {Object.entries(currencies).map(([code, name]) => (
              <option key={code} value={code}>
                {code} - {name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </li>
  );
}
