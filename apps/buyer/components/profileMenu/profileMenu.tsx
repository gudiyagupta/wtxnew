import React, { useState, useRef, useEffect } from 'react';

const ProfileDropdown = ({ buyerData, profileName, handleLogout }: any) => {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<any>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef?.current &&
        !dropdownRef?.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document?.addEventListener('mousedown', handleClickOutside);
    return () => document?.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <li className="dropdown ms-4" ref={dropdownRef}>
      <button
        type="button"
        className="d-block w-auto bg-transparent border-0"
        onClick={() => setOpen(!open)}
      >
        <div className="d-flex align-items-center">
          <img
            src={
              buyerData?.image ||
              'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
            }
            width={40}
            height={40}
            alt="Profile"
            className="avatar avatar-md rounded-circle"
          />
          {profileName?.length > 0 && (
            <p
              className="m-0 ms-2 text-primary d-none d-sm-block no-translate"
              translate="no"
            >
              {`${profileName?.slice(0, 20)}${
                profileName?.length > 20 ? '...' : ''
              }`}
            </p>
          )}
        </div>
      </button>

      {open && (
        <div className="dropdown-menu dropdown-menu-end show p-0 mt-2 profile-menu">
          <div className="border-top  py-1">
            <ul className="list-unstyled py-3">
              <li>
                <p
                  className="dropdown-item m-0 border-bottom"
                  style={{ cursor: 'default' }}
                >
                  Hi&nbsp;
                  {`${profileName?.slice(0, 20)}${
                    profileName?.length > 20 ? '...' : ''
                  }`}
                </p>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer "
                  onClick={() => (window.location.href = '/search-page')}
                >
                  Search Products
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item"
                  cursor-pointer
                  onClick={() => (window.location.href = '/app/dashboard')}
                >
                  Dashboard
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer"
                  onClick={() => (window.location.href = '/app/orders')}
                >
                  Orders
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer"
                  onClick={() => (window.location.href = '/app/message')}
                >
                  Messages
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer"
                  onClick={() => (window.location.href = '/app/rfq')}
                >
                  RFQ & PO
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer"
                  onClick={() => (window.location.href = '/app/new-rfq')}
                >
                  New RFQ
                </a>
              </li>
              <li>
                <a
                  className="dropdown-item cursor-pointer"
                  onClick={() => (window.location.href = '/app/profile')}
                >
                  My Profile
                </a>
              </li>
              <li>
                <button
                  className="dropdown-item border-top cursor-pointer"
                  style={{ cursor: 'pointer' }}
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}
    </li>
  );
};

export default ProfileDropdown;
