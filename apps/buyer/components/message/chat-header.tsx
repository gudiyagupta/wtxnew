import React, { useState, useRef, useEffect } from 'react';
import searchIcon from '../../assets/searchIcon.png';
import moreIcon from '../../assets/moreIcon.png';
import backIcon from '../../assets/Chevron-left.png';
import ProfileModal from './profile-modal';
import Cookies from 'js-cookie';
import { getUserData } from '../../utils/functions';
import moment from 'moment';
import { GroupParticipantsAvatar } from '@wtx/shared/ui';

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
  blockUnblockChatHandler: (block: boolean) => void;
  onGroupDetailsOpen?: () => void;
  groupChatOnlineCount?: number;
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
  blockUnblockChatHandler,
  onGroupDetailsOpen,
  groupChatOnlineCount=0,
}) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profileUserData, setProfileUserData] = useState<any>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const toggleDropdown = () => {
    setShowDropdown((prev) => !prev);
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  // Close dropdown when clicking outside of it
  useEffect(() => {
    if (!showDropdown) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDropdown]);

  // Format last seen timestamp
  const formatLastSeen = (lastSeen: string) => {
    if (!lastSeen) return 'recently';
    
    const now = moment();
    const lastSeenMoment = moment(lastSeen);
    const diffInMinutes = now.diff(lastSeenMoment, 'minutes');
    
    if (diffInMinutes < 1) {
      return 'just now';
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    } else if (diffInMinutes < 1440) { // 24 hours
      const diffInHours = now.diff(lastSeenMoment, 'hours');
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else if (diffInMinutes < 10080) { // 7 days
      const diffInDays = now.diff(lastSeenMoment, 'days');
      return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    } else {
      return lastSeenMoment.format('MMM DD, YYYY');
    }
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
    if (typeof setIsChatOpen === 'function') {
      setIsChatOpen();
    }
  };

  // Function to determine user type and get user ID for profile
  const getUserProfileInfo = (chatUser: any) => {
    const currentUserId = Cookies.get('userId');
    
    if (!currentUserId || !chatUser) {
      return null;
    }

    // Check if current user is the buyer
    if (chatUser.buyerId === currentUserId) {
      // We are logged in as buyer, so we want to see the other user's profile
      if (chatUser.sellerId) {
        return { userId: chatUser.sellerId, userType: 'seller' };
      } else if (chatUser.ppdId) {
        return { userId: chatUser.ppdId, userType: 'ppd' };
      } else if (chatUser.transxId) {
        return { userId: chatUser.transxId, userType: 'transx' };
      }
    }
    
    // If current user is not the buyer, they must be the other user type
    if (chatUser.sellerId === currentUserId) {
      return { userId: chatUser.buyerId, userType: 'buyer' };
    } else if (chatUser.ppdId === currentUserId) {
      return { userId: chatUser.buyerId, userType: 'buyer' };
    } else if (chatUser.transxId === currentUserId) {
      return { userId: chatUser.buyerId, userType: 'buyer' };
    }

    return null;
  };

  // Function to fetch user data from API
  const fetchUserData = async (userId: string, userType: string) => {
    try {
      setProfileLoading(true);
      const data = await getUserData(userId, userType);
      return data;
    } catch (error) {
      console.error('Error fetching user data:', error);
      throw error;
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle profile modal open
  const handleProfileOpen = async () => {
    if (!selectedUser) return;

    const profileInfo = getUserProfileInfo(selectedUser);
    if (!profileInfo) {
      console.error('Could not determine user profile info');
      return;
    }

    try {
      const userData = await fetchUserData(profileInfo.userId, profileInfo.userType);
      setProfileUserData({
        ...userData,
        chatUser: selectedUser // Pass chat user data for RFQ filtering
      });
      setIsProfileOpen(true);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // Still open modal with basic info
      setProfileUserData({
        basicInfo: {
          name: selectedUser?.receiverUser?.fullName || 'Unknown User',
          image: selectedUser?.receiverUser?.image || null,
          userType: profileInfo.userType
        },
        chatUser: selectedUser // Pass chat user data for RFQ filtering
      });
      setIsProfileOpen(true);
    }
  };
  // Check if this is a group chat (has GoX partner)
  const isGroupChat = !!selectedUser?.isGroupChat || (!!selectedUser?.transxId && (!!selectedUser?.sellerId || !!selectedUser?.ppdId));
  
  // Check mute state
  const groupMuted = !!(
    selectedUser?.muted?.buyer ||
    selectedUser?.muted?.seller ||
    selectedUser?.muted?.ppd ||
    selectedUser?.muted?.transx
  );
  const directMuted = !!(
    (selectedUser?.ppdId && selectedUser?.muted?.ppd) ||
    (selectedUser?.sellerId && selectedUser?.muted?.seller) ||
    (selectedUser?.transxId && selectedUser?.muted?.transx)
  );
  const isMuted = isGroupChat ? groupMuted : directMuted;

  const isBlocked = !!selectedUser?.isBlockedByMe;
  
  // Get group chat name format: <Execution direction> · <Primary counterparty> – <GoX partner>
  const getGroupChatName = () => {
    if (!isGroupChat) return userName?.name || selectedUser?.receiverUser?.fullName;

    return (
      selectedUser?.groupName ||
      selectedUser?.groupDetails?.groupName ||
      'Group'
    );
  };

  // Get online participant count for group chats
  const getOnlineStatus = () => {
    if (!isGroupChat) {
      return selectedUser?.receiverUser?.isOnline 
        ? 'Online' 
        : selectedUser?.receiverUser?.lastSeen 
          ? `Last seen ${formatLastSeen(selectedUser.receiverUser.lastSeen)}`
          : 'Offline';
    }
    // Use the prop passed from parent
    if (groupChatOnlineCount === 0) {
      return 'No one online';
    }
    return `${groupChatOnlineCount} online`;
  };

  return (
    <>
      <div className="chat-header d-flex align-items-md-center flex-column flex-md-row">
        <div className="avatar-container d-flex flex-row align-items-center">
          <button
            className="input-group-buttons d-block"
            onClick={handleBackClick}
          >
            <img src={backIcon.src} alt="Back" width={28} height={28} />
          </button>
          {isGroupChat ? (
            <GroupParticipantsAvatar
              participants={selectedUser?.participants}
              fallbackName={getGroupChatName()}
              size={48}
              className="me-2"
            />
          ) : (
            <img
              className="avatar rounded-circle me-2"
              src={
                selectedUser?.receiverUser?.image ||
                'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
              }
              alt="User"
            />
          )}
          {/* {selectedUser?.receiverUser?.isOnline && (
            <div className="online header-online"></div>
          )} */}
          <div>
            <h3 className="fs-5 mb-0">
              {getGroupChatName()}
            </h3>
            <small className="text-muted">
              {isGroupChat && (
                <span className="d-inline-flex align-items-center gap-1">
                  <span className="online-dot" style={{ 
                    width: '8px', 
                    height: '8px', 
                    borderRadius: '50%', 
                    backgroundColor: groupChatOnlineCount > 0 ? '#28a745' : '#6c757d',
                    display: 'inline-block'
                  }}></span>
                  {getOnlineStatus()}
                </span>
              )}
              {!isGroupChat && getOnlineStatus()}
            </small>
          </div>
        </div>
        <div className="chat-usersection d-flex justify-content-end justify-lg-content-between align-items-center flex-grow-1 mt-2 mt-md-0">
          <div className="d-flex align-items-center">
            {/* Profile/Group Details Button */}
            {isGroupChat ? (
              <button
                className="input-group-buttons me-2"
                type="button"
                onClick={onGroupDetailsOpen || handleProfileOpen}
                title="Group Details"
                disabled={profileLoading || !selectedUser}
              >
                {profileLoading ? (
                  <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                ) : (
                  <i className="bi bi-info-circle fs-3"></i>
                )}
              </button>
            ) : (
              <button
                className="input-group-buttons me-2"
                type="button"
                onClick={handleProfileOpen}
                title="View Profile"
                disabled={profileLoading || !selectedUser}
              >
                {profileLoading ? (
                  <div className="spinner-border spinner-border-sm" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                ) : (
                  <i className="bi bi-person-circle fs-3"></i>
                )}
              </button>
            )}
            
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
            <div className="position-relative" ref={dropdownRef}>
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
                    <a
                      className="dropdown-item cursor-pointer"
                      onClick={() => {
                        setShowDropdown(false);
                        clearChatHandler();
                      }}
                    >
                      <p className="user-option-text">Clear Chat</p>
                    </a>
                  </li>
                  <li>
                    <a
                      className="dropdown-item cursor-pointer"
                      onClick={() => {
                        setShowDropdown(false);
                        muteUnMuteChatHandler(
                          isGroupChat
                            ? !groupMuted
                            : selectedUser?.ppdId
                            ? !selectedUser?.muted?.ppd
                            : selectedUser?.sellerId
                            ? !selectedUser?.muted?.seller
                            : !selectedUser?.muted?.transx
                        );
                      }}
                    >
                      <p className="user-option-text">
                        {isGroupChat ? (
                          isMuted ? 'Unmute Group' : 'Mute Group'
                        ) : (
                          (selectedUser?.ppdId && selectedUser?.muted?.ppd) ||
                          (selectedUser?.sellerId && selectedUser?.muted?.seller) ||
                          (selectedUser?.transxId && selectedUser?.muted?.transx)
                            ? 'Unmute User'
                            : 'Mute User'
                        )}
                      </p>
                    </a>
                  </li>
                  {!isGroupChat && (
                    <li>
                      <a
                        className="dropdown-item cursor-pointer"
                        onClick={() => {
                          setShowDropdown(false);
                          blockUnblockChatHandler(!isBlocked);
                        }}
                      >
                        <p className="user-option-text">
                          {isBlocked ? 'Unblock User' : 'Block User'}
                        </p>
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Muted Notification Banner - Below header, above border line */}
      {isMuted && (
        <div
          style={{
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            padding: '6px 10px',
            marginTop: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <i 
            className="bi bi-bell-slash" 
            style={{ 
              color: '#6c757d',
              fontSize: '18px',
              flexShrink: 0
            }}
          ></i>
          <span style={{ color: '#6c757d', fontSize: '14px' }}>
            This chat is muted you will not receive notifications
          </span>
        </div>
      )}
      <hr style={{ margin: '8px 20px', borderBottom: '1px solid #e0e0e0' }} />

      {/* Profile Modal */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => {
          setIsProfileOpen(false);
          setProfileUserData(null);
        }}
        userData={profileUserData}
        loading={profileLoading}
      />
    </>
  );
};

export default ChatHeader;

