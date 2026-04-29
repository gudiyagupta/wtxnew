// @ts-nocheck
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import moment from 'moment';
// custom
import messageIcon from '../../../ppd/assets/message-icon.svg';
import { BELL_ICON } from 'libs/shared/new-rfq/assets';
import Message from './message';
import { usePathname, useRouter } from 'next/navigation';
import { handleDeleteFCM, handleGlobalLogout } from 'apps/ppd/utils/functions';
import { useMessageSocketHook } from 'apps/ppd/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/ppd/utils/messageSocket';
import { NotificationListener } from 'apps/ppd/utils/notificationSocket';
import { useNotificationSocketHook } from 'apps/ppd/utils/useNotificationSocketHook';
import { resolvePpdNotificationType } from 'apps/ppd/utils/notificationType';
// api
import {
  GET_MSG_UNREAD_COUNT,
  GET_NOTIFICATIONS,
  GET_USER_DATA,
} from 'apps/ppd/graphql/queries';
import { MARK_AS_READ_MUTATION } from 'apps/ppd/graphql/mutation/query';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_PREFERRED_LANGUAGE } from 'apps/ppd/constants/mix_panel_constant';
import VoiceNavigation from 'apps/ppd/components/voice-navigation';
import { Globe } from 'lucide-react';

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

const SellerController = () => {
  const pathname = usePathname();
  const router = useRouter();
  const client = useApolloClient();
  const [user, setUser] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socketUnreadActive, setSocketUnreadActive] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [languageOptions, setLanguageOptions] = useState<LanguageOption[]>(
    FALLBACK_LANGUAGE_OPTIONS
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] =
    useState<boolean>(false);
  const [languageSearchTerm, setLanguageSearchTerm] = useState<string>('');
  const [isGoogleTranslateReady, setIsGoogleTranslateReady] =
    useState<boolean>(false);
  const notificationDropdownRef = useRef<HTMLLIElement | null>(null);
  const languageDropdownRef = useRef<HTMLDivElement | null>(null);
  const userId = Cookies.get('userId')

  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  const { data: userProfile } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId
    },
    fetchPolicy: 'network-only',
  });
  const image = userProfile?.getUser?.data?.image

  // Store payxAccountId and payxRefreshToken in cookies when user data loads (for PayX socket)
  useEffect(() => {
    const userData = userProfile?.getUser?.data;
    if (!userData?.payxAccountId) return;
    const payxAccounts = userData?.payxAccounts;
    const linkedAccount =
      Array.isArray(payxAccounts) &&
      payxAccounts.find(
        (acc: any) =>
          acc?.payxAccount === userData?.payxAccountId ||
          acc?.isPayxAccountLink === true
      );
    const refreshToken = linkedAccount?.refreshAccessToken;
    if (refreshToken) {
      Cookies.set('payxRefreshToken', refreshToken, { expires: 7, secure: true });
      Cookies.set('payxAccountId', userData.payxAccountId, {
        expires: 7,
        secure: true,
      });
    }
  }, [userProfile?.getUser?.data]);

  const [markAsReadNotification] = useMutation(MARK_AS_READ_MUTATION);
  const {
    data: notificationData,
    loading,
    refetch: listApi,
  } = useQuery(GET_NOTIFICATIONS);
  const list = notificationData?.listNotifications?.notificationList;


  const Messagesocket = useMessageSocketHook(); // Always call the hook
  const notificationSocket = useNotificationSocketHook();

  useEffect(() => {
    if (
      pathname !== '/app/message' &&
      data?.unreadCount?.total !== undefined &&
      !socketUnreadActive
    ) {
      setUnreadCount(data.unreadCount.total);
    }
  }, [pathname, data, socketUnreadActive]);

  useEffect(() => {
    if (pathname === '/app/message' || !Messagesocket) return;
    const handleUnreadCount = (count: number) => {
      setUnreadCount(count);
      setSocketUnreadActive(true); // Only set true when event is received
    };

    const cleanup = UnReadCountListener(Messagesocket, handleUnreadCount);
    return cleanup;
  }, [Messagesocket, pathname]);

  useEffect(() => {
    if (!notificationSocket) return;

    const cleanup = NotificationListener(notificationSocket, () => {
      listApi();
    });

    return cleanup;
  }, [notificationSocket, listApi]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationDropdownRef.current &&
        !notificationDropdownRef.current.contains(event.target as Node)
      ) {
        setIsNotificationOpen(false);
      }
      if (
        languageDropdownRef.current &&
        !languageDropdownRef.current.contains(event.target as Node)
      ) {
        setIsLanguageDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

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

    // const googleLanguageValue = languageCode === 'en' ? '' : languageCode;

    // if (googleCombo.value !== googleLanguageValue) {
    //   googleCombo.value = googleLanguageValue;
    //   googleCombo.dispatchEvent(new Event('change', { bubbles: true }));
    // }
    googleCombo.value = languageCode;
    googleCombo.dispatchEvent(new Event('change', { bubbles: true }));
    Cookies.set('googtrans', `/en/${languageCode}`);
    setSelectedLanguage(languageCode);
  };



  const handleNavigate = () => {
    setIsNotificationOpen(false);
    window.location.href = '/app/notifications';
    // router.push('/app/notifications');
  };
  const handleProfile = () => {
    router.push('/app/profile');
  };

  const handleNotificationRedirection = (data: any) => {
    const notificationType = resolvePpdNotificationType(data);
    setIsNotificationOpen(false);

    switch (notificationType) {
      case 'CHAT':
        return router.push('app/message');
      case 'RFQ':
        return router.push('app/new-rfq');
      case 'PAYMENT':
        return router.push('app/transactions');
      case 'ORDER':
        return router.push(`/app/active-order/${data?.typeId}`);

      default:
        break;
    }
  };

  const handleNotificationToggle = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    setIsNotificationOpen((previousState) => !previousState);
  };
  const handleMarkAsRead = async (data: any, index: string) => {
    try {
      const { data: newData } = await markAsReadNotification({
        variables: {
          index: index || '',
        },
      });
      if (newData?.markNotificationAsRead?.success) {
        listApi();
        if (data) {
          handleNotificationRedirection(data);
        }
      }
    } catch (err) {
      console.log('Error', err);
    }
  };
  const googleTranslateElementInit = () => {
    const isLangCookie = Cookies.get('googtrans');
    if (!isLangCookie) {
      Cookies.set('googtrans', '/en/en');
    }
    const container = document.getElementById('google_translate_element');
    if (container) {
      container.innerHTML = '';
    }
    setSelectedLanguage(getLanguageFromCookie());
    // @ts-ignore
    new window.google.translate.TranslateElement(
      {
        // pageLanguage: "en",
        autoDisplay: false,
      },
      'google_translate_element'
    );
  };

  useEffect(() => {
    var addScript = document?.createElement('script');
    trackMixpanelEvent(PPD_PREFERRED_LANGUAGE);
    addScript.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    document?.body?.appendChild(addScript);

    // @ts-ignore
    window.googleTranslateElementInit = googleTranslateElementInit;

    // hide default Google Translate widget after 2 seconds
    const hideTranslateWidget = setTimeout(() => {
      const skipTranslateDiv =
        document?.getElementsByClassName('skiptranslate')?.[0];
      if (skipTranslateDiv) {
        // @ts-ignore...
        skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
      }
    }, 2000);

    // clear timeout on unmount
    return () => clearTimeout(hideTranslateWidget);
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
    languageOptions.find((option) => option.value === selectedLanguage)?.label ||
    'Select Language';
  const normalizedLanguageSearchTerm = languageSearchTerm.trim().toLowerCase();
  const filteredLanguageOptions = normalizedLanguageSearchTerm
    ? languageOptions.filter((option) =>
        option.label.toLowerCase().includes(normalizedLanguageSearchTerm)
      )
    : languageOptions;

  const notificationCount = Number(notificationData?.listNotifications?.unreadCount ?? 0);
  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0 px-2 px-md-0">
        {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
        {/* google translate */}


        <li className="ms-3">
          <VoiceNavigation />
        </li>

        <li className="dropdown ms-3" ref={notificationDropdownRef}>
          <a
            href=""
            role="button"
            aria-expanded={isNotificationOpen}
            className="position-relative"
            onClick={handleNotificationToggle}
          >
            <img
              src={BELL_ICON.src}
              alt="bell"
              height={24}
              width={24}
            />
            {notificationCount > 0 && (
              <div className="msg-count">{notificationCount}</div>
            )}
          </a>
          <div
            className={`dropdown-menu dropdown-menu-end p-0 nots-menu ppd-notification-menu${isNotificationOpen ? ' show' : ''
              }`}
            style={{
              boxShadow: '0px 4px 4px 0px #0000001A',
              maxHeight: 'auto',
              height: 'auto',
              width: '562px',
            }}
          >
            <div className="border-top px-1 py-1 notification-wrapper-scroll">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                {notificationCount > 0 && (
                  <div>
                    <span>
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                        alt="tick"
                      />
                    </span>
                    <span
                      className="cursor-pointer"
                      onClick={() => handleMarkAsRead(null, '')}
                    >
                      {' '}
                      Mark all as read
                    </span>
                  </div>
                )}
              </div>
              <div className="notification-wrapper">
                {list?.length ? (
                  list?.slice(0, 5)?.map((item: any, idx: number) => (
                    <div
                      className="p-2 d-flex justify-content-between align-items-center cursor-pointer"
                      key={idx}
                      onClick={() => handleMarkAsRead(item, item?.index)}
                    >
                      <div className="d-flex align-items-center w-370">
                        {!item?.read && <div className="message-dot"></div>}
                        <div className="header-main-1-a">{item?.content}</div>
                      </div>
                      <div>
                        <span>
                          {moment(item?.createdAt)?.format('MMM DD YYYY,HH:mm')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className='d-flex justify-content-center align-items-center' style={{
                    height: "100px"
                  }} >
                    <div className=" mt-4 mb-4">No Notification Found</div>
                  </div>

                )}
              </div>

              {list?.length > 5 ? (
                <div>
                  <p className="see-all" onClick={handleNavigate}>
                    See all
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </li>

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
      </ul>
    </div>
  );
};

export default SellerController;

