'use client';
import React, { useEffect, useRef, useState } from 'react';
import searchIcon from '../../../assets/searchIcon.png';
import moreIcon from '../../../assets/moreIcon.png';
import addIcon from '../../../assets/addIcon.png';
import sendIcon from '../../../assets/sendIcon.png';
import micIcon from '../../../assets/micIcon.png';
import mentionIcon from '../../../assets/Mention.png';
import backIcon from '../../../assets/Chevron-left.png';
import { Mention } from 'primereact/mention';

import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';
import dropdown from '../../../assets/dropdown.png';

interface Users {
  id: string;
  name: string;
  picture: string;
  status: string;
  username: string;
}

const Message = () => {
  const [users, setUsers] = useState<Users[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedUser, setSelectedUser] = useState<Users | null>(null);
  const [hoveredUser, setHoveredUser] = useState<Users | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [suggestions, setSuggestions] = useState([]);
  const [isChatHeaderHidden, setIsChatHeaderHidden] = useState(false);
  const searchRef = useRef<any>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const handleButtonClick = () => {
    setIsSearchOpen(true);
    setIsChatHeaderHidden(true);
  };

  const handleSearchOutsideClick = (e: any) => {
    if (!searchText.length && !searchRef?.current?.contains(e.target)) {
      setIsSearchOpen(false);
      setIsChatHeaderHidden(false);
      setSearchText('');
    }
  };

  // useEffect(() => {
  //   document.addEventListener('mousedown', handleSearchOutsideClick);

  //   return () => {
  //     document.removeEventListener('mousedown', handleSearchOutsideClick);
  //   };
  // }, []);

  useEffect(() => {
    // Generate 10 random user names
    const randomUsers: Users[] = Array.from({ length: 10 }, (_, index) => ({
      id: `user_${index + 1}`,
      name: `User ${index + 1}`,
      picture:
        'https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-7c8vkaqoz27.png',
      status: 'online',
      username: `user_${index + 1}`,
    }));
    setUsers(randomUsers);

    // Select the first user by default
    if (randomUsers.length > 0) {
      setSelectedUser(randomUsers[0]);
    }
  }, []);

  const onSearch = (event: any) => {
    const query = event.query;
    let filteredUsers = [];

    if (!query.trim().length) {
      filteredUsers = users;
    } else {
      filteredUsers = users.filter((user) => {
        return user.username.toLowerCase().includes(query.toLowerCase());
      });
    }

    setSuggestions(filteredUsers);
  };

  const itemTemplate = (suggestion: any) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '.5rem',
        marginTop: '.5rem',
      }}
    >
      <img alt={suggestion.name} src={suggestion.picture} width="32" />
      <span className="flex flex-column ">
        <text className="fw-bold">{suggestion.name}</text>
        <small
          className="ms-2"
          style={{ fontSize: '.75rem', color: 'var(--text-color-secondary)' }}
        >
          @{suggestion.username}
        </small>
      </span>
    </div>
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMediumScreen(window.innerWidth >= 1024);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleUserClick = (user: Users) => {
    setSelectedUser(user);
    setIsChatOpen(true);
  };

  const handleBackClick = () => {
    setIsChatOpen(false);
  };

  return (
    <div className="container">
      <div className="row h-100">
        <div className="col-sm-12 col-md-12 mt-5 h-100">
          <div className="card chat-fixed-height">
            <div
              className={
                !isMediumScreen && !isChatOpen
                  ? 'mobile-card-body'
                  : 'card-body'
              }
            >
              {isMediumScreen ? (
                // For medium and large screens, show the chat UI
                <div className="container-fluid h-100">
                  <div className="row h-100">
                    {/* Sidebar */}
                    <div className="col-md-3 bg-white sidebar chat-fixed-height">
                      <form
                        className="d-flex align-items-center mb-3"
                        role="search"
                      >
                        <input
                          className="form-control pe-5 ps-5"
                          placeholder="Search          "
                          aria-label="Search"
                          type="search"
                        />
                      </form>
                      <ul className="custom-list-group">
                        {users.map((user, index) => (
                          <li
                            key={user.id}
                            className={`list-group-item d-flex align-items-center ${
                              user.id === selectedUser?.id
                                ? 'active selected-user'
                                : ''
                            } ${
                              user.id === hoveredUser?.id ? 'selected-user' : ''
                            }`}
                            onMouseEnter={() => setHoveredUser(user)}
                            onMouseLeave={() => setHoveredUser(null)}
                            onClick={() => handleUserClick(user)}
                            style={{
                              cursor: 'pointer',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div className="d-flex align-items-center">
                              <img
                                src={user.picture}
                                alt={user.name}
                                className="avatar rounded-circle me-2"
                              />
                              {selectedUser?.status === 'online' ? (
                                <div className="online-sidebar"></div>
                              ) : (
                                <div className="offline"></div>
                              )}
                              <div className="ms-1">
                                <p className="mb-0 text-black">{user.name}</p>
                                <p className="greeting-text">Thank you!</p>
                              </div>
                            </div>
                            <div className="d-flex flex-column justify-space-between align-items-end">
                              <small className="align-self-baseline">
                                12:10 AM
                              </small>
                              <small
                                className={`message-count ${
                                  index === 1 ? 'visible' : 'invisible'
                                }`}
                              >
                                2
                              </small>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {/* Main Chat */}
                    <div className="col-md-9 chat chat-fixed-height">
                      <div className="chat-header d-flex align-items-center">
                        <div className="avatar-container d-flex align-items-center">
                          <img
                            className="avatar rounded-circle me-2"
                            src={selectedUser?.picture}
                            alt="userImage"
                          />
                          {selectedUser?.status === 'online' && (
                            <div className="online header-online"></div>
                          )}
                        </div>
                        <div className="chat-usersection d-flex justify-content-between align-items-center flex-grow-1">
                          <div className="ms-2">
                            <h3 className="fs-5">{selectedUser?.name}</h3>
                            <p className="username">{selectedUser?.username}</p>
                          </div>
                          <div className="d-flex align-items-center">
                            <div className="search-container" ref={searchRef}>
                              {!isSearchOpen ? (
                                <button
                                  className="input-group-buttons"
                                  type="button"
                                  onClick={handleButtonClick}
                                >
                                  <img
                                    src={searchIcon.src}
                                    alt=""
                                    className=""
                                    width={26}
                                    height={26}
                                    className="object-fit-contain me-1"
                                  />
                                </button>
                              ) : (
                                <form
                                  className="d-flex align-items-center"
                                  role="search"
                                >
                                  <input
                                    className="form-control"
                                    placeholder="Search your message here"
                                    aria-label="Search"
                                    type="search"
                                    onChange={(e: any) =>
                                      setSearchText(e.target.value)
                                    }
                                  />
                                </form>
                              )}
                            </div>

                            <button
                              className="input-group-buttons dropdown-toggle"
                              type="button"
                              id="dropdownMenuButton1"
                              data-bs-toggle="dropdown"
                              aria-expanded="false"
                            >
                              <img
                                src={moreIcon.src}
                                alt=""
                                width={28}
                                height={28}
                                className="object-fit-contain"
                              />
                              <div className="shadow-sm">
                                <ul
                                  className="dropdown-menu message-dropdown-menu"
                                  aria-labelledby="dropdownMenuButton1"
                                >
                                  <li>
                                    <a className="dropdown-item" href="#">
                                      <p className="user-option-text">
                                        Block User
                                      </p>
                                    </a>
                                  </li>
                                  <li>
                                    <a className="dropdown-item" href="#">
                                      <p className="user-option-text">
                                        Clear Chat
                                      </p>
                                    </a>
                                  </li>
                                  <li>
                                    <a className="dropdown-item" href="#">
                                      <p className="user-option-text">
                                        Mute User
                                      </p>
                                    </a>
                                  </li>
                                  <li>
                                    <a className="dropdown-item" href="#">
                                      <p className="delete-text">Delete Chat</p>
                                    </a>
                                  </li>
                                </ul>
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>

                      {!searchText.length ? (
                        <div className="chat-container">
                          <small className="text-center d-block pt-3">
                            12:10 AM
                          </small>
                          <div className="chat-bubble me-2">
                            <p className="mb-0">
                              Congratulation for new car! 🥳🎉
                            </p>
                          </div>
                          <div className="chat-bubble me-2">
                            <p className="mb-0">What car is that?</p>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-5 ms-1 chat-container">
                          <div className="mb-5">
                            <div className="custom-select-dropdown w-25">
                              <select
                                className="form-control"
                                name="unit"
                                // onChange={handleChange}
                                // value={values.unit}
                                required
                              >
                                <option value="">Date</option>
                                <option value="Older Than Week">
                                  Older Than Week
                                </option>
                                <option value="Older than Month">
                                  Older than Month
                                </option>
                                <option value="Older than 6 Month">
                                  Older than 6 Month
                                </option>
                                <option value="Older than a Year">
                                  Older than a Year
                                </option>
                                <option value="Custom Range">
                                  Custom Range
                                </option>
                              </select>
                              <img
                                src={dropdown.src}
                                className="dropdown-icon"
                                alt="dropdown"
                              />
                            </div>
                            <button className="btn-filled ms-2">
                              Mentioned RFQ
                            </button>
                            <button className="btn-filled ms-2">
                              Mentioned PO
                            </button>
                          </div>
                          <div className="chat-content-height">
                            {users.map((user) => (
                              <li
                                key={user.id}
                                className="list-group-item d-flex align-items-center search-result-container"
                                style={{
                                  cursor: 'pointer',
                                  justifyContent: 'space-between',
                                }}
                              >
                                <div className="d-flex align-items-center">
                                  <img
                                    src={user.picture}
                                    alt={user.name}
                                    className="avatar rounded-circle me-2"
                                  />
                                  <div className="offline"></div>
                                  <div>
                                    <p className="mb-0 text-black ms-5">
                                      Lorem ipsum dolor sit amet,{' '}
                                      <span className="text-info">
                                        consectetur{' '}
                                      </span>
                                      adipiscing elit. Vivamus...
                                    </p>
                                  </div>
                                </div>
                                <small className="pt-1">Yesterday</small>
                              </li>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <div className="input-group chat-box mb-3">
                          <button className="input-group-buttons">
                            <img
                              src={addIcon.src}
                              alt="add"
                              className="add-icon"
                            />
                          </button>

                          <Mention
                            className=" card flex justify-content-center form-control chat-textbox mention_class"
                            value={value}
                            onChange={(e: any) => setValue(e.target.value)}
                            placeholder="Write a message..."
                            suggestions={suggestions} // Pass the suggestions array
                            itemTemplate={itemTemplate} // Specify the template for suggestions
                            onSearch={onSearch}
                            field="username"
                          />

                          <button
                            className="mic-button"
                            // onClick={() => setOpenRFD(true)}
                            id="dropdownRFQ"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                          >
                            <img
                              className="mentionIcon"
                              src={mentionIcon.src}
                              alt="mention"
                            />
                          </button>
                          <div className="shadow-sm">
                            <ul
                              className="dropdown-menu message-dropdown-menu"
                              aria-labelledby="dropdownRFQ"
                            >
                              <li>
                                <a
                                  className="dropdown-item cursor-pointer"
                                  onClick={() => setOpenMessageOrder(true)}
                                >
                                  <p className="user-option-text">Mention PO</p>
                                </a>
                              </li>
                              <li>
                                <a
                                  onClick={() => setOpenRFD(true)}
                                  className="dropdown-item cursor-pointer"
                                >
                                  <p className="user-option-text">
                                    Mention RFQ
                                  </p>
                                </a>
                              </li>
                            </ul>
                          </div>

                          <button className="mic-button">
                            <img
                              className="micIcon"
                              src={micIcon.src}
                              alt="mic"
                            />
                          </button>
                          <button
                            className="input-group-buttons object-fit-contain"
                            // onClick={() => setOpenMessageOrder(true)}
                          >
                            <img
                              className="send-button"
                              src={sendIcon.src}
                              alt="sendIcon"
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                // For small screens, show the list of users or the chat panel based on isChatOpen
                <div className="d-xl-none">
                  {!isChatOpen ? (
                    <div className="col-md-12 bg-white chat-fixed-height">
                      <form
                        className="d-flex align-items-center mb-3"
                        role="search"
                      >
                        <input
                          className="form-control pe-5 ps-5"
                          placeholder="Search"
                          aria-label="Search"
                          type="search"
                        />
                      </form>
                      <ul className="custom-list-group">
                        {users.map((user) => (
                          <li
                            key={user.id}
                            className={`list-group-item d-flex align-items-center ${
                              user.id === selectedUser?.id ? 'active' : ''
                            }`}
                            onClick={() => handleUserClick(user)}
                            style={{
                              cursor: 'pointer',
                              justifyContent: 'space-between',
                            }}
                          >
                            <div className="d-flex align-items-center">
                              <img
                                src={user.picture}
                                alt={user.name}
                                className="avatar rounded-circle me-2"
                              />
                              {selectedUser?.status === 'online' ? (
                                <div className="online-sidebar"></div>
                              ) : (
                                <div className="offline"></div>
                              )}
                              <div>
                                <p className="mb-0 text-black">{user.name}</p>
                                <p className="greeting-text">Thank you!</p>
                              </div>
                            </div>
                            <small className="align-self-baseline pt-1">
                              12:10 AM
                            </small>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="container-fluid">
                      <div className="row">
                        {/* Main Chat */}
                        <div className="col-md-12 chat">
                          <div className="card chat-fixed-height overflow-hidden">
                            <div
                              className={
                                !isMediumScreen && isChatOpen
                                  ? 'mobile-second-card-body'
                                  : 'card-body'
                              }
                            >
                              {!isChatHeaderHidden && (
                                <div className="chat-header d-flex align-items-center">
                                  <div className="avatar-container d-flex align-items-center">
                                    <button
                                      className="input-group-buttons"
                                      onClick={handleBackClick}
                                    >
                                      <img
                                        src={backIcon.src}
                                        alt="backBtn"
                                        width={28}
                                        height={28}
                                      />
                                    </button>
                                    <img
                                      className="avatar rounded-circle me-2"
                                      src={selectedUser?.picture}
                                      alt="userImage"
                                    />
                                    {selectedUser?.status === 'online' && (
                                      <div className="online header-online"></div>
                                    )}
                                  </div>
                                  <div className="chat-usersection d-flex justify-content-between align-items-center flex-grow-1">
                                    <div>
                                      <h3 className="fs-5">
                                        {selectedUser?.name}
                                      </h3>
                                      <p className="username">
                                        {selectedUser?.username}
                                      </p>
                                    </div>
                                    <div className="d-flex align-items-center">
                                      <div
                                        className="search-container"
                                        ref={searchRef}
                                      >
                                        {!isSearchOpen ? (
                                          <button
                                            className="input-group-buttons"
                                            type="button"
                                            onClick={handleButtonClick}
                                          >
                                            <img
                                              src={searchIcon.src}
                                              alt=""
                                              className="me-2"
                                              width={26}
                                              height={26}
                                              className="object-fit-contain"
                                            />
                                          </button>
                                        ) : (
                                          <form
                                            className="d-flex align-items-center"
                                            role="search"
                                          >
                                            <input
                                              className="form-control"
                                              placeholder="Search message here"
                                              aria-label="Search"
                                              type="search"
                                            />
                                          </form>
                                        )}
                                      </div>
                                      <button
                                        className="input-group-buttons dropdown-toggle"
                                        type="button"
                                        id="dropdownMenuButton1"
                                        data-bs-toggle="dropdown"
                                        aria-expanded="false"
                                      >
                                        <img
                                          src={moreIcon.src}
                                          alt=""
                                          width={28}
                                          height={28}
                                          className="object-fit-contain"
                                        />
                                        <div className="shadow-sm">
                                          <ul
                                            className="dropdown-menu"
                                            aria-labelledby="dropdownMenuButton1"
                                          >
                                            <li>
                                              <a
                                                className="dropdown-item mb-2"
                                                href="#"
                                              >
                                                <p className="user-option-text">
                                                  Block User
                                                </p>
                                              </a>
                                            </li>
                                            <li>
                                              <a
                                                className="dropdown-item  mb-2"
                                                href="#"
                                              >
                                                <p className="user-option-text">
                                                  Clear Chat
                                                </p>
                                              </a>
                                            </li>
                                            <li>
                                              <a
                                                className="dropdown-item  mb-2"
                                                href="#"
                                              >
                                                <p className="user-option-text">
                                                  Mute User
                                                </p>
                                              </a>
                                            </li>
                                            <li>
                                              <a
                                                className="dropdown-item "
                                                href="#"
                                              >
                                                <p className="delete-text">
                                                  Delete Chat
                                                </p>
                                              </a>
                                            </li>
                                          </ul>
                                        </div>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}

                              <div className="search-container" ref={searchRef}>
                                {isSearchOpen && (
                                  <div className="chat-header d-flex align-items-center">
                                    <div className="avatar-container d-flex align-items-center">
                                      <button
                                        className="input-group-buttons"
                                        onClick={handleBackClick}
                                      >
                                        <img
                                          src={backIcon.src}
                                          alt="backBtn"
                                          width={28}
                                          height={28}
                                        />
                                      </button>
                                      <form
                                        className="d-flex align-items-center"
                                        role="search"
                                      >
                                        <input
                                          className="form-control .form-control__input"
                                          placeholder="Search your message here"
                                          type="search"
                                          onChange={(e: any) =>
                                            setSearchText(e.target.value)
                                          }
                                        />
                                      </form>
                                    </div>
                                  </div>
                                )}

                                {/* Chat messages */}
                                {!searchText?.length ? (
                                  <div className="mobile-chat-container chat-fixed-height">
                                    {/* Dummy messages */}
                                    <small className="text-center d-block pt-3">
                                      12:10 AM
                                    </small>

                                    <div className="chat-bubble me-2">
                                      <p className="mb-0">
                                        Congratulation for new car! 🥳🎉
                                      </p>
                                    </div>
                                    <div className="chat-bubble me-2">
                                      <p className="mb-0">What car is that?</p>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="pt-5 ms-1 chat-container">
                                    <div className="mb-5">
                                      <div className="custom-select-dropdown w-25">
                                        <select
                                          className="form-control"
                                          name="unit"
                                          // onChange={handleChange}
                                          // value={values.unit}
                                          required
                                        >
                                          <option value="">Date</option>
                                          <option value="Older Than Week">
                                            Older Than Week
                                          </option>
                                          <option value="Older than Month">
                                            Older than Month
                                          </option>
                                          <option value="Older than 6 Month">
                                            Older than 6 Month
                                          </option>
                                          <option value="Older than a Year">
                                            Older than a Year
                                          </option>
                                          <option value="Custom Range">
                                            Custom Range
                                          </option>
                                        </select>
                                        <img
                                          src={dropdown.src}
                                          className="dropdown-icon"
                                          alt="dropdown"
                                        />
                                      </div>
                                      <button className="btn-filled ms-2">
                                        Mentioned RFQ
                                      </button>
                                      <button className="btn-filled ms-2">
                                        Mentioned PO
                                      </button>
                                    </div>
                                    <div className="chat-content-height">
                                      {users.map((user) => (
                                        <li
                                          key={user.id}
                                          className="list-group-item d-flex align-items-center search-result-container"
                                          style={{
                                            cursor: 'pointer',
                                            justifyContent: 'space-between',
                                          }}
                                        >
                                          <div className="d-flex align-items-center">
                                            <img
                                              src={user.picture}
                                              alt={user.name}
                                              className="avatar rounded-circle me-2"
                                            />
                                            <div className="offline"></div>
                                            <div>
                                              <p className="mb-0 text-black ms-5">
                                                Lorem ipsum dolor sit amet,{' '}
                                                <span className="text-info">
                                                  consectetur{' '}
                                                </span>
                                                adipiscing elit. Vivamus...
                                              </p>
                                            </div>
                                          </div>
                                          <small className="pt-1">
                                            Yesterday
                                          </small>
                                        </li>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* Type something section */}
                              <div className="input-group chat-box">
                                <button
                                  className="input-group-buttons"
                                  onClick={() => console.log('add message')}
                                >
                                  <img
                                    src={addIcon.src}
                                    alt="add"
                                    className="add-icon"
                                  />
                                </button>

                                <Mention
                                  className=" card flex justify-content-center form-control chat-textbox mention_class"
                                  value={value}
                                  onChange={(e: any) =>
                                    setValue(e.target.value)
                                  }
                                  placeholder="Write a message..."
                                  suggestions={suggestions} // Pass the suggestions array
                                  itemTemplate={itemTemplate} // Specify the template for suggestions
                                  onSearch={onSearch}
                                  field="username"
                                />
                                <button
                                  className="mic-button"
                                  // onClick={() => setOpenRFD(true)}
                                  id="dropdownRFQ"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                >
                                  <img
                                    className="mentionIcon"
                                    src={mentionIcon.src}
                                    alt="mention"
                                  />
                                </button>
                                <div className="shadow-sm">
                                  <ul
                                    className="dropdown-menu message-dropdown-menu"
                                    aria-labelledby="dropdownRFQ"
                                  >
                                    <li>
                                      <a
                                        className="dropdown-item cursor-pointer"
                                        onClick={() =>
                                          setOpenMessageOrder(true)
                                        }
                                      >
                                        <p className="user-option-text">
                                          Mention PO
                                        </p>
                                      </a>
                                    </li>
                                    <li>
                                      <a
                                        onClick={() => setOpenRFD(true)}
                                        className="dropdown-item cursor-pointer"
                                      >
                                        <p className="user-option-text">
                                          Mention RFQ
                                        </p>
                                      </a>
                                    </li>
                                  </ul>
                                </div>

                                <button
                                  className="mic-button"
                                  // onClick={() => console.log('mic working!')}
                                >
                                  <img
                                    className="micIcon"
                                    src={micIcon.src}
                                    alt="mic"
                                  />
                                </button>
                                <button
                                  className="input-group-buttons"
                                  // onClick={() => console.log('send message')}
                                >
                                  <img
                                    className="send-button"
                                    src={sendIcon.src}
                                    alt="sendIcon"
                                  />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {openRFD && <RFDMessageModal onClose={() => setOpenRFD(false)} />}
        {openMessageOrder && (
          <OrderMessageModal onClose={() => setOpenMessageOrder(false)} />
        )}
      </div>
    </div>
  );
};

export default Message;
