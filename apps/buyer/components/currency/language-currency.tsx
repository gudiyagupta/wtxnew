'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import Cookies from 'js-cookie';
import { useCurrency } from 'apps/buyer/hooks/currencycontext';
import { currencySymbols, fetchCurrencies } from 'apps/buyer/utils/currency';

type LanguageOption = {
  value: string;
  label: string;
};

const FALLBACK_LANGUAGE_OPTIONS: LanguageOption[] = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'Arabic' },
  { value: 'zh-CN', label: 'Chinese (Simplified)' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'hi', label: 'Hindi' },
  { value: 'it', label: 'Italian' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'ru', label: 'Russian' },
  { value: 'es', label: 'Spanish' },
];

export default function LanguageDropdown() {
  const [currencies, setCurrencies] = useState<Record<string, string>>({});
  const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>(
    FALLBACK_LANGUAGE_OPTIONS
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] =
    useState<boolean>(false);
  const [languageSearchTerm, setLanguageSearchTerm] = useState<string>('');
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] =
    useState<boolean>(false);
  const [currencySearchTerm, setCurrencySearchTerm] = useState<string>('');
  const [isGoogleTranslateReady, setIsGoogleTranslateReady] =
    useState<boolean>(false);
  const { currency, setCurrencyValue } = useCurrency();
  const languageDropdownRef = useRef<HTMLDivElement | null>(null);
  const currencyMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    (async () => {
      const data = await fetchCurrencies();
      setCurrencies(data);
    })();
  }, []);

  // Self-bootstrap Google Translate so this component works standalone.
  // Pages like /login don't render auth-control.tsx/SellerController.tsx,
  // which normally load the Google Translate script — so do it here too,
  // guarded so it's a no-op if something else already loaded it.
  useEffect(() => {
    // @ts-ignore
    if (window.google?.translate?.TranslateElement) {
      // @ts-ignore
      new window.google.translate.TranslateElement(
        { autoDisplay: false },
        'google_translate_element'
      );
      return;
    }

    if (document.getElementById('google-translate-script')) return;

    if (!Cookies.get('googtrans')) {
      Cookies.set('googtrans', '/en/en');
    }

    // @ts-ignore
    window.googleTranslateElementInit = () => {
      // @ts-ignore
      new window.google.translate.TranslateElement(
        { autoDisplay: false },
        'google_translate_element'
      );
    };

    const script = document.createElement('script');
    script.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    script.setAttribute('id', 'google-translate-script');
    document.body.appendChild(script);
  }, []);

  const handleCurrencyChange = async (value: string) => {
    await setCurrencyValue(value);
  };

  const getLanguageFromCookie = () => {
    const googTransCookie = Cookies.get('googtrans');
    if (!googTransCookie) return 'en';
    const cookieParts = googTransCookie.split('/');
    return cookieParts?.[2] || 'en';
  };

  const readGoogleLanguageOptions = () => {
    const googleCombo = document.querySelector(
      '#google_translate_element .goog-te-combo'
    ) as HTMLSelectElement | null;

    if (!googleCombo) {
      return { googleCombo: null, options: [] as LanguageOption[] };
    }

    const mappedOptions: LanguageOption[] = Array.from(googleCombo.options)
      .map((option) => {
        const rawValue = option.value?.trim() || '';
        const label = option.text.trim();
        if (!label || /^select language$/i.test(label)) {
          return null;
        }
        return {
          value: rawValue || 'en',
          label,
        };
      })
      .filter((option): option is LanguageOption => Boolean(option));

    const optionMap = new Map<string, LanguageOption>();
    mappedOptions.forEach((option) => {
      if (!optionMap.has(option.value)) {
        optionMap.set(option.value, option);
      }
    });

    if (!optionMap.has('en')) {
      optionMap.set('en', { value: 'en', label: 'English' });
    }

    return { googleCombo, options: Array.from(optionMap.values()) };
  };

  const selectGoogleLanguage = (languageCode: string) => {
    const googleCombo = document.querySelector(
      '#google_translate_element .goog-te-combo'
    ) as HTMLSelectElement | null;

    if (!googleCombo) return;

    Cookies.set('googtrans', `/en/${languageCode}`);
    googleCombo.value = languageCode;
    googleCombo.dispatchEvent(new Event('change', { bubbles: true }));
    setSelectedLanguage(languageCode);
  };

  useEffect(() => {
    setSelectedLanguage(getLanguageFromCookie());

    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let currentCombo: HTMLSelectElement | null = null;
    let changeHandler: (() => void) | null = null;
    let isChangeHandlerAttached = false;

    const syncWithGoogleCombo = () => {
      const { googleCombo, options } = readGoogleLanguageOptions();

      if (!googleCombo) return false;

      if (options.length > 0) {
        setLanguageOptions(options);
      }

      // Combo is '' when Google Translate hasn't re-applied the translation
      // yet after a page navigation — fall back to the cookie (our source of
      // truth) instead of assuming English.
      const activeLanguage =
        googleCombo.value?.trim() !== ''
          ? googleCombo.value
          : getLanguageFromCookie();

      if (activeLanguage) {
        setSelectedLanguage(activeLanguage);
      }

      currentCombo = googleCombo;
      setIsGoogleTranslateReady(true);

      if (!isChangeHandlerAttached) {
        changeHandler = () => {
          const rawValue = googleCombo.value?.trim();
          const changedLanguage =
            rawValue === '' ? 'en' : rawValue || getLanguageFromCookie();
          setSelectedLanguage(changedLanguage || 'en');
        };
        googleCombo.addEventListener('change', changeHandler);
        isChangeHandlerAttached = true;
      }

      return options.length > FALLBACK_LANGUAGE_OPTIONS.length;
    };

    intervalId = setInterval(() => {
      const isSynced = syncWithGoogleCombo();
      if (isSynced && intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }, 300);

    timeoutId = setTimeout(() => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    }, 10000);

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
      if (currentCombo && changeHandler) {
        currentCombo.removeEventListener('change', changeHandler);
      }
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        languageDropdownRef.current &&
        !languageDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLanguageDropdownOpen(false);
        setIsCurrencyDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isLanguageDropdownOpen) {
      setLanguageSearchTerm('');
      setCurrencySearchTerm('');
      setIsCurrencyDropdownOpen(false);
    }
  }, [isLanguageDropdownOpen]);

  useEffect(() => {
    if (!isCurrencyDropdownOpen) {
      setCurrencySearchTerm('');
    }
  }, [isCurrencyDropdownOpen]);

  const handleLanguageSelect = (languageCode: string) => {
    selectGoogleLanguage(languageCode);
    setIsLanguageDropdownOpen(false);
  };

  const handleLanguageDropdownToggle = () => {
    const { googleCombo, options } = readGoogleLanguageOptions();
    if (googleCombo) {
      setIsGoogleTranslateReady(true);
      if (options.length > 0) {
        setLanguageOptions(options);
      }
    }
    setIsCurrencyDropdownOpen(false);
    setIsLanguageDropdownOpen((prevState) => !prevState);
  };

  const handleCurrencySelect = async (value: string) => {
    await handleCurrencyChange(value);
    setIsCurrencyDropdownOpen(false);
  };

  const selectedLanguageLabel =
    languageOptions.find((option) => option.value === selectedLanguage)
      ?.label || 'English';
  const selectedCurrencyCode = currency || 'USD';
  const selectedCurrencyLabel = currencySymbols[currency]
    ? `${currency} - ${currencySymbols[currency]}`
    : currency;
  const normalizedLanguageSearchTerm = languageSearchTerm.trim().toLowerCase();
  const filteredLanguageOptions = normalizedLanguageSearchTerm
    ? languageOptions.filter((option) =>
        option.label.toLowerCase().includes(normalizedLanguageSearchTerm)
      )
    : languageOptions;
  const normalizedCurrencySearchTerm = currencySearchTerm.trim().toLowerCase();
  const currencyOptions = Object.entries(currencies);
  const filteredCurrencyOptions = normalizedCurrencySearchTerm
    ? currencyOptions.filter(([code]) =>
        `${code} ${currencySymbols[code] || ''}`
          .toLowerCase()
          .includes(normalizedCurrencySearchTerm)
      )
    : currencyOptions;

  return (
    <li className="ms-3">
      <div
        className="buyer-google-translate-custom d-flex align-items-center gap-2"
        ref={languageDropdownRef}
      >
        <Globe size={22} className="text-dark" />
        <div className="buyer-google-translate-dropdown">
          <div
            id="google_translate_element"
            className="buyer-google-translate-hidden"
          />
          <button
            type="button"
            className="buyer-google-translate-toggle"
            onClick={handleLanguageDropdownToggle}
            disabled={!isGoogleTranslateReady}
          >
            <span className="buyer-google-translate-toggle-content">
              <span className="buyer-google-translate-toggle-label">
                {selectedLanguageLabel}
              </span>
              <span className="buyer-google-translate-toggle-separator">-</span>
              <span className="buyer-google-translate-toggle-currency">
                {selectedCurrencyCode}
              </span>
            </span>
            <i
              className={`bi ${
                isLanguageDropdownOpen ? 'bi-chevron-up' : 'bi-chevron-down'
              }`}
            />
          </button>
          {isLanguageDropdownOpen && (
            <div className="buyer-google-translate-menu">
              {!isCurrencyDropdownOpen && (
                <>
                  <div className="buyer-google-translate-search-wrapper">
                    <i className="bi bi-search buyer-google-translate-search-icon" />
                    <input
                      type="text"
                      className="buyer-google-translate-search"
                      placeholder="Search language"
                      value={languageSearchTerm}
                      onChange={(event) =>
                        setLanguageSearchTerm(event.target.value)
                      }
                    />
                  </div>
                  <div className="buyer-google-translate-options">
                    {filteredLanguageOptions.length > 0 ? (
                      filteredLanguageOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={`buyer-google-translate-option ${
                            selectedLanguage === option.value
                              ? 'buyer-google-translate-option--active'
                              : ''
                          }`}
                          onClick={() => handleLanguageSelect(option.value)}
                        >
                          {option.label}
                        </button>
                      ))
                    ) : (
                      <div className="buyer-google-translate-empty">
                        No language found
                      </div>
                    )}
                  </div>
                  <div className="buyer-google-translate-divider" />
                </>
              )}
              <div className="buyer-google-translate-section">
                <label
                  htmlFor="buyer-currency-toggle"
                  className="buyer-google-translate-section-label"
                >
                  Currency
                </label>
                <div className="buyer-google-translate-currency-wrap" ref={currencyMenuRef}>
                  <button
                    id="buyer-currency-toggle"
                    type="button"
                    className="buyer-google-translate-currency"
                    onClick={() => {
                      setLanguageSearchTerm('');
                      setIsCurrencyDropdownOpen((prevState) => !prevState);
                    }}
                    aria-expanded={isCurrencyDropdownOpen}
                  >
                    <span className="buyer-google-translate-currency-label">
                      {selectedCurrencyLabel}
                    </span>
                    <i
                      className={`bi ${
                        isCurrencyDropdownOpen
                          ? 'bi-chevron-up'
                          : 'bi-chevron-down'
                      }`}
                    />
                  </button>
                  {isCurrencyDropdownOpen && (
                    <div className="buyer-google-translate-currency-menu">
                      <div className="buyer-google-translate-search-wrapper buyer-google-translate-currency-search-wrapper">
                        <i className="bi bi-search buyer-google-translate-search-icon" />
                        <input
                          type="text"
                          className="buyer-google-translate-search"
                          placeholder="Search currency"
                          value={currencySearchTerm}
                          onChange={(event) =>
                            setCurrencySearchTerm(event.target.value)
                          }
                          autoFocus
                        />
                      </div>
                      <div className="buyer-google-translate-currency-options">
                        {filteredCurrencyOptions.length > 0 ? (
                          filteredCurrencyOptions.map(([code]) => (
                            <button
                              key={code}
                              type="button"
                              className={`buyer-google-translate-currency-option ${
                                currency === code
                                  ? 'buyer-google-translate-currency-option--active'
                                  : ''
                              }`}
                              onClick={() => handleCurrencySelect(code)}
                            >
                              {code} - {currencySymbols[code] || code}
                            </button>
                          ))
                        ) : (
                          <div className="buyer-google-translate-empty">
                            No currency found
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
