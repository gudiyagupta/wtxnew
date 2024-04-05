'use client';
import React, { useEffect, useLayoutEffect, useState } from 'react';
import searchIcon from '../../../assets/Search.png';
import moreIcon from '../../../assets/moreIcon.png';
import addIcon from '../../../assets/addIcon.png';
import sendIcon from '../../../assets/sendIcon.png';
import micIcon from '../../../assets/micIcon.png';
import backIcon from '../../../assets/Chevron-left.png';
import Filters from '../../../components/modal/filters';

interface Users {
  id: number;
  name: string;
  picture: string;
  status: string;
  username: string;
}

const Message = () => {
  const [users, setUsers] = useState<Users[]>([]);
  const [selectedUser, setSelectedUser] = useState<Users | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);
  const [isLargeScreen, setIsLargeScreen] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);

  useEffect(() => {
    // Generate 10 random user names
    const randomUsers: Users[] = Array.from({ length: 10 }, (_, index) => ({
      id: index + 1,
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
                          <div className="d-flex">
                            <img
                              src={searchIcon.src}
                              alt=""
                              className="me-2"
                              width={24}
                              height={24}
                            />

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
                                width={24}
                                height={24}
                              />
                              <div className="shadow-sm">
                                <ul
                                  className="dropdown-menu"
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

                      {/* Chat messages go here */}
                      <div className="chat-container">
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
                      {/* Type something section */}
                      <div>
                        <div className="input-group chat-box mb-3">
                          <button
                            className="input-group-buttons"
                            onClick={() => setOpen(true)}
                          >
                            <img
                              src={addIcon.src}
                              alt="add"
                              className="add-icon"
                            />
                          </button>
                          <input
                            type="text"
                            className="form-control chat-textbox"
                            placeholder="Write a message..."
                          />
                          <button
                            className="mic-button"
                            onClick={() => console.log('mic working!')}
                          >
                            <img
                              className="micIcon"
                              src={micIcon.src}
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
                              {/* Chat header */}
                              <div className="chat-header d-flex align-items-center">
                                {/* Avatar */}
                                <div className="avatar-container d-flex align-items-center">
                                  {/* Avatar image */}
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
                                  {/* Online status */}
                                  {selectedUser?.status === 'online' && (
                                    <div className="online header-online"></div>
                                  )}
                                </div>
                                {/* User details and more options */}
                                <div className="chat-usersection d-flex justify-content-between align-items-center flex-grow-1">
                                  <div>
                                    <h3 className="fs-5">
                                      {selectedUser?.name}
                                    </h3>
                                    <p className="username">
                                      {selectedUser?.username}
                                    </p>
                                  </div>
                                  <div className="d-flex">
                                    {/* Search icon */}
                                    <img
                                      src={searchIcon.src}
                                      alt=""
                                      className="me-2"
                                      width={24}
                                      height={24}
                                    />
                                    {/* More options dropdown */}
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
                                        width={24}
                                        height={24}
                                      />
                                      {/* Dropdown menu */}
                                      <div className="shadow-sm">
                                <ul
                                  className="dropdown-menu"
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

                              {/* Chat messages */}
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
                                  <p className="mb-0">What car is that?</p>
                                </div>
                              </div>
                            </div>

                            {/* Type something section */}
                            {/* <div className="card-footer"> */}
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
                              <input
                                type="text"
                                className="form-control chat-textbox"
                                placeholder="Write a message..."
                              />
                              <button
                                className="mic-button"
                                onClick={() => console.log('mic working!')}
                              >
                                <img
                                  className="micIcon"
                                  src={micIcon.src}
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
                    // </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {open && <Filters onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
};

export default Message;
