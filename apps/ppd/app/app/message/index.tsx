'use client';
import React, {ChangeEvent, useEffect, useRef, useState } from 'react';
import searchIcon from '../../../assets/searchIcon.png';
import moreIcon from '../../../assets/moreIcon.png';
import addIcon from '../../../assets/addIcon.png';
import sendIcon from '../../../assets/sendIcon.png';
import micIcon from '../../../assets/micIcon.png';
import backIcon from '../../../assets/Chevron-left.png';
import { Mention } from 'primereact/mention';
import mention from '../../../assets/Mention.png';
import attachFile from '../../../assets/fileAttach.png';
import MentionPoModal from '../../../components/modal/mention-po';
import MentionRfqModal from '../../../components/modal/mention-rfq';
import fruit from '../../../assets/Mango.png';

// import RFDMessageModal from '../../../components/modal/rfd-message';
// import OrderMessageModal from '../../../components/modal/order-message';

interface Users {
  id: string;
  name: string;
  picture: string;
  status: string;
  username: string;
}

const Message = () => {
  const searchRef = useRef<HTMLDivElement>(null);

  const [users, setUsers] = useState<Users[]>([]);
  const [selectedUser, setSelectedUser] = useState<Users | null>(null);
  const [hoveredUser, setHoveredUser] = useState<Users | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [suggestions, setSuggestions] = useState([]);
  const [isChatHeaderHidden, setIsChatHeaderHidden] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');

  const [openPo, setOpenPo] = useState(false);
  const [openRfQ, setOpenRfq] = useState(false);

  const handleButtonClick = () => {
    setIsSearchOpen(true);
    setIsChatHeaderHidden(true);
  };

  const handleSearchOutsideClick = (e: any) => {
    if (e && e.target && !searchRef?.current?.contains(e.target)) {
        setIsSearchOpen(false);
        setIsChatHeaderHidden(false);
    }
};

  useEffect(() => {
    document.addEventListener('mousedown', handleSearchOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleSearchOutsideClick);
    };
  }, []);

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

  //   const onSearch = (event:any) => {
  //     const query = event.query;
  //     let filteredUsers = [];

  //     if (!query.trim().length) {
  //       filteredUsers = users;
  //     } else {
  //       filteredUsers = users.filter((user) => {
  //         return user.username.toLowerCase().includes(query.toLowerCase());
  //       });
  //     }

  //     setSuggestions(filteredUsers);
  //   };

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
      setIsMediumScreen(window.innerWidth >= 768);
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

  const handleChangeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const data = {
    img: fruit,
    descp:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu',
    day: 'Yesterday',
  };

  return (
    <div className="container">
      <div className="row">
        <div className="col-sm-12 col-md-12 mt-5">
          <div className="card">
            <div
              className={
                !isMediumScreen && !isChatOpen
                  ? 'mobile-card-body'
                  : 'card-body'
              }
            >
              {isMediumScreen ? (
                // For medium and large screens, show the chat UI
                <div className="container-fluid">
                  <div className="row">
                    {/* Sidebar */}
                    <div className="col-md-4 bg-white sidebar">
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
                        {users.map((user) => (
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
                    {/* Main Chat */}
                    <div className="col-md-8 chat">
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
                          <div>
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
                                    onChange={handleChangeSearch}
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

                      {search === '' ? (
                        <>
                          {/* Chat messages go here */}
                          <div className="chat-container ">
                            <small className="text-center d-block pt-3">
                              12:10 AM
                            </small>
                            {/* Display dummy messages */}
                            <div className="chat-bubble me-2">
                              <p className="mb-0">
                                Congratulation for new car! 🥳🎉
                              </p>
                            </div>
                            <div className="chat-bubble me-2">
                              <p className="mb-0">What car is that?</p>
                            </div>
                            {/* Dummy messages end */}
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Search Listings shows here on search something */}
                          <div className="search_listing p-md-3">
                            <div className="row pt-3 listing-container">
                              <div className="col-lg-4 col-md-4 col-xs-12 ">
                                <select className="form-select form-select-sm rounded cm-custom-select">
                                  <option value="">Date</option>
                                  <option value="week">Older than week</option>
                                  <option value="month">Older than month</option>
                                  <option value="6months">Older than 6 month</option>
                                  <option value="year">Older than a Year</option>
                                  <option value="range">Custom Range</option>
                                </select>
                              </div>
                              <div className="col-lg-4 col-md-4 col-xs-12">
                                <button className="btn-internal-7 btn-sm">
                                  Mentioned RFQ
                                </button>
                              </div>
                              <div className="col-lg-4 col-md-4 col-xs-12">
                                <button className="btn-internal-7 btn-sm">
                                  Mentioned PO
                                </button>
                              </div>
                            </div>
                            {[...new Array(10)]?.map((_, index) => (
                              <>
                                {/* Listiings of search  */}
                                <div className="col-md-12 mt-3">
                                  <div className="review_details">
                                    <div className="row listing-container">
                                      <div className="col-md-10 d-flex align-items-center">
                                        <div className="d-flex align-items-center">
                                          <img
                                            src={data.img.src}
                                            className="avatar rounded-circle me-2"
                                            alt="User Avatar"
                                          />
                                          <p className="mx-md-6 mt-2 mt-md-0 listing_descp">
                                            {data.descp}
                                          </p>
                                        </div>
                                      </div>
                                      <div className="col-md-2 d-flex justify-content-md-end justify-content-center align-items-center">
                                        <p>{data.day}</p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            ))}
                          </div>
                        </>
                      )}
                      {/* Type something section */}

                      <div>
                        <div className="input-group chat-box">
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
                            onChange={(e: ChangeEvent<HTMLInputElement>) => {
                              setValue(e.target.value);
                            }}
                            placeholder="Write a message..."
                            suggestions={suggestions} // Pass the suggestions array
                            itemTemplate={itemTemplate} // Specify the template for suggestions
                            // onSearch={onSearch}
                            field="username"
                          />

                          <button
                            className="input-group-buttons dropdown-toggle mic-button"
                            type="button"
                            id="dropdownMenuButton1"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                            // onClick={() => setOpenRFD(true)}
                          >
                            <img
                              className="micIcon"
                              src={mention.src}
                              alt="mic"
                            />
                            <div className="shadow-sm">
                              <ul
                                className="dropdown-menu message-dropdown-menu mention_dropdown"
                                aria-labelledby="dropdownMenuButton1"
                              >
                                <li onClick={() => setOpenPo(true)}>
                                  <a className="dropdown-item" href="#">
                                    <p className="user-option-text">
                                      Mention PO
                                    </p>
                                  </a>
                                </li>
                                <li onClick={() => setOpenRfq(true)}>
                                  <a className="dropdown-item" href="#">
                                    <p className="user-option-text">
                                      Mention RFQ
                                    </p>
                                  </a>
                                </li>
                              </ul>
                            </div>
                          </button>
                          <button
                            className="attach-file-button"
                            onClick={() => setOpenRFD(true)}
                          >
                            <img
                              className="micIcon"
                              src={attachFile.src}
                              alt="mic"
                            />
                          </button>
                          <button
                            className="input-group-buttons object-fit-contain"
                            onClick={() => setOpenMessageOrder(true)}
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
                <div className="d-md-none">
                  {!isChatOpen ? (
                    <div className="col-md-12 bg-white">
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
                          <div className="card">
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
                                              width={26}
                                              height={26}
                                              className="object-fit-contain me-2"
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
                                          aria-label="Search"
                                          type="search"
                                          autoFocus
                                          onChange={handleChangeSearch}
                                        />
                                      </form>
                                    </div>
                                  </div>
                                )}

                                {search === '' ? (
                                  <>
                                    <div className="mobile-chat-container">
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
                                        <p className="mb-0">
                                          What car is that?
                                        </p>
                                      </div>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    {/* Search Listings shows here on search something */}
                                    <div className="search_listing">
                                      <div className="d-flex pt-3 listing-container">
                                      <div className="row pt-3 listing-container">
                                        <div className="col-12 ">
                                          <select className="form-select form-select-sm rounded cm-custom-select">
                                            <option>Date</option>
                                            <option>Older than week</option>
                                            <option>Older than month</option>
                                            <option>Older than 6 month</option>
                                            <option>Older than a Year</option>
                                            <option>Custom Range</option>
                                          </select>
                                        </div>
                                        {/* <div className='row align-items-center pt-4 justify-content-center'> */}
                                        <div className="col-12 mt-3">
                                          <button className="btn-internal-7  w-100">
                                            Mentioned RFQ
                                          </button>
                                        </div>
                                        <div className="col-12 mt-3 ">
                                          <button className="btn-internal-7  w-100">
                                            Mentioned PO
                                          </button>
                                        </div>
                                        {/* </div> */}
                                        
                                      </div>
                                      </div>
                                      {[...new Array(10)]?.map((_, index) => (
                                        <>
                                          {/* Listiings of search  */}
                                          <div className="col-md-12 mt-3">
                                            <div className="review_details">
                                              <div className="row listing-container">
                                                <div className="col-md-10 d-flex align-items-center">
                                                  <div className="d-flex align-items-center listing-container">
                                                    <img
                                                      src={data.img.src}
                                                      className="avatar rounded-circle me-2"
                                                      alt="User Avatar"
                                                    />
                                                    <p className="mx-md-6 mt-2 mt-md-0 listing_descp">
                                                      {data.descp}
                                                    </p>
                                                  </div>
                                                </div>
                                                <div className="col-md-2 d-flex justify-content-md-end justify-content-center align-items-center">
                                                  <p>{data.day}</p>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </>
                                      ))}
                                    </div>
                                  </>
                                )}
                                {/* Chat messages */}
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
                                  //   onChange={(e) => setValue(e.target.value)}
                                  placeholder="Write a message..."
                                  suggestions={suggestions} // Pass the suggestions array
                                  itemTemplate={itemTemplate} // Specify the template for suggestions
                                  //   onSearch={onSearch}
                                  field="username"
                                />
                                <button
                                  className="input-group-buttons dropdown-toggle mic-button"
                                  type="button"
                                  id="dropdownMenuButton1"
                                  data-bs-toggle="dropdown"
                                  aria-expanded="false"
                                  // onClick={() => setOpenRFD(true)}
                                >
                                  <img
                                    className="micIcon"
                                    src={mention.src}
                                    alt="mic"
                                  />
                                  <div className="shadow-sm">
                                    <ul
                                      className="dropdown-menu message-dropdown-menu mention_dropdown"
                                      aria-labelledby="dropdownMenuButton1"
                                    >
                                      <li onClick={() => setOpenPo(true)}>
                                        <a className="dropdown-item" href="#">
                                          <p className="user-option-text">
                                            Mention PO
                                          </p>
                                        </a>
                                      </li>
                                      <li onClick={() => setOpenRfq(true)}>
                                        <a className="dropdown-item" href="#">
                                          <p className="user-option-text">
                                            Mention RFQ
                                          </p>
                                        </a>
                                      </li>
                                    </ul>
                                  </div>
                                </button>
                                <button
                                  className="attach-file-button"
                                  onClick={() => setOpenRFD(true)}
                                >
                                  <img
                                    className="micIcon"
                                    src={attachFile.src}
                                    alt="mic"
                                  />
                                </button>
                                <button
                                  className="input-group-buttons"
                                  onClick={() => console.log('send message')}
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

        {openPo && (
          <MentionPoModal
            onClose={() => setOpenPo(false)}
            setValue={setValue}
            value={value}
          />
        )}
        {openRfQ && (
          <MentionRfqModal
            onClose={() => setOpenRfq(false)}
            setValue={setValue}
            value={value}
          />
        )}
      </div>
    </div>
  );
};

export default Message;