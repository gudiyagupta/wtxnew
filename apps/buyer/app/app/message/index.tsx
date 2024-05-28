'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useSubscription } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';

// Static imports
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
import {
  GET_CHATS,
  GET_MESSAGES,
  MENTION_PO,
  MENTION_RFQ,
} from '../../../graphql/queries';
import moment from 'moment';
import { Spinner } from '@wtx/shared/ui';
import {
  CREATE_MESSAGE,
  CREATE_CHAT,
  CLEAR_CHAT,
  MUTE_CHAT,
  DELETE_CHAT,
} from '../../../graphql/mutation/index';
import { CREATE_MESSAGE_SUBSCRIPTION } from '../../../graphql/subscription/index';

interface Users {
  id: string;
  name: string;
  picture: string;
  status: string;
  username: string;
}

const Message = () => {
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchChat, setSearchChat] = useState('');
  const [searchType, setSearchType] = useState('');
  const [searchMessage, setSearchMessage] = useState('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [createMessage] = useMutation(CREATE_MESSAGE);
  const [createChat] = useMutation(CREATE_CHAT);
  const [clearChat] = useMutation(CLEAR_CHAT);
  const [muteChat] = useMutation(MUTE_CHAT);
  const [deleteChat] = useMutation(DELETE_CHAT);
  const { data, loading, refetch } = useQuery(GET_CHATS);

  const {
    data: messageData,
    loading: messageLoader,
    refetch: refetchMessages,
  } = useQuery(GET_MESSAGES, {
    variables: {
      chatId: selectedUser?.id,
    },
    // skip: !s electedUser?.id,
  });
  const { data: poData, loading: poLoader } = useQuery(MENTION_PO, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });
  const { data: rfqdata, loading: rfqLoader } = useQuery(MENTION_RFQ, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
  });

  // Subscribe to chat messages
  useSubscription(CREATE_MESSAGE_SUBSCRIPTION, {
    onSubscriptionData: ({ subscriptionData }) => {
      console.log('data from socket', subscriptionData);

      // const newMessage = subscriptionData.data.chatMessage;
      // setChatMessages(prevMessages => [...prevMessages, newMessage]);
    },
  });
  const [users, setUsers] = useState<Users[]>([]);
  const [searchText, setSearchText] = useState('');
  const [hoveredUser, setHoveredUser] = useState<Users | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isMediumScreen, setIsMediumScreen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [suggestions, setSuggestions] = useState([]);
  const [isChatHeaderHidden, setIsChatHeaderHidden] = useState(false);
  const searchRef = useRef<any>(null);
  const chatContainerRef = useRef<any>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const mainChatList = searchChat.length > 0 ? searchChatList : chatList;

  // console.log('selected user', selectedUser, messageList);

  useEffect(() => {
    // Scroll to the bottom of the chat container when component mounts or when chatContainerRef changes
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current.scrollTop =
          chatContainerRef.current?.scrollHeight;
      }, 0);
    }
  }, [
    chatContainerRef,
    selectedUser,
    messageData,
    messageList,
    media,
    chatList,
    activeChatIndex,
  ]);

  useEffect(() => {
    const list: any = messageData?.searchMessages?.items || [];
    if (list?.length > 0) {
      const sortedData = list
        ?.slice()
        ?.sort(
          (a: any, b: any) =>
            new Date(a?.updatedAt).getTime() - new Date(b?.updatedAt).getTime()
        );
      setMessageList(sortedData);
    } else {
      if (messageData?.searchMessages?.items === null || list?.length === 0) {
        setMessageList([]);
      }
    }
  }, [selectedUser, messageData]);

  console.log('chatList', chatList);
  console.log('selectedUser', selectedUser);

  useEffect(() => {
    const cList: any = data?.searchChats?.items || null;

    if (cList) {
      const mDetails = localStorage.getItem('mDetails');
      console.log('mDetails', mDetails, cList);

      if (mDetails) {
        const parsedDetails = JSON.parse(mDetails);
        const newUser = cList.find(
          (item: any) => item.sellerId === parsedDetails?.id
        );
        console.log('newuser', newUser?.sellerId);
        if (!newUser?.sellerId) {
          const newUserFormattedData = {
            id: '',
            sellerId: parsedDetails?.id,
            ppdId: '',
            updatedAt: '',
            chatMessageId: '',
            receiverUser: {
              image: parsedDetails?.image,
              fullName: parsedDetails?.name,
            },
            muted: {
              buyer: false,
              seller: false,
              ppd: false,
            },
            lastMessage: {},
            unreadCount: {
              buyer: 0,
              seller: 0,
              ppd: 0,
            },
          };
          setChatList([newUserFormattedData, ...cList]);
          setSelectedUser(newUserFormattedData);
          setMessageId(parsedDetails);
          localStorage.removeItem('mDetails');
        } else {
          setChatList(cList);
          setSelectedUser(cList[activeChatIndex]);
        }
      } else {
        setChatList(cList?.length ? cList : []);
        setSelectedUser(cList?.length ? cList[activeChatIndex] : {});
      }
    }

    // console.log('fetching', messageData?.searchMessages?.items);
  }, [data]);

  // Function to group messages by updatedAt date
  const groupMessagesByDate = () => {
    const messagesByDate: any = {};
    messageList?.forEach((message: any) => {
      const updatedAtDate = message.updatedAt.split('T')[0];
      if (!messagesByDate[updatedAtDate]) {
        messagesByDate[updatedAtDate] = [];
      }
      messagesByDate[updatedAtDate].push(message);
    });
    return messagesByDate;
  };

  // Function to find common dates
  const findCommonDates = (messagesByDate: any) => {
    const commonDates = [];
    for (const date in messagesByDate) {
      if (messagesByDate[date].length >= 1) {
        commonDates.push(date);
      }
    }
    return commonDates;
  };

  // Group messages by updatedAt date
  const messagesByDate = groupMessagesByDate();

  // Find common dates
  const commonDates = findCommonDates(messagesByDate);

  // Create an array of messages for each common date
  const commonMessages: any = {};
  commonDates.forEach((date) => {
    commonMessages[date] = messagesByDate[date];
  });

  // Function to format date
  const formatDate = (date: any) => {
    const today = moment().format('YYYY-MM-DD');
    const yesterday = moment().subtract(1, 'day').format('YYYY-MM-DD');
    if (date === today) {
      return 'Today';
    } else if (date === yesterday) {
      return 'Yesterday';
    } else {
      return moment(date).format('YYYY-MM-DD');
    }
  };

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

  const onSearch = (event: any) => {
    const query = event.query;
    let filteredUsers: any = [];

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

  const handleUserClick = (user: any, index: number) => {
    setSelectedUser(user);
    setIsChatOpen(true);
    setActiveChatIndex(index);
  };

  const handleBackClick = () => {
    setIsChatOpen(false);
  };

  const clearChatHandler = async () => {
    try {
      const { data } = await clearChat({
        variables: {
          chatId: selectedUser?.id,
        },
      });
      if (!data?.clearChat?.success) {
        toast.error(data?.clearChat?.message);
      } else {
        toast.success(data?.clearChat?.message);
        refetchMessages();
        // refetch();
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      const { data } = await muteChat({
        variables: {
          chatId: selectedUser?.id,
          muteSeller: mute,
        },
      });
      if (!data?.muteChat?.success) {
        toast.error(data?.muteChat?.message);
      } else {
        toast.success(data?.muteChat?.message);
        refetch();
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const deleteChatHandler = async () => {
    try {
      const { data } = await deleteChat({
        variables: {
          chatId: selectedUser?.id,
        },
      });
      if (!data?.deleteChat?.success) {
        toast.error(data?.deleteChat?.message);
      } else {
        toast.success(data?.deleteChat?.message);
        refetch();
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const createChatHandler = async () => {
    try {
      const { data } = await createChat({
        variables: {
          input: {
            // Todo: Update this as per api data
            // ppdId: null,
            sellerId: selectedUser?.sellerId,
          },
        },
      });
      if (!data?.createChat?.success) {
        toast.error(data?.createChat?.message);
        return false;
      } else {
        toast.success(data?.createChat?.message);
        setMessageId('');
        // refetch();
        return true;
      }
    } catch (err: any) {
      console.log(err.message);
      return false;
    }
  };

  const sendMessageHandler = async () => {
    try {
      let chatCreated = true;
      if (messageId) {
        chatCreated = await createChatHandler();
      }
      console.log('chatCreated', chatCreated);

      if (chatCreated) {
        const { data } = await createMessage({
          variables: {
            input: {
              chatId: selectedUser?.id,
              ...(value?.length && {
                content: {
                  text: value,
                  type: 'text',
                },
              }),
              ...(media?.length && { media }),
            },
          },
        });
        if (!data?.createMessage?.success) {
          toast.error(data?.createMessage?.message);
        } else {
          setMessageList([...messageList, data?.createMessage?.data]);
          refetchMessages();
          setValue('');
          setMedia([]);
        }
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };

  const handleUploadImg = async (
    e: React.ChangeEvent<HTMLInputElement>,
    state: any,
    setState: any
  ) => {
    const toastId = toast.loading('Uploading...');
    try {
      e.preventDefault();

      if (e?.target?.files && e?.target?.files?.length > 0) {
        const uploadPromises = Array.from(e?.target?.files).map(
          async (item: any) => {
            const file = item;
            const result: any = await Storage.put(
              `WTX-${Math.random().toString(36).substring(2, 15)}.${
                file.name.split('.')[1]
              }`,
              file,
              { contentType: file.type }
            );
            const url = await Storage.get(result.key, { level: 'public' });
            const ImageUrl = url.split('?')[0];

            return {
              id: result.key,
              name: result.key,
              type: file?.type.includes('application')
                ? file.type
                : file?.type.substring(0, file?.type.indexOf('/')),
              url: ImageUrl,
            };
          }
        );

        const uploadResults = await Promise.all(uploadPromises);
        const newState = [...state, ...uploadResults];
        setState(newState);
        toast.success('Uploaded');
      }
    } catch (error: any) {
      console.log('err', error);
      toast.error(error?.message);
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemoveImage = (url: any, setState: any) => {
    setState((prev: any) => prev.filter((item: any) => item?.url !== url));
  };

  // Search chat logics

  // Function to search chat data based on receiverUser.fullName
  function searchChats(query: any) {
    console.log('i m reached');
    if (searchType === 'chat')
      return chatList.filter(
        (chat: any) =>
          chat.receiverUser &&
          chat.receiverUser.fullName.toLowerCase().includes(query.toLowerCase())
      );
    else
      return chatList.filter(
        (chat: any) =>
          chat.receiverUser &&
          chat.receiverUser.fullName.toLowerCase().includes(query.toLowerCase())
      );
  }

  // Function to simulate search delay
  function simulateSearchDelay(query: any, delay: any) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(searchChats(query));
      }, delay);
    });
  }

  // Debounce function
  function debounce(func: any, delay: any) {
    let timeoutId: any;
    return function (...args: any) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  }

  // Function to update search results in state
  const updateSearchResults = async (query: any) => {
    const searchResults = await simulateSearchDelay(query, 300); // Adjust the delay time as needed
    // Update state with search results
    setSearchChatList(searchResults);
  };

  // Debounced search function
  const debouncedSearch = debounce(updateSearchResults, 300); // Adjust the debounce delay time as needed

  // Function to handle input change
  const handleChange = (event: any) => {
    console.log('event', event.target.value);

    setSearchChat(event.target.value);
    // Call search function with a debounce delay
    debouncedSearch(event.target.value);
  };

  return (
    <Spinner show={(loading || messageLoader) && chatList.length == 0}>
      {chatList?.length > 0 ? (
        <div className="container">
          <div className="row h-100">
            <div className="col-sm-12 col-md-12 mt-5 h-100">
              <div className="card chat-fixed-height p-0 pe-2">
                <div
                  className={
                    !isMediumScreen && !isChatOpen
                      ? 'mobile-card-body'
                      : 'card-body'
                  }
                >
                  <div className="container-fluid h-100">
                    <div className="row h-100">
                      {/* Sidebar */}
                      <div
                        className={`col-md-12 col-lg-3 bg-white sidebar chat-fixed-height ${
                          isChatOpen ? 'd-none d-lg-block' : 'd-block'
                        }`}
                      >
                        <form
                          className="d-flex align-items-center mb-3"
                          role="search"
                        >
                          <input
                            className="form-control pe-1 ps-2"
                            placeholder="Search"
                            aria-label="Search"
                            type="search"
                            value={searchChat}
                            onChange={(e: any) => {
                              handleChange(e);
                              setSearchType('chat');
                            }}
                          />
                        </form>
                        <ul className="custom-list-group">
                          {mainChatList?.map((user: any, index: number) => (
                            <li
                              key={user.id}
                              className={`list-group-item d-flex align-items-center ${
                                user.id === selectedUser?.id
                                  ? 'active selected-user'
                                  : ''
                              } ${
                                user.id === hoveredUser?.id
                                  ? 'selected-user'
                                  : ''
                              }`}
                              onMouseEnter={() => setHoveredUser(user)}
                              onMouseLeave={() => setHoveredUser(null)}
                              onClick={() => handleUserClick(user, index)}
                              style={{
                                cursor: 'pointer',
                                justifyContent: 'space-between',
                              }}
                            >
                              <div className="d-flex align-items-center">
                                <img
                                  src={
                                    user.receiverUser?.image ||
                                    'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
                                  }
                                  alt={user.name}
                                  className="avatar rounded-circle me-2"
                                />
                                {/* {selectedUser?.status === 'online' ? (
                                <div className="online-sidebar"></div>
                              ) : (
                                <div className="offline"></div>
                              )} */}
                                <div className="ms-0">
                                  <p className="mb-0 text-black">
                                    {user.receiverUser?.fullName || 'N/A'}
                                  </p>
                                  <p className="greeting-text">
                                    {user?.lastMessage?.content?.text || ''}
                                  </p>
                                </div>
                              </div>
                              <div className="d-flex flex-column justify-space-between align-items-end">
                                <small className="align-self-baseline">
                                  {user?.updatedAt
                                    ? moment(user?.updatedAt).format('h:mm A')
                                    : ''}
                                </small>
                                <small
                                  className={`message-count ${
                                    user?.unreadCount?.buyer > 0
                                      ? 'visible'
                                      : 'invisible'
                                  }`}
                                >
                                  {user?.unreadCount?.buyer}
                                </small>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {/* Main Chat */}
                      <div
                        className={`col-md-12 col-lg-9 chat chat-fixed-height ${
                          !isChatOpen ? 'd-none d-lg-block' : 'd-block'
                        }`}
                      >
                        <div className="chat-header d-flex align-items-md-center flex-column flex-md-row">
                          <div className="avatar-container d-flex flex-row align-items-center">
                            <button
                              className="input-group-buttons d-block d-lg-none"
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
                              src={
                                selectedUser?.receiverUser?.image ||
                                'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png'
                              }
                              alt="userImage"
                            />
                            {selectedUser?.status === 'online' && (
                              <div className="online header-online"></div>
                            )}
                            <div className="">
                              <h3 className="fs-5">
                                {' '}
                                {selectedUser?.receiverUser?.fullName || 'N/A'}
                              </h3>
                              {/* <p className="username">{selectedUser?.username}</p> */}
                            </div>
                          </div>
                          <div className="chat-usersection d-flex justify-content-end justify-lg-content-between align-items-center flex-grow-1 mt-2 mt-md-0">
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
                                      className="form-control custom-search-width"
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
                                      <a
                                        className="dropdown-item"
                                        onClick={() => clearChatHandler()}
                                      >
                                        <p className="user-option-text">
                                          Clear Chat
                                        </p>
                                      </a>
                                    </li>
                                    <li>
                                      {/* Todo: Mute value based on Seller/PPD */}
                                      <a
                                        className="dropdown-item"
                                        onClick={() =>
                                          muteUnMuteChatHandler(
                                            !selectedUser?.muted?.seller
                                          )
                                        }
                                      >
                                        <p className="user-option-text">
                                          {selectedUser?.muted?.seller
                                            ? 'Unmute User'
                                            : 'Mute User'}
                                        </p>
                                      </a>
                                    </li>
                                    <li>
                                      <a
                                        className="dropdown-item"
                                        onClick={() => deleteChatHandler()}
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

                        <div
                          className={`${
                            media?.length > 0
                              ? 'message-fixed-height1'
                              : 'message-fixed-height'
                          } pb-2`}
                          ref={chatContainerRef}
                        >
                          <div className="chat-content">
                            {!searchText.length ? (
                              commonDates?.map((date: any) => (
                                <>
                                  <small
                                    className={`d-block pt-1 me-1 text-center text-black mt-1`}
                                  >
                                    {formatDate(date)}
                                  </small>
                                  {commonMessages[date]?.map((message: any) => (
                                    <div
                                      key={message?.id}
                                      className={`chat-container d-flex flex-column ${
                                        message?.sender === 'buyer'
                                          ? 'align-items-end'
                                          : 'align-items-start'
                                      }`}
                                    >
                                      {message?.media?.map(
                                        (item: any, index: any) => (
                                          <div
                                            key={index}
                                            className="mx-2 position-relative"
                                          >
                                            {item?.type === 'image' ? (
                                              <div className="d-flex gap-2 mb-2">
                                                <a
                                                  href={item?.url}
                                                  target="_blank"
                                                >
                                                  <img
                                                    alt="product_image"
                                                    src={item?.url}
                                                    height={100}
                                                    width={160}
                                                    style={{
                                                      cursor: 'pointer',
                                                      objectFit: 'cover',
                                                      borderRadius: 7,
                                                    }}
                                                  />
                                                </a>
                                              </div>
                                            ) : item?.type === 'video' ? (
                                              <a
                                                href={item?.url}
                                                target="_blank"
                                                className="d-flex gap-2 mb-2 mx-2 position-relative bg-light rounded-2 text-dark"
                                                key={index}
                                              >
                                                <video
                                                  autoPlay
                                                  muted
                                                  loop
                                                  className="d-block "
                                                  style={{
                                                    width: '160px',
                                                    height: '100px',
                                                    borderRadius: '10px',
                                                  }}
                                                >
                                                  <source
                                                    src={item?.url}
                                                    type="video/mp4"
                                                  />
                                                </video>
                                              </a>
                                            ) : item?.type ===
                                                'application/msword' ||
                                              item?.type ==
                                                'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ? (
                                              <div className="d-flex gap-2">
                                                <a
                                                  href={item?.url}
                                                  target="_blank"
                                                  className="mb-2"
                                                >
                                                  <img
                                                    alt="product_image"
                                                    src={
                                                      'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
                                                    }
                                                    height={100}
                                                    width={100}
                                                    style={{
                                                      cursor: 'pointer',
                                                      objectFit: 'contain',
                                                      borderRadius: 7,
                                                    }}
                                                  />
                                                </a>
                                              </div>
                                            ) : (
                                              <div className="d-flex gap-2">
                                                <a
                                                  href={item?.url}
                                                  target="_blank"
                                                >
                                                  <img
                                                    alt="product_image"
                                                    src={
                                                      'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                                    }
                                                    height={100}
                                                    width={100}
                                                    style={{
                                                      cursor: 'pointer',
                                                      objectFit: 'contain',
                                                      borderRadius: 7,
                                                    }}
                                                  />
                                                </a>
                                              </div>
                                            )}
                                          </div>
                                        )
                                      )}
                                      {message?.content?.text && (
                                        <div className={`chat-bubble mb-2`}>
                                          <p className="mb-0">
                                            {message?.content?.text}
                                          </p>
                                        </div>
                                      )}
                                      <small className={`d-block pt-0 me-1`}>
                                        {moment(message?.updatedAt).format(
                                          'h:mm A'
                                        )}
                                      </small>
                                    </div>
                                  ))}
                                </>
                              ))
                            ) : (
                              <div className="pt-5 ms-1 chat-container">
                                <div className="mb-5">
                                  <div className="custom-select-dropdown w-25">
                                    <select
                                      className="form-control selectpicker"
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
                          </div>
                        </div>
                        <div>
                          <div className="input-group chat-box chat-box-expanded mb-3 ps-5 d-flex flex-column">
                            {/* <button className="input-group-buttons">
                            <img
                              src={addIcon.src}
                              alt="add"
                              className="add-icon"
                            />
                          </button> */}
                            <div className="d-flex pb-5 w-100 overflow-auto">
                              {media?.map((item: any, index: any) => (
                                <div
                                  key={index}
                                  className="mx-2 position-relative"
                                >
                                  {item?.type === 'image' ? (
                                    <div className="d-flex gap-2">
                                      <a href={item?.url} target="_blank">
                                        <img
                                          alt="product_image"
                                          src={item?.url}
                                          height={100}
                                          width={160}
                                          style={{
                                            cursor: 'pointer',
                                            objectFit: 'cover',
                                            borderRadius: 7,
                                          }}
                                        />
                                      </a>
                                      <i
                                        className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                        key={item?.id}
                                        onClick={() =>
                                          handleRemoveImage(item?.url, setMedia)
                                        }
                                      ></i>
                                    </div>
                                  ) : item?.type === 'video' ? (
                                    <a
                                      href={item?.url}
                                      target="_blank"
                                      className="d-flex gap-2 mx-2 position-relative bg-light rounded-2 text-dark"
                                      key={index}
                                    >
                                      <video
                                        autoPlay
                                        muted
                                        loop
                                        className="d-block "
                                        style={{
                                          width: '160px',
                                          height: '100px',
                                          borderRadius: '10px',
                                        }}
                                      >
                                        <source
                                          src={item?.url}
                                          type="video/mp4"
                                        />
                                      </video>
                                      <i
                                        className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                        key={item?.url}
                                        onClick={() =>
                                          handleRemoveImage(item?.url, setMedia)
                                        }
                                      ></i>
                                    </a>
                                  ) : item?.type === 'application/msword' ||
                                    item?.type ==
                                      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ? (
                                    <div className="d-flex gap-2">
                                      <a href={item?.url} target="_blank">
                                        <img
                                          alt="product_image"
                                          src={
                                            'https://cdn-icons-png.flaticon.com/512/3997/3997559.png'
                                          }
                                          height={100}
                                          width={100}
                                          style={{
                                            cursor: 'pointer',
                                            objectFit: 'contain',
                                            borderRadius: 7,
                                          }}
                                        />
                                      </a>
                                      <i
                                        className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                        key={item?.id}
                                        onClick={() =>
                                          handleRemoveImage(item?.url, setMedia)
                                        }
                                      ></i>
                                    </div>
                                  ) : (
                                    <div className="d-flex gap-2">
                                      <a href={item?.url} target="_blank">
                                        <img
                                          alt="product_image"
                                          src={
                                            'https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png'
                                          }
                                          height={100}
                                          width={100}
                                          style={{
                                            cursor: 'pointer',
                                            objectFit: 'contain',
                                            borderRadius: 7,
                                          }}
                                        />
                                      </a>
                                      <i
                                        className="bi bi-x-circle-fill p-1 position-absolute top-0 end-0 cursor-pointer"
                                        key={item?.id}
                                        onClick={() =>
                                          handleRemoveImage(item?.url, setMedia)
                                        }
                                      ></i>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>

                            <div className="d-flex">
                              <input
                                type="text"
                                className=" card flex justify-content-center form-control chat-textbox mention_class"
                                value={value}
                                onChange={(e: any) => setValue(e.target.value)}
                                placeholder="Write a message..."
                                onKeyUp={(event: any) => {
                                  if (event.key === 'Enter') {
                                    sendMessageHandler();
                                  }
                                }}
                                // suggestions={suggestions} // Pass the suggestions array
                                // itemTemplate={itemTemplate} // Specify the template for suggestions
                                // onSearch={onSearch}
                                // field="username"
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

                              <button className="mic-button">
                                <input
                                  id="fileUpload"
                                  type="file"
                                  style={{ display: 'none' }}
                                  multiple
                                  accept="image/*, .pdf, .doc, .docx, .mp4"
                                  onChange={(e) =>
                                    handleUploadImg(e, media, setMedia)
                                  }
                                />
                                <label htmlFor="fileUpload">
                                  <img
                                    className="micIcon cursor-pointer"
                                    src={
                                      'https://static-00.iconduck.com/assets.00/mail-attachment-icon-555x1024-zv1qenpa.png'
                                    }
                                    alt="attachement"
                                  />
                                </label>
                              </button>
                              <button
                                className="input-group-buttons object-fit-contain"
                                onClick={sendMessageHandler}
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
                </div>
              </div>
            </div>

            {openRFD && (
              <RFDMessageModal
                data={rfqdata}
                onClose={() => setOpenRFD(false)}
              />
            )}
            {openMessageOrder && (
              <OrderMessageModal
                data={poData}
                onClose={() => setOpenMessageOrder(false)}
              />
            )}
          </div>
        </div>
      ) : (
        chatList && (
          <div className="d-flex h-50-custom justify-content-center align-items-center">
            <h2>No Messages found !</h2>
          </div>
        )
      )}
    </Spinner>
  );
};

export default Message;
