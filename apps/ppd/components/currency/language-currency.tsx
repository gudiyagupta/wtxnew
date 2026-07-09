'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Globe } from 'lucide-react';
import Cookies from 'js-cookie';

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

// Reusable, standalone language selector for the ppd app.
// Self-bootstraps Google Translate so it works on any page (e.g. /login,
// /register) without depending on seller-controller.tsx having already
// loaded the script elsewhere.
export default function LanguageDropdown() {
  const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>(
    FALLBACK_LANGUAGE_OPTIONS
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] =
    useState<boolean>(false);
  const [languageSearchTerm, setLanguageSearchTerm] = useState<string>('');
  const [isGoogleTranslateReady, setIsGoogleTranslateReady] =
    useState<boolean>(false);
  const languageDropdownRef = useRef<HTMLDivElement | null>(null);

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

  const googleTranslateElementInit = () => {
    if (!Cookies.get('googtrans')) {
      Cookies.set('googtrans', '/en/en');
    }
    // @ts-ignore
    new window.google.translate.TranslateElement(
      { autoDisplay: false },
      'google_translate_element'
    );
  };

  // Self-bootstrap the Google Translate script. Guarded so this is a no-op
  // if seller-controller.tsx (or another mounted instance) already loaded it.
  useEffect(() => {
    // @ts-ignore
    if (window.google?.translate?.TranslateElement) {
      googleTranslateElementInit();
      return;
    }

    if (document.getElementById('ppd-google-translate-script')) return;

    // @ts-ignore
    window.googleTranslateElementInit = googleTranslateElementInit;

    const script = document.createElement('script');
    script.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    script.setAttribute('id', 'ppd-google-translate-script');
    document.body.appendChild(script);
  }, []);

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
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isLanguageDropdownOpen) {
      setLanguageSearchTerm('');
    }
  }, [isLanguageDropdownOpen]);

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
    setIsLanguageDropdownOpen((prevState) => !prevState);
  };

  const selectedLanguageLabel =
    languageOptions.find((option) => option.value === selectedLanguage)
      ?.label || 'English';
  const normalizedLanguageSearchTerm = languageSearchTerm.trim().toLowerCase();
  const filteredLanguageOptions = normalizedLanguageSearchTerm
    ? languageOptions.filter((option) =>
        option.label.toLowerCase().includes(normalizedLanguageSearchTerm)
      )
    : languageOptions;

  return (
    <li className="ms-3">
      <div
        className="ppd-google-translate-custom d-flex align-items-center gap-2"
        ref={languageDropdownRef}
      >
        <Globe size={22} className="text-dark" />
        <div className="ppd-google-translate-dropdown">
          <div
            id="google_translate_element"
            className="ppd-google-translate-hidden"
          />
          <button
            type="button"
            className="ppd-google-translate-toggle"
            onClick={handleLanguageDropdownToggle}
            disabled={!isGoogleTranslateReady}
          >
            {selectedLanguageLabel}
            <i
              className={`bi ${
                isLanguageDropdownOpen ? 'bi-chevron-up' : 'bi-chevron-down'
              }`}
            />
          </button>
          {isLanguageDropdownOpen && (
            <div className="ppd-google-translate-menu">
              <div className="ppd-google-translate-search-wrapper">
                <i className="bi bi-search ppd-google-translate-search-icon" />
                <input
                  type="text"
                  className="ppd-google-translate-search"
                  placeholder="Search language"
                  value={languageSearchTerm}
                  onChange={(event) =>
                    setLanguageSearchTerm(event.target.value)
                  }
                />
              </div>
              <div className="ppd-google-translate-options">
                {filteredLanguageOptions.length > 0 ? (
                  filteredLanguageOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`ppd-google-translate-option ${
                        selectedLanguage === option.value
                          ? 'ppd-google-translate-option--active'
                          : ''
                      }`}
                      onClick={() => handleLanguageSelect(option.value)}
                    >
                      {option.label}
                    </button>
                  ))
                ) : (
                  <div className="ppd-google-translate-empty">
                    No language found
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
