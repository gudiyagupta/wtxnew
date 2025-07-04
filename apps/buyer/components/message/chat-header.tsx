import React, { useState, useRef } from 'react';
import searchIcon from '../../assets/searchIcon.png';
import moreIcon from '../../assets/moreIcon.png';
import backIcon from '../../assets/Chevron-left.png';

type ChatHeaderProps = {
  selectedUser: any;
  userName: { name?: string } | null;
  searchMessage: string;
  setSearchMessage: (value: string) => void;
  messageList: { content: { text: string } }[] | null;
  setSearchMessageList: (list: { content: { text: string } }[]) => void;
  SetStartDate: (date: string) => void;
  SetEndDate: (date: string) => void;
  setCustomSelected: (selected: boolean) => void;
  clearChatHandler: () => void;
  setIsChatOpen: any;
  muteUnMuteChatHandler: (status: boolean) => void;
};

const ChatHeader: React.FC<ChatHeaderProps> = ({
  selectedUser,
  userName,
  searchMessage,
  setSearchMessage,
  messageList,
  setSearchMessageList,
  SetStartDate,
  SetEndDate,
  setCustomSelected,
  setIsChatOpen,
  clearChatHandler,
  muteUnMuteChatHandler,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const toggleDropdown = () => {
    setShowDropdown((prev) => !prev);
  };


  const searchRef = useRef<HTMLDivElement>(null);
  //  toggle for showing the search Bar
  const toggleSearch = () => setIsSearchOpen((prev) => !prev);
  //   Frontend Search searching on basis of user message bases on chatId
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchMessage(value);

    if (!value) {
      SetStartDate('');
      SetEndDate('');
      setCustomSelected(false);
    }
    setSearchMessageList(
      messageList?.filter((item) =>
        item?.content?.text.toLowerCase().includes(value.toLowerCase())
      ) || []
    );
  };
  const handleBackClick = () => {
    setIsChatOpen(false);
  };
  return (
    <div className="chat-header d-flex align-items-md-center flex-column flex-md-row">
      <div className="avatar-container d-flex flex-row align-items-center">
        <button
          className="input-group-buttons d-block d-lg-none"
          onClick={handleBackClick}
        >
          <img src={backIcon.src} alt="Back" width={28} height={28} />
        </button>
        <img
          className="avatar rounded-circle me-2"
          src={
            selectedUser?.receiverUser?.image ||
            'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
          }
          alt="User"
        />
        {selectedUser?.status === 'online' && (
          <div className="online header-online"></div>
        )}
        <h3 className="fs-5">
          {userName?.name || selectedUser?.receiverUser?.fullName || 'N/A'}
        </h3>
      </div>
      <div className="chat-usersection d-flex justify-content-end justify-lg-content-between align-items-center flex-grow-1 mt-2 mt-md-0">
        <div className="d-flex align-items-center">
          <div className="search-container" ref={searchRef}>
            {!isSearchOpen ? (
              <button
                className="input-group-buttons"
                type="button"
                onClick={toggleSearch}
              >
                <img
                  src={searchIcon.src}
                  alt="Search"
                  width={26}
                  height={26}
                  className="object-fit-contain me-1"
                />
              </button>
            ) : (
              <form className="d-flex align-items-center" role="search">
                <input
                  className="form-control custom-search-width"
                  placeholder="Search your message here"
                  aria-label="Search"
                  type="search"
                  value={searchMessage}
                  onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
                  onChange={handleSearchChange}
                />
              </form>
            )}
          </div>
          <div className="position-relative">
            <button
              className="input-group-buttons"
              type="button"
              onClick={toggleDropdown}
            >
              <img
                src={moreIcon.src}
                alt="More"
                width={28}
                height={28}
                className="object-fit-contain"
              />
            </button>

            {showDropdown && (
              <ul className="dropdown-menu show message-dropdown-menu more-button">
                <li>
                  <a className="dropdown-item" onClick={clearChatHandler}>
                    <p className="user-option-text">Clear Chat</p>
                  </a>
                </li>
                <li>
                  <a
                    className="dropdown-item"
                    onClick={() =>
                      muteUnMuteChatHandler(
                        selectedUser?.ppdId
                          ? !selectedUser?.muted?.ppd
                          : selectedUser?.sellerId
                            ? !selectedUser?.muted?.seller
                            : !selectedUser?.muted?.transx
                      )
                    }
                  >
                    <p className="user-option-text">
                      {(selectedUser?.ppdId && selectedUser?.muted?.ppd) ||
                        (selectedUser?.sellerId && selectedUser?.muted?.seller) ||
                        (selectedUser?.transxId && selectedUser?.muted?.transx)
                        ? 'Unmute User'
                        : 'Mute User'}
                    </p>
                  </a>
                </li>
              </ul>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
