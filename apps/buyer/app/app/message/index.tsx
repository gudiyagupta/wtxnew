'use client';
import React, { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useSubscription } from '@apollo/client';
import { toast } from 'react-hot-toast';
import { Storage } from 'aws-amplify';
import moment from 'moment';
import { usePathname, useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';

// Static imports
import searchIcon from '../../../assets/searchIcon.png';
import moreIcon from '../../../assets/moreIcon.png';
import sendIcon from '../../../assets/sendIcon.png';
import mentionIcon from '../../../assets/Mention.png';
import backIcon from '../../../assets/Chevron-left.png';
import attachFile from '../../../assets/fileAttach.png';
// import { Mention } from 'primereact/mention';
import RFDMessageModal from '../../../components/modal/rfd-message';
import OrderMessageModal from '../../../components/modal/order-message';
import datePickerImage from '../../../assets/datepicker.png';

import {
  GET_CHATS,
  GET_MESSAGES,
  MENTION_PO,
  MENTION_RFQ,
} from '../../../graphql/queries';
import { Spinner } from '@wtx/shared/ui';
import {
  CREATE_MESSAGE,
  CREATE_CHAT,
  CLEAR_CHAT,
  MUTE_CHAT,
  DELETE_CHAT,
  MESSAGE_MARK_AS_READ,
} from '../../../graphql/mutation/index';
import {
  CREATE_MESSAGE_SUBSCRIPTION,
  CREATE_CHAT_SUBSCRIPTION,
} from '../../../graphql/subscription/index';
import { formatDate } from 'apps/buyer/utils/functions';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import { Messagesocket } from 'apps/buyer/utils/messageSocket';
import { MessageSocketListener } from 'apps/buyer/utils/SocketData';

const Message = () => {
  const pathName = usePathname();
  const searchRef = useRef<any>(null);
  const chatContainerRef = useRef<any>(null);
  const router = useRouter();
  // States
  const [messageId, setMessageId] = useState('');
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [media, setMedia] = useState<any>([]);
  const [searchChat, setSearchChat] = useState('');
  const [searchType, setSearchType] = useState('');
  const [searchMessage, setSearchMessage] = useState('');
  const [searchChatList, setSearchChatList] = useState<any>([]);
  const [searchMessageList, setSearchMessageList] = useState<any>([]);
  const [hoveredUser, setHoveredUser] = useState<any>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [openRFD, setOpenRFD] = useState<boolean>(false);
  const [openMessageOrder, setOpenMessageOrder] = useState<boolean>(false);
  const [value, setValue] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [chatList, setChatList] = useState<any>([]);
  const [messageList, setMessageList] = useState<any>([]);
  const mainChatList = searchChat.length > 0 ? searchChatList : chatList;
  const [mentionedPoList, setMentionedPoList] = useState<any>([]);
  const [mentionedRfqList, setMentionedRfqList] = useState<any>([]);
  const [customSelected, setCustomSelected] = useState<any>(false);
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetEndDate] = useState('');
  const [filters, setFilters] = useState({
    mentionedPo: false,
    mentionedRfq: false,
  });
  const [userName, setUserName] = useState<{
    name: string;
    index: number;
  } | null>(null);
  // Mutations / Queries and Subscriptions
  const [createMessage] = useMutation(CREATE_MESSAGE);
  const [createChat] = useMutation(CREATE_CHAT);
  const [clearChat] = useMutation(CLEAR_CHAT);
  const [markMessagesAsRead] = useMutation(MESSAGE_MARK_AS_READ);
  const [muteChat] = useMutation(MUTE_CHAT);
  const [deleteChat] = useMutation(DELETE_CHAT);
  useMessageSocketHook();
  const { data, loading, refetch } = useQuery(GET_CHATS, {
    fetchPolicy: 'network-only',
  });
  const {
    data: messageData,
    loading: messageLoader,
    refetch: refetchMessages,
  } = useQuery(GET_MESSAGES, {
    variables: {
      chatId: selectedUser?.id,
    },
    skip: !selectedUser?.id,
    fetchPolicy: 'network-only',
  });
  const intervalRef = useRef<any>();
  const CreateChatBody={
    ...(selectedUser?.ppdId && { ppdId: selectedUser?.ppdId }),
    ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
    ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
  }

  useEffect(() => {
     // Initialize socket listeners
      const cleanup = MessageSocketListener(Messagesocket,setChatList,CreateChatBody);
      // Cleanup listeners on unmount or socket change
      return cleanup;
  }, [Messagesocket,isChatOpen]);
console.log("chatList",chatList)
  // useEffect(() => {
  //   if (selectedUser?.id) {
  //     intervalRef.current = setInterval(() => {
  //       refetchMessages();
  //       MarkMessageAsRead(selectedUser?.id);
  //     }, 10000); // 10 seconds

  //     return () => clearInterval(intervalRef.current);
  //   }
  // }, [selectedUser, refetchMessages]);
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     refetch();
  //   }, 10000);

  //   return () => clearInterval(interval);
  // }, [refetch]);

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

  // Subscribe to new messages
  useSubscription(CREATE_MESSAGE_SUBSCRIPTION, {
    onSubscriptionData: ({ subscriptionData }) => {
      console.log('data from socket', subscriptionData);
      // chatId
      // messageId
    },
  });

  // Subscribe to new chats
  useSubscription(CREATE_CHAT_SUBSCRIPTION, {
    onSubscriptionData: ({ subscriptionData }) => {
      console.log('data from socket', subscriptionData);
    },
  });

  // Scroll to the bottom of the chat container when component mounts or when chatContainerRef changes
  useEffect(() => {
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
    searchMessageList,
    mentionedPoList,
    mentionedRfqList,
  ]);

  // Updating messageList in new message list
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

  // Updating chatlist with new chats
  // useEffect(() => {
  //   const cList: any = data?.searchChats?.items || null;
  //   if (cList) {
  //     const mDetails = window.localStorage.getItem('mDetails');
  //     // If trying to chat with new user for the first time
  //     if (mDetails) {
  //       const parsedDetails = JSON.parse(mDetails);
  //       {
  //         /* Need Atttention */
  //       }
  //       const newUser = cList.find((item: any) =>
  //         parsedDetails?.sellerId
  //           ? item.sellerId === parsedDetails?.sellerId
  //           : item.ppdId
  //           ? item.ppdId === parsedDetails?.ppdId
  //           : item.transxId === parsedDetails?.transxId
  //       );
  //      if (
  //         (parsedDetails?.sellerId && !newUser?.sellerId) ||
  //         (parsedDetails?.ppdId && !newUser?.ppdId) ||
  //         (parsedDetails?.transxId && !newUser?.transxId)
  //       ) {
  //         {
  //           /* Need Atttention */
  //         }
  //         const newUserFormattedData = {
  //           id: '',
  //           sellerId: parsedDetails?.sellerId ? parsedDetails?.sellerId : null, // Need attention
  //           ppdId: parsedDetails?.ppdId ? parsedDetails?.ppdId : null, // Need attentio
  //           transxId: parsedDetails?.transxId ? parsedDetails?.transxId : null, // Need attentio
  //           updatedAt: '',
  //           chatMessageId: '',
  //           receiverUser: {
  //             image: parsedDetails?.image,
  //             fullName: parsedDetails?.name,
  //           },
  //           muted: {
  //             buyer: false,
  //             seller: false,
  //             ppd: false,
  //           },
  //           lastMessage: {},
  //           unreadCount: {
  //             buyer: 0,
  //             seller: 0,
  //             ppd: 0,
  //             transx: 0
  //           },
  //         };

  //         setChatList([newUserFormattedData, ...cList]);
  //         setSelectedUser(newUserFormattedData);
  //         setMessageId(parsedDetails);
  //         localStorage.removeItem('mDetails');
  //       } else {
  //         setChatList(cList);
  //         setSelectedUser(cList[activeChatIndex]);
  //       }
  //     } else {
  //       localStorage.removeItem('mDetails');
  //       setChatList(cList?.length ? cList : []);
  //       setSelectedUser(cList?.length ? cList[activeChatIndex] : {});
  //     }
  //   }
  // }, [data]);

  useEffect(() => {
    const cList: any = data?.searchChats?.items || [];
    if (!cList) return;

    const mDetails = window.localStorage.getItem('mDetails');
    console.log('mDetails:', mDetails);

    if (mDetails) {
      const parsedDetails = JSON.parse(mDetails);

      // Identify the type of user (buyer, seller, ppd, transx)
      const newUser = cList?.find((item: any) =>
        parsedDetails?.buyerId
          ? item.buyerId === parsedDetails.buyerId
          : parsedDetails?.sellerId
          ? item.sellerId === parsedDetails.sellerId
          : parsedDetails?.ppdId
          ? item.ppdId === parsedDetails.ppdId
          : parsedDetails?.transxId
          ? item.transxId === parsedDetails.transxId
          : false
      );

      if (
        (parsedDetails?.buyerId && !newUser?.buyerId) ||
        (parsedDetails?.sellerId && !newUser?.sellerId) ||
        (parsedDetails?.ppdId && !newUser?.ppdId) ||
        (parsedDetails?.transxId && !newUser?.transxId)
      ) {
        // Create a new user object if they don't exist in the current list
        const newUserFormattedData = {
          id: '',
          buyerId: parsedDetails?.buyerId || null,
          sellerId: parsedDetails?.sellerId || null,
          ppdId: parsedDetails?.ppdId || null,
          transxId: parsedDetails?.transxId || null,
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
            transx: false,
          },
          lastMessage: {},
          unreadCount: {
            buyer: 0,
            seller: 0,
            ppd: 0,
            transx: 0,
          },
        };

        setChatList([newUserFormattedData, ...cList]);
        setSelectedUser(newUserFormattedData);
        setMessageId(parsedDetails);
        // localStorage.removeItem('mDetails');
      } else {
        // Select the existing user from the list
        const matchedUserIndex = cList.findIndex((item: any) =>
          parsedDetails?.buyerId
            ? item.buyerId === parsedDetails.buyerId
            : parsedDetails?.sellerId
            ? item.sellerId === parsedDetails.sellerId
            : parsedDetails?.ppdId
            ? item.ppdId === parsedDetails.ppdId
            : parsedDetails?.transxId
            ? item.transxId === parsedDetails.transxId
            : false
        );

        setChatList(cList);
        setSelectedUser(
          cList[matchedUserIndex >= 0 ? matchedUserIndex : activeChatIndex]
        );
      }
    } else {
      // No `mDetails` present, just initialize with the existing list
      localStorage.removeItem('mDetails');
      setChatList(cList.length ? cList : []);
      setSelectedUser(cList.length ? cList[activeChatIndex] : {});
    }
  }, [data]);

  // Function to normalize the date to remove time components
  function normalizeDate(date: any) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  // Making mesage List as per our requirement i.e on basis of dates - show the messages with time

  // Function to group messages by updatedAt date
  const groupMessagesByDate = () => {
    const messagesByDate: any = {};
    const list = searchMessage?.length ? searchMessageList : messageList;
    list?.forEach((message: any) => {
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
  const formatChatDate = (date: any) => {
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
  };

  // When user clicks on particular chat
  const handleUserClick = (user: any, index: number) => {
    setUserName({ name: user.receiverUser?.fullName, index });
    setSelectedUser(user);
    setIsChatOpen(true);
    MarkMessageAsRead(user?.id);
    setActiveChatIndex(index);
    setMentionedPoList([]);
    setMentionedRfqList([]);
    setValue('');
  };

  const handleBackClick = () => {
    setIsChatOpen(false);
  };

  // Clear chat api call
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

  // Mute chat api call
  const muteUnMuteChatHandler = async (mute: boolean) => {
    try {
      const { data } = await muteChat({
        variables: {
          chatId: selectedUser?.id,
          muteSeller: selectedUser?.sellerId ? mute : false,
          mutePpd: selectedUser?.ppdId ? mute : false,
          muteTransx: selectedUser?.transxId ? mute : false,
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

  // Delete chat api call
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
  const MarkMessageAsRead = async (chatUserId: any) => {
    try {
      const { data } = await markMessagesAsRead({
        variables: {
          chatId: chatUserId,
        },
      });
      if (!data?.markMessagesAsRead?.success) {
        toast.error(data?.markMessagesAsRead?.message);
      } else {
        // toast.success(data?.markMessagesAsRead?.message);
      }
    } catch (err: any) {
      console.log(err.message);
      return '';
    }
  };
  // Create chat api call

  const createChatHandler = async () => {
    try {
      const { data } = await createChat({
        variables: {
          input: {
            // Need attention
            ...(selectedUser?.ppdId && { ppdId: selectedUser?.ppdId }),
            ...(selectedUser?.sellerId && { sellerId: selectedUser?.sellerId }),
            ...(selectedUser?.transxId && { transxId: selectedUser?.transxId }),
          },
        },
      });
      if (!data?.createChat?.success) {
        toast.error(data?.createChat?.message);
        return '';
      } else {
        // toast.success(data?.createChat?.message);
        // refetch();
        return data?.createChat.data.id;
      }
    } catch (err: any) {
      console.log(err.message);
      return '';
    }
  };

  // Create message api call
  const sendMessageHandler = async () => {
    try {
      let chatId = selectedUser?.id;
      if (!chatId) {
        chatId = await createChatHandler();
      }
      console.log('chatCreated', chatId);

      if (chatId?.length) {
        const { data } = await createMessage({
          variables: {
            input: {
              chatId: chatId,
              ...(value?.length && {
                content: {
                  text: value,
                  type: 'text',
                },
              }),
              ...(media?.length > 0 && { media }),
              ...(mentionedPoList?.length > 0 && {
                mentionedPOs: mentionedPoList,
              }),
              ...(mentionedRfqList?.length > 0 && {
                mentionedRFQs: mentionedRfqList,
              }),
            },
          },
        });
        if (!data?.createMessage?.success) {
          toast.error(data?.createMessage?.message);
        } else {
          toast.success('Message sent successfully');
          // setMessageList([...messageList, data?.createMessage?.data]);
          refetchMessages({
            variables: {
              chatId,
            },
          });
          refetch();
          setActiveChatIndex(0);
          setValue('');
          setMedia([]);
          setMentionedPoList([]);
          setMentionedRfqList([]);
          if (messageId) {
            setMessageId('');
          }
        }
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };

  // Upload attachements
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

  // Remove attachements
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
    setSearchChat(event.target.value);
    // Call search function with a debounce delay
    debouncedSearch(event.target.value);
  };
  const handleRFqRediredtion = (item: any) => {
    console.log('item', item);
    const QuoteIdData = rfqdata?.mentionRFQ?.items?.filter(
      (fd: any) => fd?.id === item?.id
    );
    console.log('QuoteIdData', QuoteIdData);
    if (item?.type === 'Open' || item?.type === 'Invited') {
      if (QuoteIdData?.length !== 0)
        router.push(
          `/app/rfq/view-details/ongoing/quote/${item?.id}/${QuoteIdData?.[0]?.quoteId}`
        );
      else {
        window.location.href = `/app/rfq/view-details/ongoing/open/${item?.id}`;
        // router.push(`/app/rfq/view-details/ongoing/open/${item?.id}`);
      }
    } else {
      window.location.href = `/app/rfq/view-details/accepted/ppd/raised/${item?.id}`;
      // router.push(`/app/rfq/view-details/accepted/ppd/raised/${item?.id}`);
    }
  };
  return (
    <Spinner show={(loading || messageLoader) && chatList.length == 0}>
      {chatList?.length > 0 ? (
        <div className="container">
          <div className="row h-100">
            <div className="col-sm-12 col-md-12 mt-5 h-100">
              <div className="card chat-fixed-height p-0 pe-2">
                <div className="card-body">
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
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                              }
                            }}
                          />
                        </form>
                        <ul className="custom-list-group">
                          {[...mainChatList] // Spread operator to create a shallow copy
                            .sort((a: any, b: any) => {
                              const dateA = new Date(
                                a.lastMessage?.createdAt || 0
                              ).getTime();
                              const dateB = new Date(
                                b.lastMessage?.createdAt || 0
                              ).getTime();
                              return dateB - dateA; // Sort in descending order
                            })
                            .map((user: any, index: number) => (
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
                                      {user?.lastMessage?.content?.text
                                        ?.length > 50
                                        ? user?.lastMessage?.content?.text?.slice(
                                            0,
                                            50
                                          ) + '....'
                                        : user?.lastMessage?.content?.text ||
                                          ''}
                                    </p>
                                  </div>
                                </div>
                                <div className="d-flex flex-column justify-space-between align-items-end">
                                  <small className="align-self-baseline">
                                    {user?.lastMessage?.createdAt
                                      ? formatDate(
                                          user?.lastMessage?.createdAt,
                                          'hh:mm A'
                                        )
                                      : ''}
                                  </small>
                                  {/* Need Atttention */}
                                  {(user?.ppdId && !user?.muted?.ppd) ||
                                    (user?.sellerId && !user?.muted?.seller) ||
                                    (user?.transxId && !user?.muted?.transx && (
                                      <small
                                        className={`message-count ${
                                          // Need attention - unreadCount.[userType]
                                          user?.unreadCount?.buyer > 0
                                            ? 'visible'
                                            : 'invisible'
                                        }`}
                                      >
                                        {/* Need attention - unreadCount.[userType] */}
                                        {user?.unreadCount?.buyer}
                                      </small>
                                    ))}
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
                            <div>
                              {userName?.name ||
                              selectedUser?.receiverUser?.fullName ? (
                                <h3 className="fs-5">
                                  {userName?.name ||
                                    selectedUser?.receiverUser?.fullName ||
                                    'N/A'}
                                </h3>
                              ) : (
                                'N/A'
                              )}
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
                                      value={searchMessage}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                          e.preventDefault();
                                        }
                                      }}
                                      onChange={(e: any) => {
                                        setSearchMessage(e.target.value);
                                        if (e.target.value === '') {
                                          SetStartDate('');
                                          SetEndDate('');
                                          setCustomSelected(false);
                                        }
                                        if (e.target.value) {
                                          setFilters({
                                            mentionedPo: false,
                                            mentionedRfq: false,
                                          });
                                        }
                                        const updatedMessageList =
                                          messageList?.filter((item: any) =>
                                            item?.content?.text
                                              .toLowerCase()
                                              .includes(
                                                e.target.value.toLowerCase()
                                              )
                                          );
                                        setSearchMessageList(
                                          updatedMessageList
                                        );
                                      }}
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
                                      <a
                                        className="dropdown-item"
                                        onClick={() => {
                                          {
                                            /* Need Atttention */
                                          }
                                          muteUnMuteChatHandler(
                                            selectedUser?.ppdId
                                              ? !selectedUser?.muted?.ppd
                                              : selectedUser?.sellerId
                                              ? !selectedUser?.muted?.seller
                                              : !selectedUser?.muted?.transx
                                          );
                                        }}
                                      >
                                        <p className="user-option-text">
                                          {/* Need Atttention */}
                                          {(selectedUser?.ppdId &&
                                            selectedUser?.muted?.ppd) ||
                                          (selectedUser?.sellerId &&
                                            selectedUser?.muted?.seller) ||
                                          (selectedUser?.transxId &&
                                            selectedUser?.muted?.transx)
                                            ? 'Unmute User'
                                            : 'Mute User'}
                                        </p>
                                      </a>
                                    </li>
                                    {/* <li>
                                      <a
                                        className="dropdown-item"
                                        onClick={() => deleteChatHandler()}
                                      >
                                        <p className="delete-text">
                                          Delete Chat
                                        </p>
                                      </a>
                                    </li> */}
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
                              : searchMessage?.length > 0
                              ? ''
                              : mentionedPoList?.length ||
                                mentionedRfqList?.length
                              ? 'message-fixed-height2'
                              : 'message-fixed-height'
                          } pb-2`}
                          ref={chatContainerRef}
                        >
                          <div className="mt-0">
                            <div className="pt-2 ms-1 chat-container">
                              {searchMessage?.length > 0 && (
                                <div
                                  className="d-flex"
                                  style={{ marginTop: '0px !important' }}
                                >
                                  <div className="custom-select-dropdown w-25">
                                    {/* <select
                                      className="form-control selectpicker"
                                      name="unit"
                                      onChange={(e: any) => {
                                        const dateFilter = e.target.value;
                                        let date = '';
                                        switch (dateFilter) {
                                          case 'Older Than Week':
                                            date = ThisNextWeekDate.endDate;
                                            setCustomSelected(false);
                                            return;
                                          case 'Older than Month':
                                            date = ThisPrevMonth.endDate;
                                            setCustomSelected(false);
                                            return;
                                          case 'Older than 6 Month':
                                            date = ThisPrev6Month.endDate;
                                            setCustomSelected(false);
                                            return;
                                          case 'Older than a Year':
                                            date = ThisPrevYear.endDate;
                                            setCustomSelected(false);
                                            return;
                                          case 'Custom Date':
                                            setCustomSelected(true);
                                            return;
                                        }
                                        const updatedMessageList =
                                          messageList?.filter(
                                            (item: any) =>
                                              new Date(item.updatedAt) >
                                              new Date(date)
                                          );
                                        setSearchMessageList(
                                          updatedMessageList
                                        );
                                      }}
                                    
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
                                      <option value="Custom Date">
                                        Custom Date
                                      </option>
                                    </select> */}
                                  </div>
                                  {customSelected && (
                                    <>
                                      <div className="p-0 add-vehicle w-20 ms-2">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            value={
                                              startDate
                                                ? moment(startDate)?.format('l')
                                                : ''
                                            }
                                            placeholderText="From"
                                            autoComplete="off"
                                            name="startDate"
                                            icon={
                                              <img
                                                src={datePickerImage?.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e: any) => {
                                              if (endDate) {
                                                const currentDateStart =
                                                  normalizeDate(new Date(e));

                                                const currentDateEnd =
                                                  normalizeDate(
                                                    new Date(endDate)
                                                  );

                                                if (
                                                  currentDateStart <
                                                  currentDateEnd
                                                ) {
                                                  toast.error(
                                                    'Start date cannot be less than End date'
                                                  );
                                                  return;
                                                }

                                                const updatedMessageList =
                                                  messageList?.filter(
                                                    (item: any) =>
                                                      normalizeDate(
                                                        new Date(item.updatedAt)
                                                      ) <= currentDateEnd &&
                                                      normalizeDate(
                                                        new Date(item.updatedAt)
                                                      ) >= currentDateStart
                                                  );
                                                setSearchMessageList(
                                                  updatedMessageList
                                                );
                                              }
                                              SetStartDate(e);
                                            }}
                                          />
                                        </label>
                                      </div>
                                      {/* <div className="p-0 w-20 p-md-1  add-vehicle pt-1 pt-lg-0 pt-md-0">
                                        <label className="w-100">
                                          <DatePicker
                                            showIcon
                                            value={
                                              endDate
                                                ? moment(endDate)?.format('l')
                                                : ''
                                            }
                                            autoComplete="off"
                                            placeholderText="To"
                                            maxDate={moment().toDate()}
                                            // minDate={startDate ? moment(startDate).toISOString() : ""}
                                            name="endDate"
                                            icon={
                                              <img
                                                src={datePickerImage.src}
                                                alt="datePciker"
                                                className="cursor-pointer"
                                              />
                                            }
                                            onChange={(e: any) => {
                                              console.log(
                                                'aa',
                                                new Date(e),
                                                new Date(startDate),
                                                messageList
                                              );

                                              const currentDateStart =
                                                normalizeDate(
                                                  new Date(startDate)
                                                );

                                              // Step 2: Create another date for comparison and normalize it
                                              const currentDateEnd =
                                                normalizeDate(new Date(e));

                                              const updatedMessageList =
                                                messageList?.filter(
                                                  (item: any) =>
                                                    normalizeDate(
                                                      new Date(item.updatedAt)
                                                    ) <= currentDateEnd &&
                                                    normalizeDate(
                                                      new Date(item.updatedAt)
                                                    ) >= currentDateStart
                                                );
                                              setSearchMessageList(
                                                updatedMessageList
                                              );
                                              SetEndDate(e);
                                            }}
                                          />
                                        </label>
                                      </div> */}
                                    </>
                                  )}
                                  {/* <button
                                    onClick={() => {
                                      setFilters({
                                        ...filters,
                                        mentionedRfq: !filters.mentionedRfq,
                                      });
                                      const updatedMessageList =
                                        !filters.mentionedRfq
                                          ? messageList?.filter(
                                              (item: any) => item?.mentionedRFQs
                                            )
                                          : messageList?.filter((item: any) =>
                                              item?.content?.text
                                                .toLowerCase()
                                                .includes(
                                                  searchMessage?.toLowerCase()
                                                )
                                            );
                                      setSearchMessageList(updatedMessageList);
                                    }}
                                    className={`btn-contained ms-2 ${
                                      filters.mentionedRfq
                                        ? 'btn-filled'
                                        : 'btn-contained'
                                    }`}
                                  >
                                    Mentioned RFQ
                                  </button> */}
                                  {/* <button
                                    onClick={() => {
                                      setFilters({
                                        ...filters,
                                        mentionedPo: !filters.mentionedPo,
                                      });
                                      const updatedMessageList =
                                        !filters.mentionedPo
                                          ? messageList?.filter(
                                              (item: any) => item?.mentionedPOs
                                            )
                                          : messageList?.filter((item: any) =>
                                              item?.content?.text
                                                .toLowerCase()
                                                .includes(
                                                  searchMessage?.toLowerCase()
                                                )
                                            );
                                      setSearchMessageList(updatedMessageList);
                                    }}
                                    className={`btn-contained ms-2 ${
                                      filters.mentionedPo
                                        ? 'btn-filled'
                                        : 'btn-contained'
                                    }`}
                                  >
                                    Mentioned PO
                                  </button> */}
                                </div>
                              )}
                              <div
                                className={`${
                                  searchMessage?.length
                                    ? 'chat-content-height'
                                    : 'chat-content'
                                }`}
                              >
                                {commonDates?.map((date: any) => (
                                  <div key={date}>
                                    <small
                                      className={`d-block pt-1 me-1 text-center text-black mt-1`}
                                    >
                                      {formatChatDate(date)}
                                    </small>
                                    {commonMessages[date]?.map(
                                      (message: any) => (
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
                                                  <div className="d-flex mt-2">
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
                                          {message.media?.length &&
                                            !message?.content?.text && (
                                              <p className="mb-0 text-right">
                                                {(message?.mentionedPOs
                                                  ?.length > 0 ||
                                                  message?.mentionedRFQs
                                                    ?.length > 0) && (
                                                  <div className="">
                                                    <span className="mb-0 text-primary ms-5 font-size-10 fw-bold">
                                                      Mentions -{' '}
                                                    </span>
                                                    {message?.mentionedPOs?.map(
                                                      (item: any) => (
                                                        <span
                                                          key={item?.id}
                                                          onClick={() => {
                                                            if (
                                                              item?.type ===
                                                              'Seller'
                                                            ) {
                                                              window.location.href = `/app/rfq/view-details/accepted/seller/${item?.id}`;
                                                              // router.push(
                                                              //   `/app/rfq/view-details/accepted/seller/${item?.id}`
                                                              // );
                                                            } else {
                                                              window.location.href = `/app/rfq/view-details/accepted/ppd/received/${item?.id}`;
                                                              // router.push(
                                                              //   `/app/rfq/view-details/accepted/ppd/received/${item?.id}`
                                                              // );
                                                            }
                                                          }}
                                                          className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                                        >
                                                          @PO_ID_{item?.id}{' '}
                                                        </span>
                                                      )
                                                    )}

                                                    {message?.mentionedRFQs?.map(
                                                      (item: any) => (
                                                        <span
                                                          key={item?.id}
                                                          onClick={() => {
                                                            handleRFqRediredtion(
                                                              item
                                                            );
                                                          }}
                                                          className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                                        >
                                                          @RFQ_ID_{item?.id}{' '}
                                                        </span>
                                                      )
                                                    )}
                                                  </div>
                                                )}
                                              </p>
                                            )}
                                          {message?.content?.text && (
                                            <div className={`chat-bubble mb-2`}>
                                              <p className="mb-0 ms-3">
                                                {message?.content?.text}
                                                {(message?.mentionedPOs
                                                  ?.length > 0 ||
                                                  message?.mentionedRFQs
                                                    ?.length > 0) && (
                                                  <div className="">
                                                    <span className="mb-0 text-primary font-size-10 fw-bold">
                                                      Mentions -{' '}
                                                    </span>
                                                    {message?.mentionedPOs?.map(
                                                      (item: any) => (
                                                        <span
                                                          key={item?.id}
                                                          onClick={() => {
                                                            if (
                                                              item?.type ===
                                                              'Seller'
                                                            ) {
                                                              window.location.href = `/app/rfq/view-details/accepted/seller/${item?.id}`;
                                                              // router.push(
                                                              //   `/app/rfq/view-details/accepted/seller/${item?.id}`
                                                              // );
                                                            } else {
                                                              window.location.href = `/app/rfq/view-details/accepted/ppd/received/${item?.id}`;
                                                              // router.push(
                                                              //   `/app/rfq/view-details/accepted/ppd/received/${item?.id}`
                                                              // );
                                                            }
                                                          }}
                                                          className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                                        >
                                                          @PO_ID_{item?.id}{' '}
                                                        </span>
                                                      )
                                                    )}
                                                    {message?.mentionedRFQs?.map(
                                                      (item: any) => (
                                                        <span
                                                          key={item?.id}
                                                          onClick={() => {
                                                            handleRFqRediredtion(
                                                              item
                                                            );
                                                          }}
                                                          className="text-info m-0 p-0 me-2 font-size-10 cursor-pointer"
                                                        >
                                                          @RFQ_ID_{item?.id}{' '}
                                                        </span>
                                                      )
                                                    )}
                                                  </div>
                                                )}
                                              </p>
                                            </div>
                                          )}
                                          <small
                                            className={`d-block pt-0 me-1`}
                                          >
                                            {moment(message?.updatedAt).format(
                                              'h:mm A'
                                            )}
                                          </small>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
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
                            {media?.length > 0 && (
                              <div className="d-flex pb-5 w-100  overflow-x-scroll">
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
                                            handleRemoveImage(
                                              item?.url,
                                              setMedia
                                            )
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
                                            handleRemoveImage(
                                              item?.url,
                                              setMedia
                                            )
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
                                            handleRemoveImage(
                                              item?.url,
                                              setMedia
                                            )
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
                                            handleRemoveImage(
                                              item?.url,
                                              setMedia
                                            )
                                          }
                                        ></i>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                            {(mentionedPoList.length > 0 ||
                              mentionedRfqList?.length > 0) && (
                              <div className="mb-3">
                                <span className="mb-0 text-black ms-5">
                                  Mentions -{' '}
                                </span>
                                {mentionedPoList?.map((item: any) => (
                                  <span
                                    key={item}
                                    className="text-info m-0 p-0 me-2"
                                  >
                                    @PO_ID_{item?.id}{' '}
                                  </span>
                                ))}
                                {mentionedRfqList?.map((item: any) => (
                                  <span
                                    key={item}
                                    className="text-info m-0 p-0 me-2"
                                  >
                                    @RFQ_ID_{item?.id}{' '}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="d-flex">
                              <input
                                type="text"
                                className=" card flex justify-content-center form-control chat-textbox mention_class"
                                value={value}
                                // onInput={handleInputChange}
                                onChange={(e: any) => setValue(e.target.value)}
                                placeholder="Write a message..."
                                onKeyUp={(event: any) => {
                                  if (event.key === 'Enter') {
                                    sendMessageHandler();
                                  }
                                }}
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
                                    src={attachFile.src}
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
                setMentionedRfqList={setMentionedRfqList}
                mentionedRfqList={mentionedRfqList}
                onClose={() => setOpenRFD(false)}
              />
            )}
            {openMessageOrder && (
              <OrderMessageModal
                mentionedPoList={mentionedPoList}
                setMentionedPoList={setMentionedPoList}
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
