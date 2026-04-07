import React, { useState, useRef, useEffect } from 'react';
import moment from 'moment';
// import { useRouter } from 'next/router';
import { useRouter } from 'next/navigation';
import notification from '../../assets/notification-icon.png';
import { BELL_ICON } from 'libs/shared/new-rfq/assets';

export default function NotificationDropdown({
  list,
  CountNumber,
  MarkNotificationRead,
  pathname,
}: any) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<any>(null);
  const router = useRouter();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: any) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
  };

  return (
    <li className="dropdown ms-2 position-relative" ref={dropdownRef}>
      <div
        className="d-flex align-items-center w-auto cursor-pointer"
        onClick={toggleDropdown}
      >
        <div className="notification-icon position-relative">
          <img src={BELL_ICON.src} alt="bell" width={26} height={26} />
          {/* <img src={notification?.src} alt="bell" /> */}
          {CountNumber > 0 && (
            <span
              className={`notification-count ${
                pathname === '/payx'
                  ? 'notification-count-payx'
                  : 'notification-count-buyer'
              }`}
            >
              {CountNumber > 99 ? '99+' : CountNumber}
            </span>
          )}
        </div>
        {/* <p className="m-0 ms-2 text-primary d-none d-lg-block">Notifications</p> */}
      </div>

      {isDropdownOpen && (
        <div className="dropdown-menu p-0 nots-menu show notification-menu">
          {list?.length >0 ? (
            <div className="border-top px-2 py-1">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                {
                  CountNumber > 0 && 
                <div
                  onClick={() => MarkNotificationRead('allread')}
                  className="cursor-pointer d-flex align-items-center"
                >
                  <img
                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                    alt="tick"
                    className="me-1"
                  />
                  <span>Mark as all read</span>
                </div>
                }
              </div>

              {list?.slice(0, 10).map((item: any) => (
                <div
                  key={item?.typeId}
                  className="d-flex flex-column justify-content-between cursor-pointer nots-container"
                >
                  <div
                    className="d-flex w-100"
                    onClick={() =>
                      MarkNotificationRead(
                        'read',
                        item?.index,
                        item?.read,
                        item?.typeId,
                        item?.type,
                        item?.title,
                        item?.content,
                        item?.app
                      )
                    }
                  >
                    <span
                      className={item?.read ? 'read-dot' : 'message-dot'}
                    ></span>
                    <h2 className="header-main-1-a">{item?.content}</h2>
                  </div>
                  <div className="w-15">
                    <span className='text-nowrap ms-4 '>{moment(item?.createdAt).format('lll')}</span>
                  </div>
                </div>
              ))}

              <div
                onClick={(e) => {
                  e.preventDefault();
                  router.push('/app/notification');
                }}
              >
                <p className="see-all text-center">See all</p>
              </div>
            </div>
          ) : (
            
              <div className='d-flex justify-content-center align-items-center' style={{
                height:"100px"
              }} >
                <div className=" mt-4 mb-4">No Notification Found</div>
                </div>
          )}
        </div>
      )}
    </li>
  );
}
